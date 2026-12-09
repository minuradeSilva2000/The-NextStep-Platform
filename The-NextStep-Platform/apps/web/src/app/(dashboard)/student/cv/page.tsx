'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Plus, Star, PencilLine, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { useCreateCv, useCvs, useDeleteCv, useSetPrimaryCv } from '@/hooks/useCV';
import {
  CV_TEMPLATE_OPTIONS,
  createEmptyCvData,
  getTemplateLabel,
} from '@/components/cv/cv.helpers';
import type { CvTemplate } from '@/types/cv.types';

function TemplateMiniPreview({ template }: { template: CvTemplate }) {
  const lineColor =
    template === 'classic'
      ? 'bg-gray-300'
      : template === 'modern'
        ? 'bg-blue-300'
        : template === 'minimal'
          ? 'bg-slate-300'
          : template === 'executive'
            ? 'bg-emerald-300'
            : 'bg-amber-300';

  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3 space-y-2">
      <div className={`h-2 w-1/2 rounded ${lineColor}`} />
      <div className={`h-1.5 w-3/4 rounded ${lineColor}`} />
      <div className={`h-1.5 w-full rounded ${lineColor}`} />
      <div className={`h-1.5 w-5/6 rounded ${lineColor}`} />
    </div>
  );
}

export default function StudentCvDashboardPage() {
  const router = useRouter();
  const { data, isLoading } = useCvs();
  const createCvMutation = useCreateCv();
  const setPrimaryMutation = useSetPrimaryCv();
  const deleteCvMutation = useDeleteCv();

  const [title, setTitle] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<CvTemplate>('modern');

  const handleCreateCv = () => {
    createCvMutation.mutate(
      {
        title: title.trim() || `My ${getTemplateLabel(selectedTemplate)} CV`,
        template: selectedTemplate,
        data: createEmptyCvData(),
      },
      {
        onSuccess: (createdCv) => {
          setTitle('');
          router.push(`/student/cv/${createdCv.id}/edit`);
        },
      }
    );
  };

  const handleDeleteCv = (cvId: string) => {
    if (!window.confirm('Delete this CV? This action cannot be undone.')) {
      return;
    }
    deleteCvMutation.mutate(cvId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">CV Builder</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Create, manage, and choose the right CV template for each application.
        </p>
      </div>

      <Card>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="CV title"
              placeholder="e.g., Software Engineer CV"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <div className="flex items-end">
              <Button
                onClick={handleCreateCv}
                isLoading={createCvMutation.isPending}
                icon={<Plus className="w-4 h-4" />}
                fullWidth
              >
                Create CV
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Choose template</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3">
              {CV_TEMPLATE_OPTIONS.map((item) => {
                const active = selectedTemplate === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setSelectedTemplate(item.value)}
                    className={`rounded-lg border p-3 text-left transition-all ${
                      active
                        ? 'border-blue-500 ring-2 ring-blue-200 dark:ring-blue-900'
                        : 'border-gray-200 hover:border-gray-300 dark:border-gray-700 dark:hover:border-gray-600'
                    }`}
                  >
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{item.label}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{item.description}</p>
                    <div className="mt-2">
                      <TemplateMiniPreview template={item.value} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : data && data.data.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data.data.map((cv) => (
            <Card key={cv.id} className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{cv.title}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Updated {new Date(cv.updated_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="info">{getTemplateLabel(cv.template)}</Badge>
                  {cv.is_primary && <Badge variant="success">Primary</Badge>}
                </div>
              </div>

              <TemplateMiniPreview template={cv.template} />

              <div className="text-sm text-gray-600 dark:text-gray-300">
                {cv.data.personal_info?.full_name || 'No personal details added yet'}
              </div>

              <div className="flex flex-wrap gap-2">
                <Link href={`/student/cv/${cv.id}/edit`} className="flex-1 min-w-[120px]">
                  <Button variant="primary" fullWidth icon={<PencilLine className="w-4 h-4" />}>
                    Edit
                  </Button>
                </Link>

                {!cv.is_primary && (
                  <Button
                    variant="outline"
                    onClick={() => setPrimaryMutation.mutate(cv.id)}
                    isLoading={setPrimaryMutation.isPending}
                    icon={<Star className="w-4 h-4" />}
                  >
                    Set Primary
                  </Button>
                )}

                <Button
                  variant="danger"
                  onClick={() => handleDeleteCv(cv.id)}
                  isLoading={deleteCvMutation.isPending}
                  icon={<Trash2 className="w-4 h-4" />}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <div className="py-12 text-center space-y-3">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">No CVs yet</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Start by creating your first CV using one of the templates above.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
