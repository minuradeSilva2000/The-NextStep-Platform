'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { CalendarDays, Clock3, Mail, Star } from 'lucide-react';
import { addDays, format } from 'date-fns';
import { Badge, Button, Card, Input, Select, Spinner, Textarea } from '@/components/ui';
import { BookingCalendar } from '@/components/appointments/BookingCalendar';
import {
  useBookAppointment,
  useConsultant,
  useConsultantAvailability,
} from '@/hooks/useAppointments';
import type { AppointmentType } from '@/types/appointment.types';

const appointmentTypes: Array<{ value: AppointmentType; label: string }> = [
  { value: 'career_guidance', label: 'Career Guidance' },
  { value: 'cv_review', label: 'CV Review' },
  { value: 'interview_prep', label: 'Interview Preparation' },
];

const dayLabels = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function ConsultantProfilePage() {
  const params = useParams<{ id: string }>();
  const consultantId = params?.id || '';
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(addDays(new Date(), 13), 'yyyy-MM-dd'));
  const [selectedSlot, setSelectedSlot] = useState<{
    date: string;
    start_time: string;
    end_time: string;
  } | null>(null);
  const [type, setType] = useState<AppointmentType>('career_guidance');
  const [notes, setNotes] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [bookingOpen, setBookingOpen] = useState(false);

  const consultantQuery = useConsultant(consultantId);
  const availabilityQuery = useConsultantAvailability(consultantId, {
    start_date: startDate,
    end_date: endDate,
  });
  const bookMutation = useBookAppointment();

  const consultant = consultantQuery.data;
  const availability = availabilityQuery.data?.slots || [];

  const nextAvailableSlot = (() => {
    for (const day of availability) {
      const openSlot = day.slots.find((slot) => slot.available);
      if (openSlot) {
        return {
          date: day.date,
          start_time: openSlot.start_time,
          end_time: openSlot.end_time,
        };
      }
    }
    return null;
  })();

  const openBookingModal = (slot: { date: string; start_time: string; end_time: string }) => {
    setSelectedSlot(slot);
    setBookingOpen(true);
  };

  const handleBook = async () => {
    if (!selectedSlot || !consultant) {
      return;
    }

    await bookMutation.mutateAsync({
      consultant_id: consultant.id,
      scheduled_date: selectedSlot.date,
      start_time: selectedSlot.start_time,
      end_time: selectedSlot.end_time,
      type,
      notes: notes.trim() || undefined,
    });
    setBookingOpen(false);
    setNotes('');
    setMeetingLink('');
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <Link
          href="/consultants"
          className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-300"
        >
          Back to consultants
        </Link>
      </div>

      {consultantQuery.isLoading || availabilityQuery.isLoading ? (
        <div className="flex justify-center py-24">
          <Spinner size="lg" />
        </div>
      ) : consultant ? (
        <>
          <section className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
            <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-700">
              <div className="flex flex-col gap-6 md:flex-row md:items-start">
                <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-emerald-100 text-3xl font-bold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                  {consultant.first_name.charAt(0)}
                  {consultant.last_name.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">
                        {consultant.first_name} {consultant.last_name}
                      </h1>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {consultant.years_experience ?? 0} years of guided career support
                      </p>
                    </div>
                    <Badge variant={consultant.is_available ? 'success' : 'gray'}>
                      {consultant.is_available ? 'Available for bookings' : 'Currently unavailable'}
                    </Badge>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
                      <Star className="h-4 w-4 text-amber-500" />
                      {Number(consultant.avg_rating || 0).toFixed(1)} rating
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
                      <CalendarDays className="h-4 w-4 text-emerald-500" />
                      {consultant.upcoming_appointments ?? 0} upcoming appointments
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">
                      <Clock3 className="h-4 w-4 text-cyan-500" />
                      {consultant.hourly_rate
                        ? `$${consultant.hourly_rate}/hour`
                        : 'Pricing on request'}
                    </span>
                  </div>

                  <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                    {consultant.bio || 'This consultant has not shared a bio yet.'}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {(consultant.specializations || []).map((item) => (
                      <Badge key={item} variant="info">
                        {item}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-700">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Book a session
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Pick an open slot and confirm the session details before booking.
              </p>

              <div className="mt-4 space-y-4 text-sm text-slate-600 dark:text-slate-300">
                <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 dark:bg-slate-800/80">
                  <span>Next available</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {nextAvailableSlot
                      ? `${new Date(`${nextAvailableSlot.date}T00:00:00`).toLocaleDateString()} ${nextAvailableSlot.start_time.slice(0, 5)}`
                      : 'Not scheduled'}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 dark:bg-slate-800/80">
                  <span>Sessions completed</span>
                  <span className="font-medium text-slate-900 dark:text-white">
                    {consultant.total_sessions}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 dark:bg-slate-800/80">
                  <span>Contact</span>
                  <span className="inline-flex items-center gap-1 font-medium text-slate-900 dark:text-white">
                    <Mail className="h-4 w-4" />
                    {consultant.email}
                  </span>
                </div>
              </div>
            </Card>
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
                  Available dates
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Slots are grouped by day so you can compare open windows quickly.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="Start date"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
                <Input
                  label="End date"
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                />
              </div>
            </div>

            <BookingCalendar
              days={availability}
              selectedSlot={selectedSlot ?? nextAvailableSlot}
              onSelect={openBookingModal}
            />
          </section>

          <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-700">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Session notes
              </h2>
              <div className="mt-4 space-y-4">
                <Select
                  label="Session type"
                  value={type}
                  onChange={(event) => setType(event.target.value as AppointmentType)}
                  options={appointmentTypes}
                />
                <Textarea
                  label="What would you like to discuss?"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  rows={5}
                  placeholder="Share your goals, questions, or any documents you want the consultant to review."
                />
                <Input
                  label="Optional meeting link"
                  value={meetingLink}
                  onChange={(event) => setMeetingLink(event.target.value)}
                  placeholder="https://meet.google.com/..."
                  helperText="Leave blank unless you want to propose a meeting room for the session."
                />
              </div>
            </Card>

            <Card className="border-slate-200/80 bg-white/90 shadow-sm dark:border-slate-700">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Recent feedback
              </h2>
              <div className="mt-4 space-y-3">
                {consultant.feedback.length ? (
                  consultant.feedback.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">
                            {item.is_anonymous
                              ? 'Anonymous student'
                              : `${item.first_name} ${item.last_name}`}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {new Date(item.created_at).toLocaleDateString()} ·{' '}
                            {dayLabels[new Date(`${item.scheduled_date}T00:00:00`).getDay()]}
                          </p>
                        </div>
                        <Badge variant="warning">{item.rating} / 5</Badge>
                      </div>
                      {item.comment ? (
                        <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                          {item.comment}
                        </p>
                      ) : null}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No feedback has been shared yet.
                  </p>
                )}
              </div>
            </Card>
          </section>

          {bookingOpen && selectedSlot ? (
            <BookingModal
              consultantName={`${consultant.first_name} ${consultant.last_name}`}
              slot={selectedSlot ?? nextAvailableSlot!}
              type={type}
              notes={notes}
              isSubmitting={bookMutation.isPending}
              onClose={() => setBookingOpen(false)}
              onConfirm={handleBook}
            />
          ) : null}
        </>
      ) : (
        <Card>
          <p className="text-sm text-slate-500 dark:text-slate-400">Consultant not found.</p>
        </Card>
      )}
    </div>
  );
}

function BookingModal({
  consultantName,
  slot,
  type,
  notes,
  isSubmitting,
  onClose,
  onConfirm,
}: {
  consultantName: string;
  slot: { date: string; start_time: string; end_time: string };
  type: AppointmentType;
  notes: string;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const selectedType = appointmentTypes.find((item) => item.value === type)?.label || type;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-slate-950 p-6 text-white shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-400">Confirm booking</p>
            <h3 className="text-xl font-semibold">{consultantName}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-slate-400 hover:text-white"
          >
            Close
          </button>
        </div>

        <div className="mt-5 space-y-3 rounded-2xl bg-white/5 p-4 text-sm text-slate-200">
          <p>
            <span className="text-slate-400">Date:</span>{' '}
            {new Date(`${slot.date}T00:00:00`).toLocaleDateString()}
          </p>
          <p>
            <span className="text-slate-400">Time:</span> {slot.start_time.slice(0, 5)} -{' '}
            {slot.end_time.slice(0, 5)}
          </p>
          <p>
            <span className="text-slate-400">Type:</span> {selectedType}
          </p>
          <p>
            <span className="text-slate-400">Notes:</span> {notes.trim() || 'No notes provided'}
          </p>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-white/20 text-white hover:bg-white/10"
          >
            Cancel
          </Button>
          <Button
            isLoading={isSubmitting}
            onClick={onConfirm}
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            Confirm booking
          </Button>
        </div>
      </div>
    </div>
  );
}
