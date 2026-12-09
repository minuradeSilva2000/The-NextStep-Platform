'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { useAdminNoticeById, usePublishNotice, useUpdateNotice } from '@/hooks/useNotices';
import type { NoticePriority, NoticeRole, UpdateNoticeInput } from '@/types/notice.types';

const roleOptions: NoticeRole[] = ['student', 'company', 'consultant', 'admin'];

export default function EditNoticePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const noticeId = useMemo(() => params?.id ?? '', [params]);

  const { data: notice, isLoading } = useAdminNoticeById(noticeId);
  const updateNoticeMutation = useUpdateNotice();
  const publishNoticeMutation = usePublishNotice();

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

  useEffect(() => {
    if (!notice) return;
    setTitle(notice.title);
    setContent(notice.content);
    setPriority(notice.priority);
    setExpiresAt(notice.expires_at ? new Date(notice.expires_at).toISOString().slice(0, 16) : '');
    setScheduledAt(
      notice.scheduled_at ? new Date(notice.scheduled_at).toISOString().slice(0, 16) : ''
    );
    setAttachmentUrl(notice.attachment_url || '');

    const selectedRoles = notice.target_roles ?? [];
    const allSelected = selectedRoles.length === 0;
    setTargetRoles({
      student: allSelected ? true : selectedRoles.includes('student'),
      company: allSelected ? true : selectedRoles.includes('company'),
      consultant: allSelected ? true : selectedRoles.includes('consultant'),
      admin: allSelected ? true : selectedRoles.includes('admin'),
    });
  }, [notice]);

  const buildPayload = (): UpdateNoticeInput => {
    const selectedRoles = roleOptions.filter((role) => targetRoles[role]);
    return {
      title,
      content,
      priority,
      target_roles: selectedRoles.length === roleOptions.length ? [] : selectedRoles,
      expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
      attachment_url: attachmentUrl.trim() || '',
    };
  };

  const handleSave = async () => {
    if (!noticeId) return;
    await updateNoticeMutation.mutateAsync({ id: noticeId, payload: buildPayload() });
  };

  const handleSaveAsDraft = async () => {
    if (!noticeId) return;
    await updateNoticeMutation.mutateAsync({
      id: noticeId,
      payload: { ...buildPayload(), status: 'draft' },
    });
  };

  const handlePublishNow = async () => {
    if (!noticeId) return;
    await publishNoticeMutation.mutateAsync({ id: noticeId, payload: { scheduled_at: null } });
    router.push('/admin/notices');
  };

  const handleSchedule = async () => {
    if (!noticeId || !scheduledAt) return;
    await publishNoticeMutation.mutateAsync({
      id: noticeId,
      payload: { scheduled_at: new Date(scheduledAt).toISOString() },
    });
    router.push('/admin/notices');
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-14">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!notice) {
    return (
      <Card>
        <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
          Notice not found.
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit Notice</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Update content, targeting, and publishing settings.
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
          onClick={handleSaveAsDraft}
          isLoading={updateNoticeMutation.isPending}
          disabled={!title.trim() || !content.trim()}
        >
          Save as Draft
        </Button>
        <Button
          variant="primary"
          onClick={handleSave}
          isLoading={updateNoticeMutation.isPending}
          disabled={!title.trim() || !content.trim()}
        >
          Save Changes
        </Button>
        <Button
          variant="success"
          onClick={handlePublishNow}
          isLoading={publishNoticeMutation.isPending}
          disabled={!title.trim() || !content.trim()}
        >
          Publish Now
        </Button>
        <Button
          variant="warning"
          onClick={handleSchedule}
          isLoading={publishNoticeMutation.isPending}
          disabled={!scheduledAt}
        >
          Schedule Publish
        </Button>
      </div>
    </div>
  );
}
