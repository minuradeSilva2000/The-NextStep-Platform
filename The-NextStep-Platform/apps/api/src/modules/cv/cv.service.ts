import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PoolClient } from 'pg';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { pool } from '../../config/db.js';
import { getPagination, getPaginationMeta } from '../../utils/pagination.js';
import type {
	CreateCvInput,
	CreateSectionInputMap,
	CvData,
	CvSectionType,
	UpdateCvInput,
	UpdateSectionInputMap,
} from './cv.schema.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type Queryable = {
	query: (
		text: string,
		values?: unknown[]
	) => Promise<{ rows: Record<string, unknown>[]; rowCount: number | null }>;
};

type SectionCollection = {
	education: Record<string, unknown>[];
	experience: Record<string, unknown>[];
	skills: Record<string, unknown>[];
	projects: Record<string, unknown>[];
	certifications: Record<string, unknown>[];
};

type CvRecord = Record<string, unknown> & { id: string; data: CvData };

interface SectionConfig {
	table: string;
	orderBy: string;
	columns: string[];
	required: string[];
	supportsOrder: boolean;
}

const SECTION_CONFIG: Record<CvSectionType, SectionConfig> = {
	education: {
		table: 'cv_education',
		orderBy: 'order_index ASC, id ASC',
		columns: [
			'institution',
			'degree',
			'field_of_study',
			'start_date',
			'end_date',
			'gpa',
			'description',
			'order_index',
		],
		required: ['institution'],
		supportsOrder: true,
	},
	experience: {
		table: 'cv_experience',
		orderBy: 'order_index ASC, id ASC',
		columns: [
			'company',
			'position',
			'start_date',
			'end_date',
			'is_current',
			'description',
			'order_index',
		],
		required: ['company', 'position'],
		supportsOrder: true,
	},
	skills: {
		table: 'cv_skills',
		orderBy: 'id ASC',
		columns: ['name', 'level', 'category'],
		required: ['name'],
		supportsOrder: false,
	},
	projects: {
		table: 'cv_projects',
		orderBy: 'order_index ASC, id ASC',
		columns: [
			'title',
			'description',
			'technologies',
			'url',
			'start_date',
			'end_date',
			'order_index',
		],
		required: ['title'],
		supportsOrder: true,
	},
	certifications: {
		table: 'cv_certifications',
		orderBy: 'issue_date DESC NULLS LAST, id ASC',
		columns: ['name', 'issuer', 'issue_date', 'expiry_date', 'credential_id', 'url'],
		required: ['name'],
		supportsOrder: false,
	},
};

const DEFAULT_CV_DATA: CvData = {
	personal_info: {},
	summary: '',
	education: [],
	experience: [],
	skills: [],
	projects: [],
	certifications: [],
};

const normalizeCvData = (raw?: Partial<CvData> | null): CvData => {
	const source = raw || {};
	return {
		personal_info: {
			...(source.personal_info || {}),
		},
		summary: source.summary || '',
		education: Array.isArray(source.education) ? source.education : [],
		experience: Array.isArray(source.experience) ? source.experience : [],
		skills: Array.isArray(source.skills) ? source.skills : [],
		projects: Array.isArray(source.projects) ? source.projects : [],
		certifications: Array.isArray(source.certifications) ? source.certifications : [],
	};
};

const getStudentProfileId = async (queryable: Queryable, studentUserId: string): Promise<string> => {
	const { rows } = await queryable.query('SELECT id FROM student_profiles WHERE user_id = $1', [
		studentUserId,
	]);
	const studentId = rows[0]?.id;
	if (!studentId || typeof studentId !== 'string') {
		throw new Error('Student profile not found');
	}
	return studentId;
};

const getOwnedCvRow = async (
	queryable: Queryable,
	cvId: string,
	studentId: string
): Promise<Record<string, unknown>> => {
	const { rows } = await queryable.query('SELECT * FROM cvs WHERE id = $1 AND student_id = $2', [
		cvId,
		studentId,
	]);

	if (!rows[0]) {
		throw new Error('CV not found');
	}

	return rows[0];
};

