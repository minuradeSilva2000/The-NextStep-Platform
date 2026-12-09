'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, MessageSquare, Star, XCircle } from 'lucide-react';
import { Badge, Button, Card, Spinner, Textarea } from '@/components/ui';
import {
  useCancelAppointment,
  useMyAppointments,
  useSubmitFeedback,
} from '@/hooks/useAppointments';
import type { AppointmentRecord } from '@/types/appointment.types';

export default function StudentAppointmentsPage() {
  const { data = [], isLoading } = useMyAppointments();
  const cancelMutation = useCancelAppointment();
  const feedbackMutation = useSubmitFeedback();
  const [feedbackTarget, setFeedbackTarget] = useState<AppointmentRecord | null>(null);
  const [cancelTarget, setCancelTarget] = useState<AppointmentRecord | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reason, setReason] = useState('');

  const upcoming = useMemo(
    () => data.filter((item) => item.status !== 'completed' && item.status !== 'cancelled'),
    [data]
  );
  const past = useMemo(
    () => data.filter((item) => item.status === 'completed' || item.status === 'cancelled'),
    [data]
  );

  const submitFeedback = async () => {
    if (!feedbackTarget) return;
    await feedbackMutation.mutateAsync({
      id: feedbackTarget.id,
      payload: { rating, comment: comment.trim() || undefined },
    });
    setFeedbackTarget(null);
    setComment('');
    setRating(5);
  };

  const cancelAppointment = async () => {
    if (!cancelTarget) return;
    await cancelMutation.mutateAsync({
      id: cancelTarget.id,
      payload: { reason: reason.trim() || 'Cancelled by student' },
    });
    setCancelTarget(null);
    setReason('');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">My appointments</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track upcoming sessions, review completed guidance, and leave feedback after the call.
          </p>
        </div>
        <Link href="/consultants">
          <Button icon={<CalendarDays className="h-4 w-4" />}>Book another session</Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard title="Total" value={data.length} />
            <StatCard title="Upcoming" value={upcoming.length} />
            <StatCard title="Past" value={past.length} />
          </div>

          <Card>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Upcoming</h2>
            <div className="mt-4 space-y-3">
              {upcoming.length ? (
                upcoming.map((item) => (
                  <AppointmentCard
                    key={item.id}
                    item={item}
                    actions={
                      <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" onClick={() => setCancelTarget(item)}>
                          Cancel
                        </Button>
                        {item.status === 'completed' ? (
                          <Button
                            size="sm"
                            icon={<Star className="h-4 w-4" />}
                            onClick={() => setFeedbackTarget(item)}
                          >
                            Feedback
                          </Button>
                        ) : null}
                      </div>
                    }
                  />
                ))
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No upcoming appointments.
                </p>
              )}
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">History</h2>
            <div className="mt-4 space-y-3">
              {past.length ? (
                past.map((item) => (
                  <AppointmentCard
                    key={item.id}
                    item={item}
                    actions={
                      <div className="flex flex-wrap gap-2">
                        {item.status === 'completed' ? (
                          <Button
                            size="sm"
                            icon={<MessageSquare className="h-4 w-4" />}
                            onClick={() => setFeedbackTarget(item)}
                          >
                            Feedback
                          </Button>
                        ) : null}
                      </div>
                    }
                  />
                ))
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No appointment history yet.
                </p>
              )}
            </div>
          </Card>
        </>
      )}

      {feedbackTarget ? (
        <Modal title="Leave feedback" onClose={() => setFeedbackTarget(null)}>
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
              Share how the session went and help improve future guidance.
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">Rating</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    className={`rounded-full border px-3 py-1 text-sm ${
                      rating >= value
                        ? 'border-amber-400 bg-amber-100 text-amber-700 dark:border-amber-500 dark:bg-amber-900/40 dark:text-amber-200'
                        : 'border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400'
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>
            <Textarea
              label="Comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={4}
              placeholder="What did you find useful?"
            />
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setFeedbackTarget(null)}>
                Close
              </Button>
              <Button isLoading={feedbackMutation.isPending} onClick={submitFeedback}>
                Submit feedback
              </Button>
            </div>
          </div>
        </Modal>
      ) : null}

      {cancelTarget ? (
        <Modal title="Cancel appointment" onClose={() => setCancelTarget(null)}>
          <div className="space-y-4">
            <Textarea
              label="Reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={4}
              placeholder="Tell the consultant why you need to cancel"
            />
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setCancelTarget(null)}>
                Keep appointment
              </Button>
              <Button
                variant="danger"
                isLoading={cancelMutation.isPending}
                onClick={cancelAppointment}
              >
                Cancel booking
              </Button>
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

function AppointmentCard({
  item,
  actions,
}: {
  item: AppointmentRecord;
  actions?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-slate-900 dark:text-white">
              {item.consultant_first_name} {item.consultant_last_name}
            </h3>
            <Badge variant={statusToVariant(item.status)}>{item.status.replaceAll('_', ' ')}</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {new Date(`${item.scheduled_date}T00:00:00`).toLocaleDateString()} ·{' '}
            {item.start_time.slice(0, 5)} - {item.end_time.slice(0, 5)}
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {item.type.replaceAll('_', ' ')}
            {item.notes ? ` · ${item.notes}` : ''}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2 text-right text-sm text-slate-500 dark:text-slate-400">
          {item.meeting_link ? (
            <a
              className="text-emerald-700 hover:underline dark:text-emerald-300"
              href={item.meeting_link}
              target="_blank"
              rel="noreferrer"
            >
              Join link
            </a>
          ) : null}
          <span>
            {item.consultant_hourly_rate
              ? `$${item.consultant_hourly_rate}/hr`
              : 'Rate available on profile'}
          </span>
        </div>
      </div>
      <div className="mt-4 flex justify-end">{actions}</div>
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <Card>
      <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
      <p className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">{value}</p>
    </Card>
  );
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-white p-6 shadow-2xl dark:bg-slate-950">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            title="Close dialog"
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            <XCircle className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

function statusToVariant(status: AppointmentRecord['status']) {
  switch (status) {
    case 'completed':
      return 'success';
    case 'confirmed':
      return 'info';
    case 'cancelled':
      return 'danger';
    case 'pending':
      return 'warning';
    default:
      return 'gray';
  }
}
