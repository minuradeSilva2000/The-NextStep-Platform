'use client';

import { useParams, useRouter } from 'next/navigation';
import { useComplaintDetail, useAdminComplaints } from '@/hooks/useComplaints';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Textarea } from '@/components/ui/Textarea';
import {
  SelectRoot,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { ArrowLeft, Send, Clock } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Skeleton } from '@/components/ui/Skeleton';

export default function AdminComplaintDetailPage() {
  const params = useParams();
  const trackingId = params.trackingId as string;
  const router = useRouter();
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin';

  const { complaintDetail, messages, isLoading, isAddingMessage, addMessage } = useComplaintDetail(
    trackingId,
    isAdmin
  );

  const { updateStatus, isUpdatingStatus, resolveComplaint, isResolving } =
    useAdminComplaints(isAdmin);

  useEffect(() => {
    if (user && !isAdmin) {
      router.replace('/complaints');
    }
  }, [user, isAdmin, router]);

  if (user && !isAdmin) {
    return null;
  }

  const [messageText, setMessageText] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [showResolveForm, setShowResolveForm] = useState(false);
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [newStatus, setNewStatus] = useState<string>('');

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

  const handleAddInternalNote = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!internalNote.trim()) {
      toast.error('Note cannot be empty');
      return;
    }

    try {
      await addMessage({
        message: internalNote,
        isInternal: true,
      });
      setInternalNote('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add note');
    }
  };

  const handleUpdateStatus = async () => {
    if (!newStatus) {
      toast.error('Please select a status');
      return;
    }

    try {
      await updateStatus(complaintDetail!.complaint.id, {
        status: newStatus,
      });
      setNewStatus('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  const handleResolve = async () => {
    if (!resolutionNotes.trim()) {
      toast.error('Please provide resolution notes');
      return;
    }

    try {
      await resolveComplaint(complaintDetail!.complaint.id, {
        resolutionNotes,
      });
      setShowResolveForm(false);
      setResolutionNotes('');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to resolve complaint');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!complaintDetail) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">Complaint not found</p>
            <Link href="/admin/complaints">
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <Link
          href="/admin/complaints"
          className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Complaints
        </Link>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Complaint Details */}
            <Card className="p-6 mb-6">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {complaint.subject}
              </h1>

              <p className="text-gray-600 dark:text-gray-400 font-mono mb-4">
                {complaint.tracking_id}
              </p>

              <div className="flex items-center gap-3 mb-6 flex-wrap">
                <Badge className={status.color}>{status.label}</Badge>
                <Badge variant="gray">{complaint.category}</Badge>
                <Badge variant="gray">
                  {complaint.priority.charAt(0).toUpperCase() + complaint.priority.slice(1)}{' '}
                  Priority
                </Badge>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Description</h3>
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">
                  {complaint.description}
                </p>
              </div>

              {complaint.status === 'resolved' && complaint.resolution_notes && (
                <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <h3 className="font-semibold text-green-900 dark:text-green-300 mb-2">
                    Resolution Notes
                  </h3>
                  <p className="text-green-800 dark:text-green-200 whitespace-pre-wrap">
                    {complaint.resolution_notes}
                  </p>
                </div>
              )}

              <div className="mt-6 grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400 py-4 border-t border-gray-200 dark:border-gray-700">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">Submitted By</p>
                  <p>{submitter.full_name}</p>
                  <p className="text-xs">{submitter.email}</p>
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">Submitted Date</p>
                  {format(new Date(complaint.created_at), 'MMM dd, yyyy HH:mm')}
                </div>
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
                        <Clock className="w-5 h-5 text-blue-600" />
                      </div>
                      {index !== timeline.length - 1 && (
                        <div className="w-0.5 h-12 bg-gray-300 mt-2" />
                      )}
                    </div>
                    <div className="flex-1 pt-1">
                      <p className="font-semibold">
                        {entry.action.replace(/_/g, ' ').charAt(0).toUpperCase() +
                          entry.action.replace(/_/g, ' ').slice(1)}
                      </p>
                      {entry.notes && <p className="text-sm text-gray-600">{entry.notes}</p>}
                      <p className="text-xs text-gray-500 mt-1">
                        {format(new Date(entry.created_at), 'MMM dd HH:mm')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Messages & Notes */}
            <Card className="p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Communication & Internal Notes
              </h3>

              {/* Message List */}
              <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                {messages.length > 0 ? (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-3 rounded-lg ${
                        msg.is_internal
                          ? 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800'
                          : 'bg-gray-50 dark:bg-gray-800'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {msg.sender_id === submitter.id ? submitter.full_name : 'Staff Note'}
                          </p>
                          {msg.is_internal && <Badge variant="gray">Internal</Badge>}
                        </div>
                        <p className="text-xs text-gray-500">
                          {format(new Date(msg.created_at), 'MMM dd HH:mm')}
                        </p>
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{msg.message}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-600 py-4">No messages yet</p>
                )}
              </div>

              {/* Add Public Message */}
              <form onSubmit={handleAddMessage} className="mb-6 space-y-3">
                <label className="text-sm font-semibold text-gray-900 dark:text-white">
                  Add Message (Visible to Submitter)
                </label>
                <Textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Send message to complaint submitter..."
                  rows={2}
                  className="resize-none"
                />
                <Button type="submit" disabled={isAddingMessage || !messageText.trim()} size="sm">
                  <Send className="w-4 h-4 mr-2" />
                  Send Message
                </Button>
              </form>

              {/* Add Internal Note */}
              <form onSubmit={handleAddInternalNote} className="space-y-3">
                <label className="text-sm font-semibold text-gray-900 dark:text-white">
                  Add Internal Note (Staff Only)
                </label>
                <Textarea
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                  placeholder="Add internal notes for staff..."
                  rows={2}
                  className="resize-none"
                />
                <Button
                  type="submit"
                  disabled={isAddingMessage || !internalNote.trim()}
                  size="sm"
                  variant="outline"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Add Note
                </Button>
              </form>
            </Card>
          </div>

          {/* Sidebar - Admin Actions */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Admin Actions
              </h3>

              <div className="space-y-4">
                {/* Update Status */}
                <div>
                  <label className="text-sm font-semibold text-gray-900 dark:text-white mb-2 block">
                    Update Status
                  </label>
                  <div className="flex gap-2">
                    <SelectRoot value={newStatus} onValueChange={setNewStatus}>
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="New status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="assigned">Assigned</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </SelectRoot>
                    <Button
                      onClick={handleUpdateStatus}
                      disabled={isUpdatingStatus || !newStatus}
                      size="sm"
                    >
                      Update
                    </Button>
                  </div>
                </div>

                {/* Resolve Complaint */}
                {complaint.status !== 'resolved' && (
                  <div>
                    {!showResolveForm ? (
                      <Button
                        onClick={() => setShowResolveForm(true)}
                        variant="outline"
                        className="w-full"
                        size="sm"
                      >
                        Resolve Complaint
                      </Button>
                    ) : (
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900 dark:text-white">
                          Resolution Notes *
                        </label>
                        <Textarea
                          value={resolutionNotes}
                          onChange={(e) => setResolutionNotes(e.target.value)}
                          placeholder="Explain how the complaint was resolved..."
                          rows={3}
                          className="resize-none text-sm"
                        />
                        <div className="flex gap-2">
                          <Button
                            onClick={handleResolve}
                            disabled={isResolving || !resolutionNotes.trim()}
                            size="sm"
                            className="flex-1"
                          >
                            {isResolving ? 'Resolving...' : 'Confirm'}
                          </Button>
                          <Button
                            onClick={() => {
                              setShowResolveForm(false);
                              setResolutionNotes('');
                            }}
                            variant="outline"
                            size="sm"
                            className="flex-1"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Details */}
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Details</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">Category</p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {complaint.category}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">Priority</p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {complaint.priority.charAt(0).toUpperCase() + complaint.priority.slice(1)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400">Current Status</p>
                      <Badge className={status.color}>{status.label}</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