const listSectionRows = async (
	queryable: Queryable,
	cvId: string,
	section: CvSectionType
): Promise<Record<string, unknown>[]> => {
	const config = SECTION_CONFIG[section];
	const { rows } = await queryable.query(
		`SELECT * FROM ${config.table} WHERE cv_id = $1 ORDER BY ${config.orderBy}`,
		[cvId]
	);
	return rows;
};

const getAllSections = async (queryable: Queryable, cvId: string): Promise<SectionCollection> => {
	const [education, experience, skills, projects, certifications] = await Promise.all([
		listSectionRows(queryable, cvId, 'education'),
		listSectionRows(queryable, cvId, 'experience'),
		listSectionRows(queryable, cvId, 'skills'),
		listSectionRows(queryable, cvId, 'projects'),
		listSectionRows(queryable, cvId, 'certifications'),
	]);

	return { education, experience, skills, projects, certifications };
};

const hydrateCv = async (
	queryable: Queryable,
	cvRow: Record<string, unknown>
): Promise<Record<string, unknown>> => {
	const cvId = cvRow.id as string;
	const baseData = normalizeCvData((cvRow.data as Partial<CvData>) || DEFAULT_CV_DATA);
	const sections = await getAllSections(queryable, cvId);

	return {
		...cvRow,
		data: {
			...baseData,
			education: sections.education,
			experience: sections.experience,
			skills: sections.skills,
			projects: sections.projects,
			certifications: sections.certifications,
		},
	};
};

const normalizePayloadValue = (value: unknown): unknown => {
	if (value === undefined) {
		return undefined;
	}

	if (typeof value === 'string') {
		const trimmed = value.trim();
		return trimmed.length > 0 ? trimmed : null;
	}

	return value;
};

const hasRequiredFields = (section: CvSectionType, entry: Record<string, unknown>): boolean => {
	const requiredFields = SECTION_CONFIG[section].required;
	return requiredFields.every((field) => {
		const value = entry[field];
		return typeof value === 'string' && value.trim().length > 0;
	});
};

const buildSectionPayload = (
	section: CvSectionType,
	entry: Record<string, unknown>,
	fallbackOrderIndex?: number
): Record<string, unknown> => {
	const config = SECTION_CONFIG[section];
	const payload: Record<string, unknown> = {};

	for (const column of config.columns) {
		if (column === 'order_index') {
			const providedOrder = entry.order_index;
			if (typeof providedOrder === 'number') {
				payload.order_index = providedOrder;
			} else if (fallbackOrderIndex !== undefined) {
				payload.order_index = fallbackOrderIndex;
			}
			continue;
		}

		if (column === 'technologies') {
			const technologies = entry.technologies;

			if (Array.isArray(technologies)) {
				payload.technologies = technologies
					.filter((item) => typeof item === 'string')
					.map((item) => item.trim())
					.filter((item) => item.length > 0);
			} else if (typeof technologies === 'string') {
				payload.technologies = technologies
					.split(',')
					.map((item) => item.trim())
					.filter((item) => item.length > 0);
			}

			continue;
		}

		const normalized = normalizePayloadValue(entry[column]);
		if (normalized !== undefined) {
			payload[column] = normalized;
		}
	}

	return payload;
};

const insertSectionRow = async (
	queryable: Queryable,
	cvId: string,
	section: CvSectionType,
	payload: Record<string, unknown>
) => {
	const config = SECTION_CONFIG[section];
	const payloadKeys = Object.keys(payload);

	const columns = ['cv_id', ...payloadKeys];
	const values = [cvId, ...payloadKeys.map((key) => payload[key])];
	const placeholders = columns.map((_, index) => `$${index + 1}`).join(', ');

	const { rows } = await queryable.query(
		`INSERT INTO ${config.table} (${columns.join(', ')}) VALUES (${placeholders}) RETURNING *`,
		values
	);

	return rows[0];
};

