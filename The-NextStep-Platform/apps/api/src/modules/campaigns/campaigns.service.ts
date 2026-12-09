import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { pool } from '../../config/db.js';
import { getPagination, getPaginationMeta } from '../../utils/pagination.js';
import type {
  AddCampaignItemInput,
  CampaignFilters,
  CampaignReportFormat,
  ContributionItemInput,
  CreateCampaignInput,
  CreateContributionInput,
  UpdateCampaignInput,
} from './campaigns.schema.js';

type CampaignRow = {
  id: string;
  created_by: string;
  title: string;
  description: string;
  target_amount: string;
  collected_amount: string;
  deadline: string | null;
  status: 'draft' | 'active' | 'completed' | 'cancelled';
  cover_image_url: string | null;
  bank_details: Record<string, unknown> | null;
  published_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  item_count: number;
  contribution_count: number;
  completed_contribution_amount: string;
};

const toNumber = (value: string | number | null | undefined) => Number(value ?? 0);

const formatCampaign = (campaign: CampaignRow) => ({
  ...campaign,
  target_amount: toNumber(campaign.target_amount),
  collected_amount: toNumber(campaign.collected_amount),
  item_count: Number(campaign.item_count ?? 0),
  contribution_count: Number(campaign.contribution_count ?? 0),
  completed_contribution_amount: toNumber(campaign.completed_contribution_amount),
  completion_percent: toNumber(campaign.target_amount)
    ? Math.min(
        100,
        Math.round((toNumber(campaign.collected_amount) / toNumber(campaign.target_amount)) * 100)
      )
    : 0,
  days_left: campaign.deadline
    ? Math.ceil((new Date(campaign.deadline).getTime() - Date.now()) / 86_400_000)
    : null,
});

const getCampaignItems = async (campaignId: string) => {
  const { rows } = await pool.query(
    `SELECT id, campaign_id, name, description, unit_price, quantity, image_url, order_index
		 FROM campaign_items
		 WHERE campaign_id = $1
		 ORDER BY order_index ASC, id ASC`,
    [campaignId]
  );

  return rows.map((row) => ({
    ...row,
    unit_price: toNumber(row.unit_price),
    quantity: Number(row.quantity ?? 1),
    order_index: Number(row.order_index ?? 0),
  }));
};

const getCampaignById = async (campaignId: string, admin = false) => {
  const { rows } = await pool.query(
    `SELECT
			 c.*,
			 COALESCE((SELECT COUNT(*) FROM campaign_items ci WHERE ci.campaign_id = c.id), 0)::int AS item_count,
			 COALESCE((SELECT COUNT(*) FROM contributions ct WHERE ct.campaign_id = c.id), 0)::int AS contribution_count,
			 COALESCE((SELECT SUM(ct.amount) FROM contributions ct WHERE ct.campaign_id = c.id AND ct.payment_status = 'completed'), 0)::numeric(12,2) AS completed_contribution_amount
		 FROM campaigns c
		 WHERE c.id = $1${admin ? '' : " AND c.status = 'active'"}`,
    [campaignId]
  );

  const campaign = rows[0] as CampaignRow | undefined;
  if (!campaign) {
    return null;
  }

  return {
    ...formatCampaign(campaign),
    items: await getCampaignItems(campaignId),
  };
};

