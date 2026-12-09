'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, FileDown, Plus, Save, ChevronLeft, Trash2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { useCv, useExportCv, useUpdateCv } from '@/hooks/useCV';
import type {
  CvCertification,
  CvData,
  CvEducation,
  CvExperience,
  CvProject,
  CvSkill,
  CvTemplate,
} from '@/types/cv.types';
import {
  CV_TEMPLATE_OPTIONS,
  createEmptyCvData,
  getTemplateLabel,
  normalizeCvData,
} from '@/components/cv/cv.helpers';
import { CVPreviewPanel } from '@/components/cv/CVPreviewPanel';

type SectionKey = 'education' | 'experience' | 'skills' | 'projects' | 'certifications';

const skillLevelOptions = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'expert', label: 'Expert' },
];

const moveItem = <T,>(list: T[], fromIndex: number, direction: -1 | 1) => {
  const toIndex = fromIndex + direction;
  if (toIndex < 0 || toIndex >= list.length) {
    return list;
  }

  const next = [...list];
  const [item] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, item);
  return next;
};

export default function EditCvPage() {
  const params = useParams<{ id: string }>();
  const cvId = useMemo(() => {
    const raw = params?.id;
    return Array.isArray(raw) ? raw[0] : raw;
  }, [params]);

  const { data: cv, isLoading } = useCv(cvId || '');
  const updateCvMutation = useUpdateCv();
  const exportCvMutation = useExportCv();

  const [title, setTitle] = useState('');
  const [template, setTemplate] = useState<CvTemplate>('modern');
  const [cvData, setCvData] = useState<CvData>(createEmptyCvData());
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (!cv) {
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTitle(cv.title || 'My CV');
    setTemplate(cv.template || 'modern');
    setCvData(normalizeCvData(cv.data));
    setIsDirty(false);
  }, [cv]);

  const updatePersonal = (field: keyof CvData['personal_info'], value: string) => {
    setCvData((prev) => ({
      ...prev,
      personal_info: {
        ...prev.personal_info,
        [field]: value,
      },
    }));
    setIsDirty(true);
  };

  const updateSectionItem = (section: SectionKey, index: number, patch: Record<string, unknown>) => {
    setCvData((prev) => {
      const current = [...(prev[section] as Record<string, unknown>[])];
      current[index] = {
        ...(current[index] || {}),
        ...patch,
      };

      return {
        ...prev,
        [section]: current,
      } as CvData;
    });
    setIsDirty(true);
  };

  const addSectionItem = (section: SectionKey, item: Record<string, unknown>) => {
    setCvData((prev) => ({
      ...prev,
      [section]: [...(prev[section] as Record<string, unknown>[]), item],
    } as CvData));
    setIsDirty(true);
  };

  const removeSectionItem = (section: SectionKey, index: number) => {
    setCvData((prev) => ({
      ...prev,
      [section]: (prev[section] as Record<string, unknown>[]).filter((_, i) => i !== index),
    } as CvData));
    setIsDirty(true);
  };

  const reorderSectionItem = (section: SectionKey, index: number, direction: -1 | 1) => {
    setCvData((prev) => ({
      ...prev,
      [section]: moveItem(prev[section], index, direction),
    } as CvData));
    setIsDirty(true);
  };

  const addEducation = () => {
    const item: CvEducation = {
      institution: '',
      degree: '',
      field_of_study: '',
      start_date: '',
      end_date: '',
      gpa: undefined,
      description: '',
    };
    addSectionItem('education', item as Record<string, unknown>);
  };

  const addExperience = () => {
    const item: CvExperience = {
      company: '',
      position: '',
      start_date: '',
      end_date: '',
      is_current: false,
      description: '',
    };
    addSectionItem('experience', item as Record<string, unknown>);
  };

  const addSkill = () => {
    const item: CvSkill = {
      name: '',
      level: 'intermediate',
      category: '',
    };
    addSectionItem('skills', item as Record<string, unknown>);
  };

  const addProject = () => {
    const item: CvProject = {
      title: '',
      description: '',
      technologies: [],
      url: '',
      start_date: '',
      end_date: '',
    };
    addSectionItem('projects', item as Record<string, unknown>);
  };

  const addCertification = () => {
    const item: CvCertification = {
      name: '',
      issuer: '',
      issue_date: '',
      expiry_date: '',
      credential_id: '',
      url: '',
    };
    addSectionItem('certifications', item as Record<string, unknown>);
  };

  const handleSave = () => {
    if (!cvId) {
      return;
    }

    updateCvMutation.mutate(
      {
        id: cvId,
        input: {
          title: title.trim() || 'My CV',
          template,
          data: cvData,
        },
      },
      {
        onSuccess: () => {
          setIsDirty(false);
        },
      }
    );
  };

  const handleExport = () => {
    if (!cvId) {
      return;
    }

    exportCvMutation.mutate(cvId, {
      onSuccess: (result) => {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
        const apiOrigin = apiUrl.replace(/\/api\/?$/, '');
        const fileUrl = result.url.startsWith('http') ? result.url : `${apiOrigin}${result.url}`;

        window.open(fileUrl, '_blank', 'noopener,noreferrer');
        toast.success('CV exported successfully');
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!cv) {
    return (
      <Card>
        <div className="py-12 text-center space-y-3">
          <p className="text-lg font-semibold text-gray-900 dark:text-white">CV not found</p>
          <Link href="/student/cv">
            <Button variant="outline">Back to CV list</Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="space-y-1">
          <Link href="/student/cv" className="inline-flex items-center text-sm text-blue-600 hover:underline">
            <ChevronLeft className="w-4 h-4" />
            Back to CV list
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Edit CV</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Template: {getTemplateLabel(template)} {isDirty ? '(Unsaved changes)' : '(Saved)'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            icon={<FileDown className="w-4 h-4" />}
            onClick={handleExport}
            isLoading={exportCvMutation.isPending}
          >
            Export PDF
          </Button>
          <Button
            icon={<Save className="w-4 h-4" />}
            onClick={handleSave}
            isLoading={updateCvMutation.isPending}
            disabled={!isDirty && !updateCvMutation.isPending}
          >
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        <div className="space-y-6">
          <Card>
            <div className="space-y-4">
              <Input
                label="CV Title"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setIsDirty(true);
                }}
                placeholder="My Professional CV"
              />

              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Template switcher</p>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                  {CV_TEMPLATE_OPTIONS.map((item) => {
                    const active = template === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => {
                          setTemplate(item.value);
                          setIsDirty(true);
                        }}
                        className={`rounded-lg border px-3 py-2 text-sm text-left transition-all ${
                          active
                            ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-200'
                            : 'border-gray-200 text-gray-700 hover:border-gray-300 dark:border-gray-700 dark:text-gray-300'
                        }`}
                      >
                        <p className="font-semibold">{item.label}</p>
                        <p className="text-xs opacity-80">{item.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Personal Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Input
                  label="Full Name"
                  value={cvData.personal_info.full_name || ''}
                  onChange={(event) => updatePersonal('full_name', event.target.value)}
                />
                <Input
                  label="Headline"
                  value={cvData.personal_info.headline || ''}
                  onChange={(event) => updatePersonal('headline', event.target.value)}
                />
                <Input
                  label="Email"
                  type="email"
                  value={cvData.personal_info.email || ''}
                  onChange={(event) => updatePersonal('email', event.target.value)}
                />
                <Input
                  label="Phone"
                  value={cvData.personal_info.phone || ''}
                  onChange={(event) => updatePersonal('phone', event.target.value)}
                />
                <Input
                  label="Location"
                  value={cvData.personal_info.location || ''}
                  onChange={(event) => updatePersonal('location', event.target.value)}
                />
                <Input
                  label="Website"
                  value={cvData.personal_info.website || ''}
                  onChange={(event) => updatePersonal('website', event.target.value)}
                />
                <Input
                  label="LinkedIn"
                  value={cvData.personal_info.linkedin || ''}
                  onChange={(event) => updatePersonal('linkedin', event.target.value)}
                />
                <Input
                  label="GitHub"
                  value={cvData.personal_info.github || ''}
                  onChange={(event) => updatePersonal('github', event.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Professional Summary
                </label>
                <textarea
                  value={cvData.summary || ''}
                  onChange={(event) => {
                    setCvData((prev) => ({ ...prev, summary: event.target.value }));
                    setIsDirty(true);
                  }}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white dark:bg-gray-700"
                  placeholder="Write a concise professional summary"
                />
              </div>
            </div>
          </Card>

          <Card>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Education</h2>
                <Button size="sm" onClick={addEducation} icon={<Plus className="w-4 h-4" />}>
                  Add Education
                </Button>
              </div>

              {cvData.education.map((item, index) => (
                <div
                  key={`education-${index}`}
                  className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Education Entry {index + 1}
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => reorderSectionItem('education', index, -1)}
                        disabled={index === 0}
                        icon={<ArrowUp className="w-4 h-4" />}
                      >
                        Up
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => reorderSectionItem('education', index, 1)}
                        disabled={index === cvData.education.length - 1}
                        icon={<ArrowDown className="w-4 h-4" />}
                      >
                        Down
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        onClick={() => removeSectionItem('education', index)}
                        icon={<Trash2 className="w-4 h-4" />}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      label="Institution"
                      value={item.institution || ''}
                      onChange={(event) =>
                        updateSectionItem('education', index, { institution: event.target.value })
                      }
                    />
                    <Input
                      label="Degree"
                      value={item.degree || ''}
                      onChange={(event) =>
                        updateSectionItem('education', index, { degree: event.target.value })
                      }
                    />
                    <Input
                      label="Field of Study"
                      value={item.field_of_study || ''}
                      onChange={(event) =>
                        updateSectionItem('education', index, { field_of_study: event.target.value })
                      }
                    />
                    <Input
                      label="GPA"
                      type="number"
                      step="0.01"
                      min="0"
                      max="4"
                      value={item.gpa ?? ''}
                      onChange={(event) =>
                        updateSectionItem('education', index, {
                          gpa: event.target.value ? parseFloat(event.target.value) : undefined,
                        })
                      }
                    />
                    <Input
                      label="Start Date"
                      type="date"
                      value={item.start_date || ''}
                      onChange={(event) =>
                        updateSectionItem('education', index, { start_date: event.target.value })
                      }
                    />
                    <Input
                      label="End Date"
                      type="date"
                      value={item.end_date || ''}
                      onChange={(event) =>
                        updateSectionItem('education', index, { end_date: event.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Description
                    </label>
                    <textarea
                      value={item.description || ''}
                      onChange={(event) =>
                        updateSectionItem('education', index, { description: event.target.value })
                      }
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white dark:bg-gray-700"
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Work Experience</h2>
                <Button size="sm" onClick={addExperience} icon={<Plus className="w-4 h-4" />}>
                  Add Experience
                </Button>
              </div>

              {cvData.experience.map((item, index) => (
                <div
                  key={`experience-${index}`}
                  className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Experience Entry {index + 1}
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => reorderSectionItem('experience', index, -1)}
                        disabled={index === 0}
                        icon={<ArrowUp className="w-4 h-4" />}
                      >
                        Up
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => reorderSectionItem('experience', index, 1)}
                        disabled={index === cvData.experience.length - 1}
                        icon={<ArrowDown className="w-4 h-4" />}
                      >
                        Down
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        onClick={() => removeSectionItem('experience', index)}
                        icon={<Trash2 className="w-4 h-4" />}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      label="Company"
                      value={item.company || ''}
                      onChange={(event) =>
                        updateSectionItem('experience', index, { company: event.target.value })
                      }
                    />
                    <Input
                      label="Position"
                      value={item.position || ''}
                      onChange={(event) =>
                        updateSectionItem('experience', index, { position: event.target.value })
                      }
                    />
                    <Input
                      label="Start Date"
                      type="date"
                      value={item.start_date || ''}
                      onChange={(event) =>
                        updateSectionItem('experience', index, { start_date: event.target.value })
                      }
                    />
                    <Input
                      label="End Date"
                      type="date"
                      value={item.end_date || ''}
                      onChange={(event) =>
                        updateSectionItem('experience', index, { end_date: event.target.value })
                      }
                      disabled={item.is_current}
                    />
                  </div>

                  <label className="inline-flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <input
                      type="checkbox"
                      checked={!!item.is_current}
                      onChange={(event) =>
                        updateSectionItem('experience', index, { is_current: event.target.checked })
                      }
                    />
                    I currently work here
                  </label>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Description
                    </label>
                    <textarea
                      value={item.description || ''}
                      onChange={(event) =>
                        updateSectionItem('experience', index, { description: event.target.value })
                      }
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white dark:bg-gray-700"
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Skills</h2>
                <Button size="sm" onClick={addSkill} icon={<Plus className="w-4 h-4" />}>
                  Add Skill
                </Button>
              </div>

              {cvData.skills.map((item, index) => (
                <div
                  key={`skill-${index}`}
                  className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-3"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Input
                      label="Skill"
                      value={item.name || ''}
                      onChange={(event) =>
                        updateSectionItem('skills', index, { name: event.target.value })
                      }
                    />
                    <Select
                      label="Proficiency"
                      value={item.level || 'intermediate'}
                      onChange={(event) =>
                        updateSectionItem('skills', index, {
                          level: event.target.value,
                        })
                      }
                      options={skillLevelOptions}
                    />
                    <Input
                      label="Category"
                      value={item.category || ''}
                      onChange={(event) =>
                        updateSectionItem('skills', index, { category: event.target.value })
                      }
                    />
                  </div>

                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => removeSectionItem('skills', index)}
                    icon={<Trash2 className="w-4 h-4" />}
                  >
                    Remove Skill
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Projects</h2>
                <Button size="sm" onClick={addProject} icon={<Plus className="w-4 h-4" />}>
                  Add Project
                </Button>
              </div>

              {cvData.projects.map((item, index) => (
                <div
                  key={`project-${index}`}
                  className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Project Entry {index + 1}
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => reorderSectionItem('projects', index, -1)}
                        disabled={index === 0}
                        icon={<ArrowUp className="w-4 h-4" />}
                      >
                        Up
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => reorderSectionItem('projects', index, 1)}
                        disabled={index === cvData.projects.length - 1}
                        icon={<ArrowDown className="w-4 h-4" />}
                      >
                        Down
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        onClick={() => removeSectionItem('projects', index)}
                        icon={<Trash2 className="w-4 h-4" />}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      label="Title"
                      value={item.title || ''}
                      onChange={(event) =>
                        updateSectionItem('projects', index, { title: event.target.value })
                      }
                    />
                    <Input
                      label="Project URL"
                      value={item.url || ''}
                      onChange={(event) =>
                        updateSectionItem('projects', index, { url: event.target.value })
                      }
                    />
                    <Input
                      label="Start Date"
                      type="date"
                      value={item.start_date || ''}
                      onChange={(event) =>
                        updateSectionItem('projects', index, { start_date: event.target.value })
                      }
                    />
                    <Input
                      label="End Date"
                      type="date"
                      value={item.end_date || ''}
                      onChange={(event) =>
                        updateSectionItem('projects', index, { end_date: event.target.value })
                      }
                    />
                  </div>

                  <Input
                    label="Technologies (comma separated)"
                    value={Array.isArray(item.technologies) ? item.technologies.join(', ') : ''}
                    onChange={(event) =>
                      updateSectionItem('projects', index, {
                        technologies: event.target.value
                          .split(',')
                          .map((entry) => entry.trim())
                          .filter((entry) => entry.length > 0),
                      })
                    }
                  />

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Description
                    </label>
                    <textarea
                      value={item.description || ''}
                      onChange={(event) =>
                        updateSectionItem('projects', index, { description: event.target.value })
                      }
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white dark:bg-gray-700"
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Certifications</h2>
                <Button size="sm" onClick={addCertification} icon={<Plus className="w-4 h-4" />}>
                  Add Certification
                </Button>
              </div>

              {cvData.certifications.map((item, index) => (
                <div
                  key={`certification-${index}`}
                  className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Certification Entry {index + 1}
                    </p>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => removeSectionItem('certifications', index)}
                      icon={<Trash2 className="w-4 h-4" />}
                    >
                      Remove
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      label="Name"
                      value={item.name || ''}
                      onChange={(event) =>
                        updateSectionItem('certifications', index, { name: event.target.value })
                      }
                    />
                    <Input
                      label="Issuer"
                      value={item.issuer || ''}
                      onChange={(event) =>
                        updateSectionItem('certifications', index, { issuer: event.target.value })
                      }
                    />
                    <Input
                      label="Issue Date"
                      type="date"
                      value={item.issue_date || ''}
                      onChange={(event) =>
                        updateSectionItem('certifications', index, { issue_date: event.target.value })
                      }
                    />
                    <Input
                      label="Expiry Date"
                      type="date"
                      value={item.expiry_date || ''}
                      onChange={(event) =>
                        updateSectionItem('certifications', index, { expiry_date: event.target.value })
                      }
                    />
                    <Input
                      label="Credential ID"
                      value={item.credential_id || ''}
                      onChange={(event) =>
                        updateSectionItem('certifications', index, {
                          credential_id: event.target.value,
                        })
                      }
                    />
                    <Input
                      label="Verification URL"
                      value={item.url || ''}
                      onChange={(event) =>
                        updateSectionItem('certifications', index, { url: event.target.value })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="xl:sticky xl:top-24">
          <CVPreviewPanel title={title || cv.title} template={template} data={cvData} />
        </div>
      </div>
    </div>
  );
}