const updateSectionRow = async (
	queryable: Queryable,
	cvId: string,
	section: CvSectionType,
	sectionId: string,
	payload: Record<string, unknown>
) => {
	const config = SECTION_CONFIG[section];
	const payloadKeys = Object.keys(payload);

	if (payloadKeys.length === 0) {
		throw new Error('At least one field is required');
	}

	const setClause = payloadKeys.map((key, index) => `${key} = $${index + 1}`).join(', ');
	const values = [...payloadKeys.map((key) => payload[key]), sectionId, cvId];

	const { rows } = await queryable.query(
		`UPDATE ${config.table}
		 SET ${setClause}
		 WHERE id = $${payloadKeys.length + 1} AND cv_id = $${payloadKeys.length + 2}
		 RETURNING *`,
		values
	);

	if (!rows[0]) {
		throw new Error('Section entry not found');
	}

	return rows[0];
};

const deleteSectionRow = async (
	queryable: Queryable,
	cvId: string,
	section: CvSectionType,
	sectionId: string
) => {
	const config = SECTION_CONFIG[section];
	const { rows } = await queryable.query(
		`DELETE FROM ${config.table} WHERE id = $1 AND cv_id = $2 RETURNING *`,
		[sectionId, cvId]
	);

	if (!rows[0]) {
		throw new Error('Section entry not found');
	}

	return rows[0];
};

const deleteAllSectionRowsForCv = async (queryable: Queryable, cvId: string) => {
	await Promise.all(
		Object.values(SECTION_CONFIG).map((config) =>
			queryable.query(`DELETE FROM ${config.table} WHERE cv_id = $1`, [cvId])
		)
	);
};

const replaceSectionsFromData = async (client: PoolClient, cvId: string, data: CvData) => {
	await deleteAllSectionRowsForCv(client, cvId);

	const sectionArrays: Record<CvSectionType, Record<string, unknown>[]> = {
		education: (data.education || []) as Record<string, unknown>[],
		experience: (data.experience || []) as Record<string, unknown>[],
		skills: (data.skills || []) as Record<string, unknown>[],
		projects: (data.projects || []) as Record<string, unknown>[],
		certifications: (data.certifications || []) as Record<string, unknown>[],
	};

	for (const [sectionName, entries] of Object.entries(sectionArrays)) {
		const section = sectionName as CvSectionType;

		for (let index = 0; index < entries.length; index += 1) {
			const entry = entries[index];
			if (!hasRequiredFields(section, entry)) {
				continue;
			}

			const payload = buildSectionPayload(section, entry, index);
			await insertSectionRow(client, cvId, section, payload);
		}
	}
};

const getCvByIdForStudentId = async (
	queryable: Queryable,
	cvId: string,
	studentId: string
): Promise<Record<string, unknown>> => {
	const cvRow = await getOwnedCvRow(queryable, cvId, studentId);
	return hydrateCv(queryable, cvRow);
};

const syncCvDataSnapshotFromSections = async (
	queryable: Queryable,
	cvId: string,
	studentId: string
) => {
	const hydratedCv = await getCvByIdForStudentId(queryable, cvId, studentId);
	await queryable.query('UPDATE cvs SET data = $1, updated_at = NOW() WHERE id = $2', [
		hydratedCv.data,
		cvId,
	]);
};

const sanitizeFilename = (value: string) =>
	value
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/(^-|-$)+/g, '')
		.slice(0, 40) || 'cv';

const splitText = (text: string, maxCharsPerLine = 90) => {
	if (!text.trim()) {
		return [];
	}

	const words = text.replace(/\s+/g, ' ').trim().split(' ');
	const lines: string[] = [];
	let currentLine = '';

	for (const word of words) {
		const candidate = currentLine ? `${currentLine} ${word}` : word;
		if (candidate.length <= maxCharsPerLine) {
			currentLine = candidate;
		} else {
			if (currentLine) {
				lines.push(currentLine);
			}
			currentLine = word;
		}
	}

	if (currentLine) {
		lines.push(currentLine);
	}

	return lines;
};

const formatDateLabel = (value: unknown): string => {
	if (typeof value !== 'string' || value.length === 0) {
		return 'Present';
	}

	const parsed = new Date(value);
	if (Number.isNaN(parsed.getTime())) {
		return value;
	}

	return parsed.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
};

