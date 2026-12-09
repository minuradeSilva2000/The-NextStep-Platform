'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useCreateNotice } from '@/hooks/useNotices';
import type { CreateNoticeInput, NoticePriority, NoticeRole } from '@/types/notice.types';

const roleOptions: NoticeRole[] = ['student', 'company', 'consultant', 'admin'];

export default function CreateNoticePage() {
  const router = useRouter();
  const createNoticeMutation = useCreateNotice();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState<NoticePriority>('normal');
  const [expiresAt, setExpiresAt] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [targetRoles, setTargetRoles] = useState<Record<NoticeRole, boolean>>({
    student: true,
    company: true,
    consultant: true,
    admin: true,
  });

  const getSelectedRoles = (): NoticeRole[] => {
    return roleOptions.filter((role) => targetRoles[role]);
  };

  const buildPayload = (mode: 'draft' | 'publish' | 'schedule'): CreateNoticeInput => {
    const selectedRoles = getSelectedRoles();
    return {
      title,
      content,
      priority,
      status: mode === 'publish' ? 'published' : mode === 'schedule' ? 'scheduled' : 'draft',
      target_roles: selectedRoles.length === roleOptions.length ? undefined : selectedRoles,
      scheduled_at: mode === 'schedule' && scheduledAt ? new Date(scheduledAt).toISOString() : null,
      expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
      attachment_url: attachmentUrl.trim() || undefined,
    };
  };

  const handleSubmit = async (mode: 'draft' | 'publish' | 'schedule') => {
    if (mode === 'schedule' && !scheduledAt) {
      return;
    }

    await createNoticeMutation.mutateAsync(buildPayload(mode));
    router.push('/admin/notices');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create Notice</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Draft, publish now, or schedule notices for specific target roles.
          </p>
        </div>

        <Link href="/admin/notices">
          <Button variant="outline">Back to Notices</Button>
        </Link>
      </div>

      <Card>
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter notice title"
            required
          />

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Priority
            </label>
            <select
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              value={priority}
              onChange={(e) => setPriority(e.target.value as NoticePriority)}
            >
              <option value="normal">Normal</option>
              <option value="important">Important</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Content
            </label>
            <textarea
              className="min-h-[220px] w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="Write notice content (supports HTML for rich content rendering)"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          <Input
            label="Schedule At (optional)"
            type="datetime-local"
            value={scheduledAt}
            onChange={(e) => setScheduledAt(e.target.value)}
            helperText="Required only when using the Schedule button"
          />

          <Input
            label="Expires At (optional)"
            type="datetime-local"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
          />

          <div className="md:col-span-2">
            <Input
              label="Attachment URL (optional)"
              value={attachmentUrl}
              onChange={(e) => setAttachmentUrl(e.target.value)}
              placeholder="https://example.com/file.pdf"
            />
          </div>

          <div className="md:col-span-2 space-y-2">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Target Roles</p>
            <div className="grid gap-2 md:grid-cols-4">
              {roleOptions.map((role) => (
                <label
                  key={role}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-gray-700"
                >
                  <input
                    type="checkbox"
                    checked={targetRoles[role]}
                    onChange={(e) =>
                      setTargetRoles((prev) => ({ ...prev, [role]: e.target.checked }))
                    }
                  />
                  <span className="capitalize text-gray-700 dark:text-gray-300">{role}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          onClick={() => handleSubmit('draft')}
          isLoading={createNoticeMutation.isPending}
          disabled={!title.trim() || !content.trim()}
        >
          Save Draft
        </Button>
        <Button
          variant="success"
          onClick={() => handleSubmit('publish')}
          isLoading={createNoticeMutation.isPending}
          disabled={!title.trim() || !content.trim()}
        >
          Publish Now
        </Button>
        <Button
          variant="warning"
          onClick={() => handleSubmit('schedule')}
          isLoading={createNoticeMutation.isPending}
          disabled={!title.trim() || !content.trim() || !scheduledAt}
        >
          Schedule Publish
        </Button>
      </div>
    </div>
  );
}
