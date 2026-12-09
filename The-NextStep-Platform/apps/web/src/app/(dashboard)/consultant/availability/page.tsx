'use client';

import { useState } from 'react';
import { Plus, CalendarOff, Save } from 'lucide-react';
import { Badge, Button, Card, Input, Select, Spinner } from '@/components/ui';
import {
  useAddBlockedDate,
  useMyConsultantAvailability,
  useUpdateConsultantAvailability,
} from '@/hooks/useAppointments';
import type { ConsultantAvailabilitySlotInput } from '@/types/appointment.types';

const dayOptions = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

const defaultSlot = (): ConsultantAvailabilitySlotInput => ({
  day_of_week: 1,
  start_time: '09:00:00',
  end_time: '12:00:00',
  slot_duration: 60,
  is_active: true,
});

export default function ConsultantAvailabilityPage() {
  const { data, isLoading } = useMyConsultantAvailability();
  const updateMutation = useUpdateConsultantAvailability();
  const blockedMutation = useAddBlockedDate();
  const [slots, setSlots] = useState<ConsultantAvailabilitySlotInput[]>([defaultSlot()]);
  const [blockedDate, setBlockedDate] = useState('');
  const [blockedReason, setBlockedReason] = useState('');

  const displaySlots = slots.length
    ? slots
    : data?.availability?.length
      ? data.availability.map((slot) => ({
          day_of_week: slot.day_of_week,
          start_time: slot.start_time,
          end_time: slot.end_time,
          slot_duration: Number(slot.slot_duration ?? 60),
          is_active: Boolean(slot.is_active),
        }))
      : [defaultSlot()];

  const updateSlot = <K extends keyof ConsultantAvailabilitySlotInput>(
    index: number,
    field: K,
    value: ConsultantAvailabilitySlotInput[K]
  ) => {
    setSlots((current) =>
      current.map((slot, slotIndex) => (slotIndex === index ? { ...slot, [field]: value } : slot))
    );
  };

  const saveAvailability = async () => {
    await updateMutation.mutateAsync({ slots: displaySlots });
  };

  const addBlockedDate = async () => {
    if (!blockedDate) return;
    await blockedMutation.mutateAsync({
      blocked_date: blockedDate,
      reason: blockedReason.trim() || undefined,
    });
    setBlockedDate('');
    setBlockedReason('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Availability</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Keep your weekly schedule and blocked dates current so students only see valid slots.
        </p>
      </div>

      {isLoading && !data ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <Card>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Weekly slots
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Add as many blocks as you need for each day.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                icon={<Plus className="h-4 w-4" />}
                onClick={() => setSlots((current) => [...current, defaultSlot()])}
              >
                Add slot
              </Button>
            </div>

            <div className="mt-5 space-y-4">
              {displaySlots.map((slot, index) => (
                <div
                  key={`${slot.day_of_week}-${index}`}
                  className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"
                >
                  <div className="grid gap-4 md:grid-cols-5">
                    <Select
                      label="Day"
                      value={String(slot.day_of_week)}
                      onChange={(event) =>
                        updateSlot(
                          index,
                          'day_of_week',
                          Number(event.target.value) as 0 | 1 | 2 | 3 | 4 | 5 | 6
                        )
                      }
                      options={dayOptions.map((day) => ({
                        value: String(day.value),
                        label: day.label,
                      }))}
                    />
                    <Input
                      label="Start"
                      type="time"
                      value={slot.start_time.slice(0, 5)}
                      onChange={(event) =>
                        updateSlot(index, 'start_time', `${event.target.value}:00`)
                      }
                    />
                    <Input
                      label="End"
                      type="time"
                      value={slot.end_time.slice(0, 5)}
                      onChange={(event) =>
                        updateSlot(index, 'end_time', `${event.target.value}:00`)
                      }
                    />
                    <Input
                      label="Duration (min)"
                      type="number"
                      min={15}
                      step={15}
                      value={slot.slot_duration}
                      onChange={(event) =>
                        updateSlot(index, 'slot_duration', Number(event.target.value))
                      }
                    />
                    <div className="flex items-end gap-3">
                      <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={slot.is_active}
                          onChange={(event) => updateSlot(index, 'is_active', event.target.checked)}
                        />
                        Active
                      </label>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setSlots((current) =>
                            (current.length ? current : displaySlots).filter(
                              (_, slotIndex) => slotIndex !== index
                            )
                          )
                        }
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <Button
                icon={<Save className="h-4 w-4" />}
                isLoading={updateMutation.isPending}
                onClick={saveAvailability}
              >
                Save schedule
              </Button>
            </div>
          </Card>

          <div className="space-y-6">
            <Card>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Blocked dates
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Mark days you are unavailable for any reason.
              </p>

              <div className="mt-4 space-y-4">
                <Input
                  label="Date"
                  type="date"
                  value={blockedDate}
                  onChange={(event) => setBlockedDate(event.target.value)}
                />
                <Input
                  label="Reason"
                  value={blockedReason}
                  onChange={(event) => setBlockedReason(event.target.value)}
                  placeholder="Holiday, training, travel..."
                />
                <Button
                  variant="outline"
                  fullWidth
                  icon={<CalendarOff className="h-4 w-4" />}
                  onClick={addBlockedDate}
                  isLoading={blockedMutation.isPending}
                >
                  Add blocked date
                </Button>
              </div>
            </Card>

            <Card>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Current blocked dates
              </h2>
              <div className="mt-4 space-y-3">
                {data?.blocked_dates?.length ? (
                  data.blocked_dates.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">
                            {new Date(`${item.blocked_date}T00:00:00`).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            {item.reason || 'No reason provided'}
                          </p>
                        </div>
                        <Badge variant="danger">Blocked</Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No blocked dates yet.
                  </p>
                )}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