const createCvPdf = async (cv: Record<string, unknown>, data: CvData) => {
	const pdfDoc = await PDFDocument.create();
	const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
	const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

	const pageSize: [number, number] = [595.28, 841.89];
	const marginX = 50;
	const topY = pageSize[1] - 50;

	let page = pdfDoc.addPage(pageSize);
	let cursorY = topY;

	const ensureSpace = (requiredHeight: number) => {
		if (cursorY - requiredHeight <= 40) {
			page = pdfDoc.addPage(pageSize);
			cursorY = topY;
		}
	};

	const drawLine = (text: string, options?: { size?: number; bold?: boolean; indent?: number }) => {
		const size = options?.size ?? 11;
		const indent = options?.indent ?? 0;
		ensureSpace(size + 8);

		page.drawText(text, {
			x: marginX + indent,
			y: cursorY,
			size,
			font: options?.bold ? boldFont : regularFont,
			color: rgb(0.1, 0.1, 0.1),
		});

		cursorY -= size + 5;
	};

	const drawParagraph = (text: string, indent = 0) => {
		const lines = splitText(text, 88 - Math.floor(indent / 2));
		for (const line of lines) {
			drawLine(line, { indent });
		}
	};

	const drawSectionTitle = (title: string) => {
		cursorY -= 4;
		drawLine(title.toUpperCase(), { size: 12, bold: true });
		ensureSpace(12);
		page.drawLine({
			start: { x: marginX, y: cursorY + 2 },
			end: { x: pageSize[0] - marginX, y: cursorY + 2 },
			thickness: 0.8,
			color: rgb(0.8, 0.8, 0.8),
		});
		cursorY -= 8;
	};

	const personalInfo = data.personal_info || {};
	const fullName =
		(typeof personalInfo.full_name === 'string' && personalInfo.full_name) ||
		((cv.title as string) || 'Curriculum Vitae');
	const headline = (personalInfo.headline as string) || '';

	drawLine(fullName, { size: 22, bold: true });
	if (headline) {
		drawLine(headline, { size: 12 });
	}

	const contactItems = [
		personalInfo.email,
		personalInfo.phone,
		personalInfo.location,
		personalInfo.website,
		personalInfo.linkedin,
		personalInfo.github,
	]
		.filter((item) => typeof item === 'string' && item.trim().length > 0)
		.map((item) => item as string);

	if (contactItems.length > 0) {
		drawLine(contactItems.join(' | '), { size: 10 });
	}

	if (data.summary && data.summary.trim().length > 0) {
		drawSectionTitle('Professional Summary');
		drawParagraph(data.summary);
	}

	const educationEntries = (data.education || []) as Record<string, unknown>[];
	if (educationEntries.length > 0) {
		drawSectionTitle('Education');
		for (const edu of educationEntries) {
			const institution = (edu.institution as string) || '';
			if (!institution) continue;

			const degree = (edu.degree as string) || '';
			const field = (edu.field_of_study as string) || '';
			const start = formatDateLabel(edu.start_date);
			const end = formatDateLabel(edu.end_date);

			drawLine(institution, { bold: true });
			drawLine(
				[degree, field].filter((item) => item.length > 0).join(' - ') || 'Education details',
				{ indent: 10 }
			);
			drawLine(`${start} - ${end}`, { indent: 10, size: 10 });

			if (typeof edu.description === 'string' && edu.description.trim().length > 0) {
				drawParagraph(edu.description, 10);
			}
			cursorY -= 4;
		}
	}

	const experienceEntries = (data.experience || []) as Record<string, unknown>[];
	if (experienceEntries.length > 0) {
		drawSectionTitle('Experience');
		for (const exp of experienceEntries) {
			const company = (exp.company as string) || '';
			const position = (exp.position as string) || '';
			if (!company || !position) continue;

			const start = formatDateLabel(exp.start_date);
			const end = exp.is_current ? 'Present' : formatDateLabel(exp.end_date);

			drawLine(`${position} - ${company}`, { bold: true });
			drawLine(`${start} - ${end}`, { indent: 10, size: 10 });
			if (typeof exp.description === 'string' && exp.description.trim().length > 0) {
				drawParagraph(exp.description, 10);
			}
			cursorY -= 4;
		}
	}

	const skillEntries = (data.skills || []) as Record<string, unknown>[];
	if (skillEntries.length > 0) {
		drawSectionTitle('Skills');
		const skillLine = skillEntries
			.map((skill) => {
				const name = (skill.name as string) || '';
				const level = (skill.level as string) || '';
				if (!name) return null;
				return level ? `${name} (${level})` : name;
			})
			.filter((item): item is string => typeof item === 'string');

		drawParagraph(skillLine.join(' | '));
	}

	const projectEntries = (data.projects || []) as Record<string, unknown>[];
	if (projectEntries.length > 0) {
		drawSectionTitle('Projects');
		for (const project of projectEntries) {
			const title = (project.title as string) || '';
			if (!title) continue;

			drawLine(title, { bold: true });
			const tech = Array.isArray(project.technologies)
				? project.technologies.filter((item) => typeof item === 'string').join(', ')
				: '';
			if (tech) {
				drawLine(`Tech: ${tech}`, { indent: 10, size: 10 });
			}

			if (typeof project.description === 'string' && project.description.trim().length > 0) {
				drawParagraph(project.description, 10);
			}

			if (typeof project.url === 'string' && project.url.trim().length > 0) {
				drawLine(project.url, { indent: 10, size: 10 });
			}
			cursorY -= 4;
		}
	}

	const certificationEntries = (data.certifications || []) as Record<string, unknown>[];
	if (certificationEntries.length > 0) {
		drawSectionTitle('Certifications');
		for (const cert of certificationEntries) {
			const name = (cert.name as string) || '';
			if (!name) continue;

			const issuer = (cert.issuer as string) || '';
			const issueDate = formatDateLabel(cert.issue_date);

			drawLine(name, { bold: true });
			if (issuer) {
				drawLine(issuer, { indent: 10 });
			}
			drawLine(`Issued: ${issueDate}`, { indent: 10, size: 10 });
			cursorY -= 4;
		}
	}

	return pdfDoc.save();
};

