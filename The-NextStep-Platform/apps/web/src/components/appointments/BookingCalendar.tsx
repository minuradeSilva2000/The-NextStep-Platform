import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import type {
  ConsultantAvailabilityDay,
  ConsultantAvailabilitySlot,
} from '@/types/appointment.types';

interface BookingCalendarProps {
  days: ConsultantAvailabilityDay[];
  selectedSlot?: {
    date: string;
    start_time: string;
    end_time: string;
  } | null;
  onSelect: (slot: { date: string; start_time: string; end_time: string }) => void;
}

const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function BookingCalendar({ days, selectedSlot, onSelect }: BookingCalendarProps) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {days.map((day) => (
        <Card
          key={day.date}
          className="border-slate-200/80 bg-white/90 shadow-sm backdrop-blur dark:border-slate-700"
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {dayLabels[day.day_of_week]}
              </p>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                {new Date(`${day.date}T00:00:00`).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </h3>
            </div>
            {day.blocked ? (
              <Badge variant="danger">Blocked</Badge>
            ) : (
              <Badge variant="success">Open</Badge>
            )}
          </div>

          {day.blocked ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              This date is not available for booking.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {day.slots.length ? (
                day.slots.map((slot) => (
                  <SlotButton
                    key={`${day.date}-${slot.start_time}`}
                    day={day.date}
                    slot={slot}
                    selected={Boolean(
                      selectedSlot &&
                      selectedSlot.date === day.date &&
                      selectedSlot.start_time === slot.start_time &&
                      selectedSlot.end_time === slot.end_time
                    )}
                    onSelect={onSelect}
                  />
                ))
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No slots configured for this day.
                </p>
              )}
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

function SlotButton({
  day,
  slot,
  selected,
  onSelect,
}: {
  day: string;
  slot: ConsultantAvailabilitySlot;
  selected: boolean;
  onSelect: (slot: { date: string; start_time: string; end_time: string }) => void;
}) {
  return (
    <button
      type="button"
      disabled={!slot.available}
      onClick={() => onSelect({ date: day, start_time: slot.start_time, end_time: slot.end_time })}
      className={`rounded-xl border px-3 py-2 text-sm font-medium transition ${
        selected
          ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-400 dark:bg-emerald-900/30 dark:text-emerald-200'
          : slot.available
            ? 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-200 dark:hover:border-emerald-500/60 dark:hover:bg-emerald-950/30'
            : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
      }`}
    >
      <span>{slot.start_time.slice(0, 5)}</span>
      <span className="mx-1">-</span>
      <span>{slot.end_time.slice(0, 5)}</span>
      {!slot.available && slot.reason ? <span className="ml-2 text-xs">{slot.reason}</span> : null}
    </button>
  );
}
