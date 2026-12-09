import type { CvData, CvTemplate } from '@/types/cv.types';

export const CV_TEMPLATE_OPTIONS: Array<{
  value: CvTemplate;
  label: string;
  accent: string;
  description: string;
}> = [
  {
    value: 'classic',
    label: 'Classic',
    accent: 'border-l-4 border-gray-700',
    description: 'Traditional single-column format',
  },
  {
    value: 'modern',
    label: 'Modern',
    accent: 'border-l-4 border-blue-600',
    description: 'Balanced layout with clean hierarchy',
  },
  {
    value: 'minimal',
    label: 'Minimal',
    accent: 'border-l-4 border-slate-500',
    description: 'Simple typography-focused design',
  },
  {
    value: 'executive',
    label: 'Executive',
    accent: 'border-l-4 border-emerald-700',
    description: 'Professional style for senior roles',
  },
  {
    value: 'creative',
    label: 'Creative',
    accent: 'border-l-4 border-amber-600',
    description: 'Visual-forward style with highlights',
  },
];

export const createEmptyCvData = (): CvData => ({
  personal_info: {
    full_name: '',
    headline: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    linkedin: '',
    github: '',
  },
  summary: '',
  education: [],
  experience: [],
  skills: [],
  projects: [],
  certifications: [],
});

export const normalizeCvData = (value?: Partial<CvData> | null): CvData => {
  const fallback = createEmptyCvData();
  if (!value) {
    return fallback;
  }

  return {
    personal_info: {
      ...fallback.personal_info,
      ...(value.personal_info || {}),
    },
    summary: value.summary || '',
    education: Array.isArray(value.education) ? value.education : [],
    experience: Array.isArray(value.experience) ? value.experience : [],
    skills: Array.isArray(value.skills) ? value.skills : [],
    projects: Array.isArray(value.projects) ? value.projects : [],
    certifications: Array.isArray(value.certifications) ? value.certifications : [],
  };
};

export const getTemplateLabel = (template: CvTemplate) => {
  return CV_TEMPLATE_OPTIONS.find((item) => item.value === template)?.label || template;
};

export const getTemplatePreviewClasses = (template: CvTemplate) => {
  switch (template) {
    case 'classic':
      return {
        wrapper: 'bg-[var(--surface)] border border-[var(--border)]',
        heading: 'text-[var(--foreground)] font-serif',
        subheading: 'text-[var(--muted-foreground)]',
        sectionTitle: 'text-[var(--foreground)] border-b border-[var(--border)]',
      };
    case 'modern':
      return {
        wrapper: 'bg-[var(--surface)] border border-cyan-200/60 dark:border-cyan-900/40',
        heading: 'text-[var(--foreground)] font-sans',
        subheading: 'text-cyan-700 dark:text-cyan-300',
        sectionTitle:
          'text-cyan-700 dark:text-cyan-300 border-b border-cyan-200/60 dark:border-cyan-900/40',
      };
    case 'minimal':
      return {
        wrapper: 'bg-[var(--surface)] border border-[var(--border)]',
        heading: 'text-[var(--foreground)] font-light tracking-wide',
        subheading: 'text-[var(--muted-foreground)]',
        sectionTitle: 'text-[var(--foreground)] border-b border-[var(--border)]',
      };
    case 'executive':
      return {
        wrapper: 'bg-[var(--surface)] border border-emerald-200/60 dark:border-emerald-900/40',
        heading: 'text-emerald-900 dark:text-emerald-200 font-semibold',
        subheading: 'text-emerald-700 dark:text-emerald-300',
        sectionTitle:
          'text-emerald-700 dark:text-emerald-300 border-b border-emerald-200/60 dark:border-emerald-900/40',
      };
    case 'creative':
      return {
        wrapper:
          'bg-gradient-to-br from-amber-50 to-rose-50 border border-amber-200 dark:from-amber-950/20 dark:to-rose-950/15 dark:border-amber-900/40',
        heading: 'text-amber-900 dark:text-amber-100 font-bold',
        subheading: 'text-orange-700 dark:text-orange-300',
        sectionTitle:
          'text-orange-700 dark:text-orange-300 border-b border-amber-200 dark:border-amber-900/40',
      };
    default:
      return {
        wrapper: 'bg-[var(--surface)] border border-[var(--border)]',
        heading: 'text-[var(--foreground)]',
        subheading: 'text-[var(--muted-foreground)]',
        sectionTitle: 'text-[var(--foreground)] border-b border-[var(--border)]',
      };
  }
};
