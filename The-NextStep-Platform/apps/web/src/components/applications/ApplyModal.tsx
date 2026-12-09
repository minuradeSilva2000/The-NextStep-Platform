'use client';

import { useEffect, useMemo, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useApplyToJob } from '@/hooks/useApplications';
import { useCvs } from '@/hooks/useCV';
import { FileText } from 'lucide-react';

interface ApplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: string;
  jobTitle: string;
}

export function ApplyModal({ isOpen, onClose, jobId, jobTitle }: ApplyModalProps) {
  const [coverLetter, setCoverLetter] = useState('');
  const [cvId, setCvId] = useState('');
  const applyMutation = useApplyToJob();
  const { data: cvResponse, isLoading: isLoadingCvs } = useCvs(1, 50, { enabled: isOpen });

  const cvOptions = useMemo(
    () =>
      (cvResponse?.data || []).map((cv) => ({
        value: cv.id,
        label: `${cv.title}${cv.is_primary ? ' (Primary)' : ''}`,
      })),
    [cvResponse]
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (!cvOptions.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCvId('');
      return;
    }

    const primary = cvResponse?.data.find((cv) => cv.is_primary);
    setCvId(primary?.id || cvOptions[0].value);
  }, [isOpen, cvOptions, cvResponse]);

  const handleSubmit = () => {
    if (!cvId) {
      return;
    }

    applyMutation.mutate(
      {
        jobId,
        input: {
          cv_id: cvId,
          cover_letter: coverLetter || undefined,
        },
      },
      {
        onSuccess: () => {
          onClose();
          setCoverLetter('');
          setCvId('');
        },
      }
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Apply to ${jobTitle}`}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={applyMutation.isPending}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            disabled={!cvId || applyMutation.isPending || isLoadingCvs || cvOptions.length === 0}
            isLoading={applyMutation.isPending}
          >
            Submit Application
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {/* CV Selection */}
        <div>
          <Select
            label="Select Your CV/Resume *"
            value={cvId}
            onChange={(e) => setCvId(e.target.value)}
            options={cvOptions}
            placeholder="Choose a CV to attach"
            required
            disabled={isLoadingCvs || cvOptions.length === 0}
          />
          {cvOptions.length === 0 ? (
            <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">
              You need at least one CV before applying.{' '}
              <a href="/student/cv" className="text-blue-600 hover:underline">
                Create one here
              </a>
              .
            </p>
          ) : (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Your primary CV is selected by default. You can change it anytime.
            </p>
          )}
        </div>

        {/* Cover Letter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Cover Letter (Optional)
          </label>
          <textarea
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            rows={8}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white dark:bg-gray-700"
            placeholder="Introduce yourself and explain why you're a great fit for this position..."
          />
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {coverLetter.length} / 1000 characters
          </p>
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
            <div className="text-sm text-blue-800 dark:text-blue-200">
              <p className="font-medium mb-1">Application Tips:</p>
              <ul className="list-disc list-inside space-y-1 text-blue-700 dark:text-blue-300">
                <li>Make sure your CV is up-to-date</li>
                <li>Tailor your cover letter to this specific role</li>
                <li>Highlight relevant skills and experience</li>
                <li>Proofread before submitting</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
