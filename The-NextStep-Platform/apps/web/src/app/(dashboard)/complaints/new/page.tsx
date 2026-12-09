'use client';

import { useRouter } from 'next/navigation';
import { useComplaints } from '@/hooks/useComplaints';
import { ComplaintForm } from '@/components/complaints/ComplaintForm';
import { Card } from '@/components/ui/Card';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function NewComplaintPage() {
  const router = useRouter();
  const { createComplaint, isCreating } = useComplaints();

  const handleSubmit = async (data: any) => {
    await createComplaint(data);
    router.push('/complaints');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/complaints"
            className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Complaints
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Submit a Complaint</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Please provide detailed information about your complaint so we can assist you better.
          </p>
        </div>

        {/* Form Card */}
        <Card className="p-6">
          <ComplaintForm
            onSubmit={handleSubmit}
            isLoading={isCreating}
            submitButtonText="Submit Complaint"
          />
        </Card>

        {/* Help Section */}
        <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
            Tips for Better Complaint Resolution
          </h3>
          <ul className="text-sm text-blue-800 dark:text-blue-300 space-y-1">
            <li>• Be specific and include dates and times</li>
            <li>• Provide screenshots or relevant details</li>
            <li>• Describe what steps you've already taken</li>
            <li>• Set appropriate priority level</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