// GET /api/cv
export const getStudentCvs = async (studentUserId: string, page?: number, limit?: number) => {
	const { page: currentPage, limit: pageLimit, offset } = getPagination(page, limit);
	const studentId = await getStudentProfileId(pool, studentUserId);

	const { rows } = await pool.query(
		`SELECT *
		 FROM cvs
		 WHERE student_id = $1
		 ORDER BY is_primary DESC, updated_at DESC
		 LIMIT $2 OFFSET $3`,
		[studentId, pageLimit, offset]
	);

	const { rows: countRows } = await pool.query(
		'SELECT COUNT(*)::int AS count FROM cvs WHERE student_id = $1',
		[studentId]
	);

	return {
		data: rows.map((row) => ({
			...row,
			data: normalizeCvData((row.data as Partial<CvData>) || DEFAULT_CV_DATA),
		})),
		meta: getPaginationMeta(Number(countRows[0]?.count || 0), currentPage, pageLimit),
	};
};

// POST /api/cv
export const createCv = async (studentUserId: string, input: CreateCvInput) => {
	const client = await pool.connect();
	try {
		await client.query('BEGIN');

		const studentId = await getStudentProfileId(client, studentUserId);
		const normalizedData = normalizeCvData(input.data || DEFAULT_CV_DATA);

		const { rows: existingCountRows } = await client.query(
			'SELECT COUNT(*)::int AS count FROM cvs WHERE student_id = $1',
			[studentId]
		);

		const existingCount = Number(existingCountRows[0]?.count || 0);
		const shouldBePrimary = input.is_primary ?? existingCount === 0;

		if (shouldBePrimary) {
			await client.query('UPDATE cvs SET is_primary = FALSE WHERE student_id = $1', [studentId]);
		}

		const title = input.title?.trim() || 'My CV';
		const template = input.template || 'modern';
//insert cv base record
		const { rows } = await client.query(
			`INSERT INTO cvs (student_id, title, template, is_primary, data)
			 VALUES ($1, $2, $3, $4, $5)
			 RETURNING *`,
			[studentId, title, template, shouldBePrimary, normalizedData]
		);

		const createdCv = rows[0];
		await replaceSectionsFromData(client, createdCv.id as string, normalizedData);

		const hydrated = await getCvByIdForStudentId(client, createdCv.id as string, studentId);

		await client.query('COMMIT');
		return hydrated;
	} catch (err) {
		await client.query('ROLLBACK');
		throw err;
	} finally {
		client.release();
	}
};

