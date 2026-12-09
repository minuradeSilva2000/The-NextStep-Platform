'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { Modal } from '@/components/ui/Modal';
import { Building2, FileText, ShieldCheck, ShieldX } from 'lucide-react';
import { usePendingCompanies, useVerifyCompany, useRejectCompany } from '@/hooks/useUsers';

export default function PendingCompaniesPage() {
  const [page, setPage] = useState(1);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [viewerId, setViewerId] = useState<string | null>(null);

  const { data, isLoading } = usePendingCompanies(page);
  const verifyMutation = useVerifyCompany();
  const rejectMutation = useRejectCompany();

  const selected = data?.data.find((c) => c.id === selectedCompanyId) || null;
  const viewing = data?.data.find((c) => c.id === viewerId) || null;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-cyan-200/60 dark:border-cyan-900/40 bg-gradient-to-r from-cyan-50 to-sky-50 dark:from-cyan-950/20 dark:to-sky-950/20 p-5">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Building2 className="w-6 h-6 text-cyan-700 dark:text-cyan-400" />
          Company Verification Queue
        </h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          Review pending companies and verify or reject submissions.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge variant="info">Pending: {data?.meta.total ?? 0}</Badge>
        </div>
      </div>

      <Card>
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner size="lg" />
          </div>
        ) : data && data.data.length > 0 ? (
          <div className="space-y-4">
            {data.data.map((company) => (
              <div
                key={company.id}
                className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-start md:justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold">{company.company_name}</h3>
                    <Badge variant={company.is_verified ? 'success' : 'warning'}>
                      {company.is_verified ? 'Verified' : 'Pending'}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{company.email}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-1 mt-3 text-sm">
                    <p>Industry: {company.industry || '-'}</p>
                    <p>Company Size: {company.company_size || '-'}</p>
                    <p>Registration Number: {company.registration_number || '-'}</p>
                    <p>Website: {company.website_url || '-'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    icon={<FileText className="w-4 h-4" />}
                    onClick={() => setViewerId(company.id)}
                  >
                    View Documents
                  </Button>
                  <Button
                    variant="success"
                    icon={<ShieldCheck className="w-4 h-4" />}
                    onClick={() => verifyMutation.mutate(company.id)}
                    disabled={verifyMutation.isPending}
                  >
                    Verify
                  </Button>
                  <Button
                    variant="danger"
                    icon={<ShieldX className="w-4 h-4" />}
                    onClick={() => setSelectedCompanyId(company.id)}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No pending companies found.</p>
        )}

        {data && data.meta.totalPages > 1 && (
          <div className="flex justify-end gap-2 mt-4">
            <Button
              size="sm"
              variant="outline"
              disabled={!data.meta.hasPrev}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span className="px-3 py-2 text-sm">
              Page {data.meta.page} of {data.meta.totalPages}
            </span>
            <Button
              size="sm"
              variant="outline"
              disabled={!data.meta.hasNext}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </Card>

      <Modal isOpen={!!viewerId} onClose={() => setViewerId(null)} title="Company Document Viewer">
        {viewing && (
          <div className="space-y-3 text-sm">
            <p>
              <span className="font-medium">Company:</span> {viewing.company_name}
            </p>
            <p>
              <span className="font-medium">Registration Number:</span>{' '}
              {viewing.registration_number || '-'}
            </p>
            <p>
              <span className="font-medium">Website:</span> {viewing.website_url || '-'}
            </p>
            <p className="text-gray-500">
              No file attachments are stored yet in this schema, so this viewer currently surfaces
              company metadata.
            </p>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={!!selectedCompanyId}
        onClose={() => setSelectedCompanyId(null)}
        title="Reject Company"
      >
        {selected && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Provide a rejection reason for <strong>{selected.company_name}</strong>.
            </p>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg min-h-[120px]"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Reason for rejection"
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedCompanyId(null);
                  setRejectReason('');
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                disabled={!rejectReason.trim() || rejectMutation.isPending}
                onClick={() => {
                  rejectMutation.mutate(
                    { id: selected.id, reason: rejectReason.trim() },
                    {
                      onSuccess: () => {
                        setSelectedCompanyId(null);
                        setRejectReason('');
                      },
                    }
                  );
                }}
              >
                Reject Company
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
