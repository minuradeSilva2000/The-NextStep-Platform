'use client';

import { useParams, useRouter } from 'next/navigation';
import { useComplaintDetail } from '@/hooks/useComplaints';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Textarea } from '@/components/ui/Textarea';
import { ArrowLeft, Send, Clock } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Skeleton } from '@/components/ui/Skeleton';

export default function ComplaintDetailPage() {
  const params = useParams();
  const trackingId = params.trackingId as string;
  const router = useRouter();

  const { complaintDetail, messages, isLoading, isAddingMessage, addMessage } =
    useComplaintDetail(trackingId);

  const [messageText, setMessageText] = useState('');

  const handleAddMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!messageText.trim()) {
      toast.error('Message cannot be empty');
      return;
    }

    try {
      await addMessage({
        message: messageText,
        isInternal: false,
      });
      setMessageText('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to send message');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!complaintDetail) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">Complaint not found</p>
            <Link href="/complaints">
              <Button variant="outline">Back to Complaints</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { complaint, submitter, timeline } = complaintDetail;

  const statusConfig: Record<string, { color: string; label: string }> = {
    open: { color: 'bg-blue-100 text-blue-800', label: 'Open' },
    assigned: { color: 'bg-yellow-100 text-yellow-800', label: 'Assigned' },
    in_progress: { color: 'bg-purple-100 text-purple-800', label: 'In Progress' },
    resolved: { color: 'bg-green-100 text-green-800', label: 'Resolved' },
    closed: { color: 'bg-gray-100 text-gray-800', label: 'Closed' },
  };

  const status = statusConfig[complaint.status] || statusConfig.open;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <Link
          href="/complaints"
          className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Complaints
        </Link>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Complaint Details */}
          <div className="lg:col-span-2">
            <Card className="p-6 mb-6">
              {/* Title */}
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {complaint.subject}
              </h1>

              {/* Tracking ID */}
              <p className="text-gray-600 dark:text-gray-400 font-mono mb-4">
                Tracking ID: {complaint.tracking_id}
              </p>

              {/* Badges */}
              <div className="flex items-center gap-3 mb-6 flex-wrap">
                <Badge className={status.color}>{status.label}</Badge>
                <Badge variant="gray">{complaint.category}</Badge>
                <Badge variant="gray">
                  {complaint.priority.charAt(0).toUpperCase() + complaint.priority.slice(1)}{' '}
                  Priority
                </Badge>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Description</h3>
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">
                  {complaint.description}
                </p>
              </div>

              {/* Resolution Notes (if resolved) */}
              {complaint.status === 'resolved' && complaint.resolution_notes && (
                <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <h3 className="font-semibold text-green-900 dark:text-green-300 mb-2">
                    Resolution Notes
                  </h3>
                  <p className="text-green-800 dark:text-green-200 whitespace-pre-wrap">
                    {complaint.resolution_notes}
                  </p>
                </div>
              )}

              {/* Metadata */}
              <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400 py-4 border-t border-gray-200 dark:border-gray-700">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">Submitted</p>
                  {format(new Date(complaint.created_at), 'MMM dd, yyyy HH:mm')}
                </div>
                {complaint.resolved_at && (
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">Resolved</p>
                    {format(new Date(complaint.resolved_at), 'MMM dd, yyyy HH:mm')}
                  </div>
                )}
              </div>
            </Card>

            {/* Timeline */}
            <Card className="p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Timeline</h3>
              <div className="space-y-4">
                {timeline.map((entry, index) => (
                  <div key={entry.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                        <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      {index !== timeline.length - 1 && (
                        <div className="w-0.5 h-12 bg-gray-300 dark:bg-gray-600 mt-2" />
                      )}
                    </div>
                    <div className="flex-1 pt-1">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {entry.action.replace(/_/g, ' ').charAt(0).toUpperCase() +
                          entry.action.replace(/_/g, ' ').slice(1)}
                      </p>
                      {entry.notes && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">{entry.notes}</p>
                      )}
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        {format(new Date(entry.created_at), 'MMM dd, yyyy HH:mm')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Messages */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Messages ({messages.length})
              </h3>

              {/* Message List */}
              <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                {messages.length > 0 ? (
                  messages.map((msg) => (
                    <div key={msg.id} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          {msg.sender_id === submitter.id ? 'You' : 'Staff Member'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-500">
                          {format(new Date(msg.created_at), 'MMM dd, yyyy HH:mm')}
                        </p>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{msg.message}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-600 dark:text-gray-400 py-4">
                    No messages yet
                  </p>
                )}
              </div>

              {/* Add Message Form */}
              <form onSubmit={handleAddMessage} className="space-y-3">
                <Textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Add a message to this complaint..."
                  rows={3}
                  className="resize-none"
                />
                <Button
                  type="submit"
                  disabled={isAddingMessage || !messageText.trim()}
                  className="w-full"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {isAddingMessage ? 'Sending...' : 'Send Message'}
                </Button>
              </form>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Details</h3>

              <div className="space-y-4">
                <div>
                  <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Category</p>
                  <p className="text-gray-900 dark:text-white">{complaint.category}</p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Priority</p>
                  <p className="text-gray-900 dark:text-white">
                    {complaint.priority.charAt(0).toUpperCase() + complaint.priority.slice(1)}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Status</p>
                  <Badge className={status.color}>{status.label}</Badge>
                </div>

                {complaint.assigned_to && (
                  <div>
                    <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                      Assigned To
                    </p>
                    <p className="text-gray-900 dark:text-white">Staff Team</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