// GET /api/cv/:id
export const getCvById = async (studentUserId: string, cvId: string) => {
	const studentId = await getStudentProfileId(pool, studentUserId);
	return getCvByIdForStudentId(pool, cvId, studentId);
};

// PUT /api/cv/:id
export const updateCv = async (studentUserId: string, cvId: string, input: UpdateCvInput) => {
	const client = await pool.connect();
	try {
		await client.query('BEGIN');

		const studentId = await getStudentProfileId(client, studentUserId);
		const existingCv = await getOwnedCvRow(client, cvId, studentId);
		const normalizedData = normalizeCvData(input.data);

		const title = input.title?.trim() || (existingCv.title as string) || 'My CV';
		const template = input.template || (existingCv.template as string) || 'modern';

		const { rows } = await client.query(
			`UPDATE cvs
			 SET title = $1, template = $2, data = $3, updated_at = NOW()
			 WHERE id = $4 AND student_id = $5
			 RETURNING *`,
			[title, template, normalizedData, cvId, studentId]
		);

		if (!rows[0]) {
			throw new Error('CV not found');
		}

		await replaceSectionsFromData(client, cvId, normalizedData);
		const hydrated = await getCvByIdForStudentId(client, cvId, studentId);

		await client.query('COMMIT');
		return hydrated;
	} catch (err) {
		await client.query('ROLLBACK');
		throw err;
	} finally {
		client.release();
	}
};

// DELETE /api/cv/:id
export const deleteCv = async (studentUserId: string, cvId: string) => {
	const client = await pool.connect();
	try {
		await client.query('BEGIN');

		const studentId = await getStudentProfileId(client, studentUserId);

		const { rows } = await client.query(
			'DELETE FROM cvs WHERE id = $1 AND student_id = $2 RETURNING id, is_primary',
			[cvId, studentId]
		);

		if (!rows[0]) {
			throw new Error('CV not found');
		}

		if (rows[0].is_primary) {
			const { rows: fallbackRows } = await client.query(
				`SELECT id
				 FROM cvs
				 WHERE student_id = $1
				 ORDER BY updated_at DESC
				 LIMIT 1`,
				[studentId]
			);

			if (fallbackRows[0]?.id) {
				await client.query('UPDATE cvs SET is_primary = TRUE WHERE id = $1', [fallbackRows[0].id]);
			}
		}

		await client.query('COMMIT');
		return { id: cvId };
	} catch (err) {
		await client.query('ROLLBACK');
		throw err;
	} finally {
		client.release();
	}
};

// PATCH /api/cv/:id/primary
export const setPrimaryCv = async (studentUserId: string, cvId: string) => {
	const client = await pool.connect();
	try {
		await client.query('BEGIN');

		const studentId = await getStudentProfileId(client, studentUserId);
		await getOwnedCvRow(client, cvId, studentId);

		await client.query('UPDATE cvs SET is_primary = FALSE WHERE student_id = $1', [studentId]);
		await client.query('UPDATE cvs SET is_primary = TRUE, updated_at = NOW() WHERE id = $1', [cvId]);

		const hydrated = await getCvByIdForStudentId(client, cvId, studentId);

		await client.query('COMMIT');
		return hydrated;
	} catch (err) {
		await client.query('ROLLBACK');
		throw err;
	} finally {
		client.release();
	}
};

