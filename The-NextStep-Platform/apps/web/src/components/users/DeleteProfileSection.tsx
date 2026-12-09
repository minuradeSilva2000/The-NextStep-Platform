'use client';

import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface DeleteProfileSectionProps {
  isDeleting: boolean;
  onDelete: () => void;
}

const CONFIRM_TEXT = 'DELETE';

export function DeleteProfileSection({ isDeleting, onDelete }: DeleteProfileSectionProps) {
  const [confirmText, setConfirmText] = useState('');

  const canDelete = useMemo(() => confirmText.trim() === CONFIRM_TEXT, [confirmText]);

  return (
    <Card className="border-rose-200/70 bg-rose-50/60 dark:border-rose-900/50 dark:bg-rose-950/15">
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-rose-700 dark:text-rose-300">Danger Zone</h2>
          <p className="mt-1 text-sm text-rose-700/90 dark:text-rose-300/90">
            Deleting your profile will archive your account and sign you out immediately. This
            action cannot be undone.
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="delete-profile-confirm"
            className="block text-sm font-medium text-(--foreground)"
          >
            Type {CONFIRM_TEXT} to confirm
          </label>
          <input
            id="delete-profile-confirm"
            value={confirmText}
            onChange={(event) => setConfirmText(event.target.value)}
            placeholder={CONFIRM_TEXT}
            className="w-full rounded-xl border border-rose-200 bg-(--surface) px-4 py-2 text-(--foreground) shadow-sm focus:border-rose-500 focus:ring-2 focus:ring-(--ring) dark:border-rose-900/60 dark:bg-(--surface-strong)"
          />
        </div>

        <div className="flex justify-end">
          <Button
            type="button"
            variant="danger"
            isLoading={isDeleting}
            disabled={!canDelete}
            onClick={onDelete}
          >
            Delete My Profile
          </Button>
        </div>
      </div>
    </Card>
  );
}