const getCampaignRows = async ({
  filters,
  admin = false,
}: {
  filters: CampaignFilters;
  admin?: boolean;
}) => {
  const { page, limit, offset } = getPagination(filters.page, filters.limit);
  const values: Array<string | number> = [];
  const conditions: string[] = [];

  if (!admin) {
    conditions.push(`c.status = 'active'`);
  } else if (filters.status) {
    conditions.push(`c.status = $${values.length + 1}`);
    values.push(filters.status);
  }

  if (filters.search) {
    conditions.push(
      `(c.title ILIKE $${values.length + 1} OR c.description ILIKE $${values.length + 1})`
    );
    values.push(`%${filters.search}%`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const { rows: countRows } = await pool.query(
    `SELECT COUNT(*)::int AS total FROM campaigns c ${whereClause}`,
    values
  );

  const { rows } = await pool.query(
    `SELECT
			 c.*,
			 COALESCE((SELECT COUNT(*) FROM campaign_items ci WHERE ci.campaign_id = c.id), 0)::int AS item_count,
			 COALESCE((SELECT COUNT(*) FROM contributions ct WHERE ct.campaign_id = c.id), 0)::int AS contribution_count,
			 COALESCE((SELECT SUM(ct.amount) FROM contributions ct WHERE ct.campaign_id = c.id AND ct.payment_status = 'completed'), 0)::numeric(12,2) AS completed_contribution_amount
		 FROM campaigns c
		 ${whereClause}
		 ORDER BY c.published_at DESC NULLS LAST, c.created_at DESC
		 LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    [...values, limit, offset]
  );

  const total = Number(countRows[0]?.total ?? 0);
  return {
    data: rows.map((row) => formatCampaign(row as CampaignRow)),
    meta: getPaginationMeta(total, page, limit),
  };
};

const parseSelectedItems = (
  selectedItems: ContributionItemInput[],
  campaignItems: Awaited<ReturnType<typeof getCampaignItems>>
) => {
  const itemMap = new Map(campaignItems.map((item) => [item.id, item]));

  return selectedItems.map((selected) => {
    const item = itemMap.get(selected.item_id);
    if (!item) {
      throw new Error('Selected item does not belong to this campaign');
    }

    if (selected.quantity > item.quantity) {
      throw new Error(`Requested quantity for ${item.name} exceeds available quantity`);
    }

    const subtotal = toNumber(item.unit_price) * selected.quantity;
    return {
      item_id: item.id,
      item_name: item.name,
      quantity: selected.quantity,
      unit_price: toNumber(item.unit_price),
      subtotal,
    };
  });
};

const getContributorName = (row: {
  contributor_email?: string | null;
  student_first_name?: string | null;
  student_last_name?: string | null;
  company_name?: string | null;
  consultant_first_name?: string | null;
  consultant_last_name?: string | null;
}) => {
  const studentName = [row.student_first_name, row.student_last_name]
    .filter(Boolean)
    .join(' ')
    .trim();
  const consultantName = [row.consultant_first_name, row.consultant_last_name]
    .filter(Boolean)
    .join(' ')
    .trim();
  return (
    row.company_name || consultantName || studentName || row.contributor_email || 'Contributor'
  );
};

const createCsvReport = (
  campaign: Awaited<ReturnType<typeof getCampaignById>>,
  contributions: Awaited<ReturnType<typeof listCampaignContributions>>
) => {
  const lines: string[] = [];
  lines.push(['Campaign', campaign?.title ?? ''].join(','));
  lines.push(['Status', campaign?.status ?? ''].join(','));
  lines.push(['Target Amount', campaign?.target_amount ?? 0].join(','));
  lines.push(['Collected Amount', campaign?.collected_amount ?? 0].join(','));
  lines.push(['Completion Percent', `${campaign?.completion_percent ?? 0}%`].join(','));
  lines.push('');
  lines.push(
    ['Contributor', 'Amount', 'Status', 'Contributed At', 'Transaction Ref', 'Selected Items'].join(
      ','
    )
  );

  for (const contribution of contributions) {
    const row = [
      contribution.contributor_name,
      contribution.amount,
      contribution.payment_status,
      contribution.contributed_at,
      contribution.transaction_ref ?? '',
      JSON.stringify(contribution.selected_items ?? []),
    ]
      .map((value) => String(value).replace(/"/g, '""'))
      .map((value) => `"${value}"`)
      .join(',');
    lines.push(row);
  }

  return lines.join('\n');
};

const createPdfReport = async (
  campaign: Awaited<ReturnType<typeof getCampaignById>>,
  contributions: Awaited<ReturnType<typeof listCampaignContributions>>
) => {
  const pdf = await PDFDocument.create();
  let page = pdf.addPage([595, 842]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdf.embedFont(StandardFonts.HelveticaBold);

  let y = 800;
  const drawText = (text: string, options: { size?: number; bold?: boolean } = {}) => {
    const size = options.size ?? 11;
    page.drawText(text, {
      x: 40,
      y,
      size,
      font: options.bold ? boldFont : font,
      color: rgb(0.15, 0.18, 0.22),
    });
    y -= size + 8;
  };

  drawText('Campaign Contribution Report', { size: 18, bold: true });
  drawText(campaign?.title ?? 'Untitled campaign', { size: 14, bold: true });
  drawText(`Status: ${campaign?.status ?? 'unknown'}`);
  drawText(`Target Amount: ${campaign?.target_amount ?? 0}`);
  drawText(`Collected Amount: ${campaign?.collected_amount ?? 0}`);
  drawText(`Completion Percent: ${campaign?.completion_percent ?? 0}%`);
  y -= 12;
  drawText('Contributions', { size: 13, bold: true });

  for (const contribution of contributions.slice(0, 20)) {
    if (y < 90) {
      page = pdf.addPage([595, 842]);
      y = 800;
    }

    drawText(
      `${contribution.contributor_name} - ${contribution.amount} - ${contribution.payment_status}`
    );
    drawText(`Ref: ${contribution.transaction_ref ?? 'N/A'}`, { size: 9 });
    drawText(`Selected: ${JSON.stringify(contribution.selected_items ?? [])}`, { size: 9 });
    y -= 6;
  }

  return Buffer.from(await pdf.save());
};

export const listPublicCampaigns = async (filters: CampaignFilters) =>
  getCampaignRows({ filters, admin: false });

export const listAdminCampaigns = async (filters: CampaignFilters) =>
  getCampaignRows({ filters, admin: true });

export const getCampaign = async (campaignId: string) => getCampaignById(campaignId, false);

export const getAdminCampaign = async (campaignId: string) => getCampaignById(campaignId, true);

export const createCampaign = async (adminUserId: string, input: CreateCampaignInput) => {
  const client = await pool.connect();
  try {
    if (input.status === 'active' && !input.items?.length) {
      throw new Error('Campaign must include at least one item before publishing');
    }

    await client.query('BEGIN');

    const { rows: campaignRows } = await client.query(
      `INSERT INTO campaigns (
				 created_by,
				 title,
				 description,
				 target_amount,
				 deadline,
				 status,
				 cover_image_url,
				 bank_details,
				 published_at
			 ) VALUES ($1, $2, $3, $4, $5, $6::campaign_status, $7, $8, $9)
			 RETURNING id`,
      [
        adminUserId,
        input.title,
        input.description,
        input.target_amount,
        input.deadline ?? null,
        input.status ?? 'draft',
        input.cover_image_url || null,
        input.bank_details ? JSON.stringify(input.bank_details) : null,
        input.status === 'active' ? new Date().toISOString() : null,
      ]
    );

    const campaignId = campaignRows[0].id as string;

    if (input.items?.length) {
      for (const [index, item] of input.items.entries()) {
        await client.query(
          `INSERT INTO campaign_items (
						 campaign_id,
						 name,
						 description,
						 unit_price,
						 quantity,
						 image_url,
						 order_index
					 ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            campaignId,
            item.name,
            item.description ?? null,
            item.unit_price,
            item.quantity ?? 1,
            item.image_url || null,
            item.order_index ?? index,
          ]
        );
      }
    }

    await client.query('COMMIT');
    return getCampaignById(campaignId, true);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const updateCampaign = async (
  adminUserId: string,
  campaignId: string,
  input: UpdateCampaignInput
) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const updates: string[] = [];
    const values: Array<string | number | object | null> = [campaignId, adminUserId];

    const push = (field: string, value: string | number | object | null | undefined) => {
      if (value === undefined) return;
      values.push(value);
      updates.push(`${field} = $${values.length}`);
    };

    push('title', input.title);
    push('description', input.description);
    push('target_amount', input.target_amount);
    push('deadline', input.deadline ?? null);
    push('status', input.status);
    push('cover_image_url', input.cover_image_url ? input.cover_image_url : null);
    push('bank_details', input.bank_details ? JSON.stringify(input.bank_details) : null);

    if (!updates.length) {
      throw new Error('No campaign fields provided to update');
    }

    const { rows } = await client.query(
      `UPDATE campaigns
			 SET ${updates.join(', ')}
			 WHERE id = $1 AND created_by = $2
			 RETURNING id`,
      values
    );

    if (!rows[0]) {
      throw new Error('Campaign not found or access denied');
    }

    await client.query('COMMIT');
    return getCampaignById(campaignId, true);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const publishCampaign = async (adminUserId: string, campaignId: string) => {
  const { rows: itemRows } = await pool.query(
    'SELECT COUNT(*)::int AS total FROM campaign_items WHERE campaign_id = $1',
    [campaignId]
  );

  if (Number(itemRows[0]?.total ?? 0) === 0) {
    throw new Error('Campaign must include at least one item before publishing');
  }

  const { rows } = await pool.query(
    `UPDATE campaigns
		 SET status = 'active',
				 published_at = COALESCE(published_at, NOW())
		 WHERE id = $1 AND created_by = $2
		 RETURNING id`,
    [campaignId, adminUserId]
  );

  if (!rows[0]) {
    throw new Error('Campaign not found or access denied');
  }

  return getCampaignById(campaignId, true);
};

export const addCampaignItem = async (
  adminUserId: string,
  campaignId: string,
  input: AddCampaignItemInput
) => {
  const { rows: campaignRows } = await pool.query(
    'SELECT id FROM campaigns WHERE id = $1 AND created_by = $2',
    [campaignId, adminUserId]
  );

  if (!campaignRows[0]) {
    throw new Error('Campaign not found or access denied');
  }

  const { rows } = await pool.query(
    `INSERT INTO campaign_items (
			 campaign_id,
			 name,
			 description,
			 unit_price,
			 quantity,
			 image_url,
			 order_index
		 ) VALUES ($1, $2, $3, $4, $5, $6, $7)
		 RETURNING *`,
    [
      campaignId,
      input.name,
      input.description ?? null,
      input.unit_price,
      input.quantity ?? 1,
      input.image_url || null,
      input.order_index ?? 0,
    ]
  );

  return {
    ...rows[0],
    unit_price: toNumber(rows[0].unit_price),
    quantity: Number(rows[0].quantity ?? 1),
    order_index: Number(rows[0].order_index ?? 0),
  };
};

export const contributeToCampaign = async (
  userId: string,
  campaignId: string,
  input: CreateContributionInput
) => {
  const campaign = await getCampaignById(campaignId, false);
  if (!campaign) {
    throw new Error('Campaign not found');
  }

  if (campaign.deadline && new Date(campaign.deadline).getTime() < Date.now()) {
    throw new Error('This campaign is closed');
  }

  const campaignItems = await getCampaignItems(campaignId);
  const selectedItems = parseSelectedItems(input.selected_items, campaignItems);
  const amount = selectedItems.reduce((sum, item) => sum + item.subtotal, 0);

  const { rows } = await pool.query(
    `INSERT INTO contributions (
			 campaign_id,
			 contributor_id,
			 amount,
			 selected_items,
			 transaction_ref,
			 payment_status,
			 payment_proof_url,
			 notes
		 ) VALUES ($1, $2, $3, $4, $5, 'pending', $6, $7)
		 RETURNING *`,
    [
      campaignId,
      userId,
      amount,
      JSON.stringify(selectedItems),
      input.transaction_ref ?? null,
      input.payment_proof_url || null,
      input.notes ?? null,
    ]
  );

  return {
    ...rows[0],
    amount: toNumber(rows[0].amount),
    selected_items: selectedItems,
  };
};

export const verifyContribution = async (adminUserId: string, contributionId: string) => {
  const { rows } = await pool.query(
    `UPDATE contributions
		 SET payment_status = 'completed',
				 verified_at = NOW(),
				 verified_by = $2
		 WHERE id = $1
		 RETURNING *`,
    [contributionId, adminUserId]
  );

  if (!rows[0]) {
    throw new Error('Contribution not found');
  }

  return {
    ...rows[0],
    amount: toNumber(rows[0].amount),
  };
};

export const listCampaignContributions = async (campaignId: string) => {
  const { rows } = await pool.query(
    `SELECT
			 ct.*,
			 u.email AS contributor_email,
			 sp.first_name AS student_first_name,
			 sp.last_name AS student_last_name,
			 cp.company_name,
			 cp2.first_name AS consultant_first_name,
			 cp2.last_name AS consultant_last_name
		 FROM contributions ct
		 INNER JOIN users u ON u.id = ct.contributor_id
		 LEFT JOIN student_profiles sp ON sp.user_id = u.id
		 LEFT JOIN company_profiles cp ON cp.user_id = u.id
		 LEFT JOIN consultant_profiles cp2 ON cp2.user_id = u.id
		 WHERE ct.campaign_id = $1
		 ORDER BY ct.contributed_at DESC`,
    [campaignId]
  );

  return rows.map((row) => ({
    ...row,
    amount: toNumber(row.amount),
    selected_items: row.selected_items ?? [],
    contributor_name: getContributorName(row),
  }));
};

export const listUserContributions = async (userId: string) => {
  const { rows } = await pool.query(
    `SELECT
			 ct.*,
			 c.title AS campaign_title,
			 c.status AS campaign_status,
			 c.deadline AS campaign_deadline,
			 c.cover_image_url AS campaign_cover_image_url
		 FROM contributions ct
		 INNER JOIN campaigns c ON c.id = ct.campaign_id
		 WHERE ct.contributor_id = $1
		 ORDER BY ct.contributed_at DESC`,
    [userId]
  );

  return rows.map((row) => ({
    ...row,
    amount: toNumber(row.amount),
    selected_items: row.selected_items ?? [],
  }));
};

export const getCampaignReport = async (
  campaignId: string,
  format: CampaignReportFormat = 'csv'
) => {
  const campaign = await getCampaignById(campaignId, true);
  if (!campaign) {
    throw new Error('Campaign not found');
  }

  const contributions = await listCampaignContributions(campaignId);
  const summary = {
    total_contributions: contributions.length,
    completed_contributions: contributions.filter((item) => item.payment_status === 'completed')
      .length,
    pending_contributions: contributions.filter((item) => item.payment_status === 'pending').length,
    total_amount: contributions.reduce((sum, item) => sum + toNumber(item.amount), 0),
  };

  if (format === 'json') {
    return { campaign, contributions, summary };
  }

  if (format === 'pdf') {
    const pdf = await PDFDocument.create();
    let page = pdf.addPage([595, 842]);
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdf.embedFont(StandardFonts.HelveticaBold);
    let y = 800;

    const drawText = (text: string, options: { size?: number; bold?: boolean } = {}) => {
      const size = options.size ?? 11;
      page.drawText(text, {
        x: 40,
        y,
        size,
        font: options.bold ? boldFont : font,
        color: rgb(0.15, 0.18, 0.22),
      });
      y -= size + 8;
    };

    drawText('Campaign Contribution Report', { size: 18, bold: true });
    drawText(campaign.title, { size: 14, bold: true });
    drawText(`Status: ${campaign.status}`);
    drawText(`Target Amount: ${campaign.target_amount}`);
    drawText(`Collected Amount: ${campaign.collected_amount}`);
    drawText(`Completion Percent: ${campaign.completion_percent}%`);
    y -= 12;
    drawText('Contributions', { size: 13, bold: true });

    for (const contribution of contributions.slice(0, 20)) {
      if (y < 90) {
        page = pdf.addPage([595, 842]);
        y = 800;
      }

      drawText(
        `${contribution.contributor_name} - ${contribution.amount} - ${contribution.payment_status}`
      );
      drawText(`Ref: ${contribution.transaction_ref ?? 'N/A'}`, { size: 9 });
      drawText(`Selected: ${JSON.stringify(contribution.selected_items ?? [])}`, { size: 9 });
      y -= 6;
    }

    return {
      contentType: 'application/pdf',
      filename: `campaign-${campaignId}-report.pdf`,
      buffer: Buffer.from(await pdf.save()),
    };
  }

  const lines: string[] = [];
  lines.push(['Campaign', campaign.title].join(','));
  lines.push(['Status', campaign.status].join(','));
  lines.push(['Target Amount', campaign.target_amount].join(','));
  lines.push(['Collected Amount', campaign.collected_amount].join(','));
  lines.push(['Completion Percent', `${campaign.completion_percent}%`].join(','));
  lines.push('');
  lines.push(
    ['Contributor', 'Amount', 'Status', 'Contributed At', 'Transaction Ref', 'Selected Items'].join(
      ','
    )
  );

  for (const contribution of contributions) {
    const row = [
      contribution.contributor_name,
      contribution.amount,
      contribution.payment_status,
      contribution.contributed_at,
      contribution.transaction_ref ?? '',
      JSON.stringify(contribution.selected_items ?? []),
    ]
      .map((value) => String(value).replace(/"/g, '""'))
      .map((value) => `"${value}"`)
      .join(',');
    lines.push(row);
  }

  return {
    contentType: 'text/csv',
    filename: `campaign-${campaignId}-report.csv`,
    buffer: Buffer.from(lines.join('\n'), 'utf8'),
  };
};