// POST /api/cv/:id/export
export const exportCvAsPdf = async (studentUserId: string, cvId: string) => {
	const studentId = await getStudentProfileId(pool, studentUserId);
	const cv = (await getCvByIdForStudentId(pool, cvId, studentId)) as CvRecord;

	const data = normalizeCvData(cv.data || DEFAULT_CV_DATA);
	const pdfBytes = await createCvPdf(cv, data);

	const title = typeof cv.title === 'string' ? cv.title : 'cv';
	const filename = `${sanitizeFilename(title)}-${cv.id}-${Date.now()}.pdf`;

	const exportDir = path.resolve(__dirname, '../../../uploads/cv-exports');
	await fs.mkdir(exportDir, { recursive: true });
	await fs.writeFile(path.join(exportDir, filename), pdfBytes);

	const fileUrl = `/uploads/cv-exports/${filename}`;
	const { rows } = await pool.query(
		`UPDATE cvs
		 SET pdf_url = $1, last_exported = NOW(), updated_at = NOW()
		 WHERE id = $2
		 RETURNING last_exported`,
		[fileUrl, cv.id]
	);

	return {
		cv_id: cv.id,
		url: fileUrl,
		last_exported: rows[0]?.last_exported,
	};
};

// GET /api/cv/:id/sections/:section
export const getCvSections = async (
	studentUserId: string,
	cvId: string,
	section: CvSectionType
) => {
	const studentId = await getStudentProfileId(pool, studentUserId);
	await getOwnedCvRow(pool, cvId, studentId);
	return listSectionRows(pool, cvId, section);
};

// POST /api/cv/:id/sections/:section
export const createCvSection = async <T extends CvSectionType>(
	studentUserId: string,
	cvId: string,
	section: T,
	input: CreateSectionInputMap[T]
) => {
	const client = await pool.connect();
	try {
		await client.query('BEGIN');

		const studentId = await getStudentProfileId(client, studentUserId);
		await getOwnedCvRow(client, cvId, studentId);

		const payload = buildSectionPayload(section, input as Record<string, unknown>);

		if (SECTION_CONFIG[section].supportsOrder && payload.order_index === undefined) {
			const { rows } = await client.query(
				`SELECT COALESCE(MAX(order_index), -1) + 1 AS next_order
				 FROM ${SECTION_CONFIG[section].table}
				 WHERE cv_id = $1`,
				[cvId]
			);
			payload.order_index = Number(rows[0]?.next_order || 0);
		}

		const created = await insertSectionRow(client, cvId, section, payload);
		await syncCvDataSnapshotFromSections(client, cvId, studentId);

		await client.query('COMMIT');
		return created;
	} catch (err) {
		await client.query('ROLLBACK');
		throw err;
	} finally {
		client.release();
	}
};

// PUT /api/cv/:id/sections/:section/:sectionId
export const updateCvSection = async <T extends CvSectionType>(
	studentUserId: string,
	cvId: string,
	section: T,
	sectionId: string,
	input: UpdateSectionInputMap[T]
) => {
	const client = await pool.connect();
	try {
		await client.query('BEGIN');

		const studentId = await getStudentProfileId(client, studentUserId);
		await getOwnedCvRow(client, cvId, studentId);

		const payload = buildSectionPayload(section, input as Record<string, unknown>);
		const updated = await updateSectionRow(client, cvId, section, sectionId, payload);
		await syncCvDataSnapshotFromSections(client, cvId, studentId);

		await client.query('COMMIT');
		return updated;
	} catch (err) {
		await client.query('ROLLBACK');
		throw err;
	} finally {
		client.release();
	}
};

// DELETE /api/cv/:id/sections/:section/:sectionId
export const deleteCvSection = async (
	studentUserId: string,
	cvId: string,
	section: CvSectionType,
	sectionId: string
) => {
	const client = await pool.connect();
	try {
		await client.query('BEGIN');

		const studentId = await getStudentProfileId(client, studentUserId);
		await getOwnedCvRow(client, cvId, studentId);

		const deleted = await deleteSectionRow(client, cvId, section, sectionId);
		await syncCvDataSnapshotFromSections(client, cvId, studentId);

		await client.query('COMMIT');
		return deleted;
	} catch (err) {
		await client.query('ROLLBACK');
		throw err;
	} finally {
		client.release();
	}
};
