'use client';

import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, Video } from 'lucide-react';
import { Badge, Button, Card, Spinner, Input } from '@/components/ui';
import {
  useCancelAppointment,
  useConfirmAppointment,
  useMyAppointments,
} from '@/hooks/useAppointments';
import type { AppointmentRecord } from '@/types/appointment.types';

export default function ConsultantAppointmentsPage() {
  const { data = [], isLoading } = useMyAppointments();
  const confirmMutation = useConfirmAppointment();
  const cancelMutation = useCancelAppointment();
  const [confirmTarget, setConfirmTarget] = useState<AppointmentRecord | null>(null);
  const [meetingLink, setMeetingLink] = useState('');
  const [cancelTarget, setCancelTarget] = useState<AppointmentRecord | null>(null);
  const [reason, setReason] = useState('');

  const pending = useMemo(() => data.filter((item) => item.status === 'pending'), [data]);
  const confirmed = useMemo(() => data.filter((item) => item.status === 'confirmed'), [data]);
  const completed = useMemo(() => data.filter((item) => item.status === 'completed'), [data]);

  const confirmAppointment = async () => {
    if (!confirmTarget) return;
    await confirmMutation.mutateAsync({
      id: confirmTarget.id,
      payload: meetingLink.trim() ? { meeting_link: meetingLink.trim() } : {},
    });
    setConfirmTarget(null);
    setMeetingLink('');
  };

  const cancelAppointment = async () => {
    if (!cancelTarget) return;
    await cancelMutation.mutateAsync({
      id: cancelTarget.id,
      payload: { reason: reason.trim() || 'Cancelled by consultant' },
    });
    setCancelTarget(null);
    setReason('');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">
            Appointment schedule
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Review pending requests, confirm sessions, and keep your schedule current.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">
            <StatCard title="Total" value={data.length} />
            <StatCard title="Pending" value={pending.length} />
            <StatCard title="Confirmed" value={confirmed.length} />
            <StatCard title="Completed" value={completed.length} />
          </div>

          <Card>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Pending requests
            </h2>
            <div className="mt-4 space-y-3">
              {pending.length ? (
                pending.map((item) => (
                  <AppointmentCard
                    key={item.id}
                    item={item}
                    actions={
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          icon={<CheckCircle2 className="h-4 w-4" />}
                          onClick={() => setConfirmTarget(item)}
                        >
                          Confirm
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => setCancelTarget(item)}>
                          Cancel
                        </Button>
                      </div>
                    }
                  />
                ))
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No pending appointments.
                </p>
              )}
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Confirmed sessions
            </h2>
            <div className="mt-4 space-y-3">
              {confirmed.length ? (
                confirmed.map((item) => (
                  <AppointmentCard
                    key={item.id}
                    item={item}
                    actions={
                      <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" onClick={() => setCancelTarget(item)}>
                          Cancel
                        </Button>
                      </div>
                    }
                  />
                ))
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No confirmed sessions yet.
                </p>
              )}
            </div>
          </Card>

          <Card>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Completed history
            </h2>
            <div className="mt-4 space-y-3">
              {completed.length ? (
                completed.map((item) => <AppointmentCard key={item.id} item={item} />)
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No completed appointments yet.
                </p>
              )}
            </div>
          </Card>
        </>
      )}

      {confirmTarget ? (
        <Modal title="Confirm appointment" onClose={() => setConfirmTarget(null)}>
          <div className="space-y-4">
            <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-800/80 dark:text-slate-300">
              Confirm the booking and optionally attach a video meeting link.
            </div>
            <Input
              label="Meeting link"
              value={meetingLink}
              onChange={(event) => setMeetingLink(event.target.value)}
              placeholder="https://meet.google.com/..."
              icon={<Video className="h-4 w-4" />}
            />
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setConfirmTarget(null)}>
                Close
              </Button>
              <Button isLoading={confirmMutation.isPending} onClick={confirmAppointment}>
                Confirm booking
              </Button>
            </div>
          </div>
        </Modal>
      ) : null}

      {cancelTarget ? (
        <Modal title="Cancel appointment" onClose={() => setCancelTarget(null)}>
          <div className="space-y-4">
            <Input
              label="Reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Why is this appointment being cancelled?"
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
              {item.student_first_name} {item.student_last_name}
            </h3>
            <Badge variant={statusToVariant(item.status)}>{item.status.replaceAll('_', ' ')}</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {new Date(`${item.scheduled_date}T00:00:00`).toLocaleDateString()} ·{' '}
            {item.start_time.slice(0, 5)} - {item.end_time.slice(0, 5)}
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {item.type.replaceAll('_', ' ')}
            {item.student_university ? ` · ${item.student_university}` : ''}
          </p>
        </div>
        <div className="text-right text-sm text-slate-500 dark:text-slate-400">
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
      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white p-6 shadow-2xl dark:bg-slate-950">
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
