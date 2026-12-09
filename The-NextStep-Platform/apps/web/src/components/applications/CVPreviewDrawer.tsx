'use client';

import { X, Download, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface CVPreviewDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cvUrl?: string;
  applicantName?: string;
}

export function CVPreviewDrawer({ isOpen, onClose, cvUrl, applicantName }: CVPreviewDrawerProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40" onClick={onClose} />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full md:w-3/4 lg:w-2/3 bg-white dark:bg-gray-800 shadow-xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 px-6 py-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            {applicantName ? `${applicantName}'s CV` : 'CV Preview'}
          </h2>
          <div className="flex items-center gap-2">
            {cvUrl && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Download className="w-4 h-4" />}
                  onClick={() => window.open(cvUrl, '_blank')}
                >
                  Download
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  icon={<ExternalLink className="w-4 h-4" />}
                  onClick={() => window.open(cvUrl, '_blank')}
                >
                  Open
                </Button>
              </>
            )}
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-200 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-300"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden bg-gray-100 dark:bg-gray-900 p-4">
          {cvUrl ? (
            <iframe src={cvUrl} className="w-full h-full rounded-lg bg-white" title="CV Preview" />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-gray-500 dark:text-gray-400">No CV available for preview</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
