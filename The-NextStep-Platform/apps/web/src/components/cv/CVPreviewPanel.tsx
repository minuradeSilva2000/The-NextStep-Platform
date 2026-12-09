import { Card } from '@/components/ui/Card';
import type { CvData, CvTemplate } from '@/types/cv.types';
import { getTemplatePreviewClasses } from './cv.helpers';

interface CVPreviewPanelProps {
  title: string;
  template: CvTemplate;
  data: CvData;
}

const formatRange = (start?: string, end?: string, isCurrent?: boolean) => {
  const from = start || 'Start';
  const to = isCurrent ? 'Present' : end || 'End';
  return `${from} - ${to}`;
};

const hasText = (value?: string | null) => typeof value === 'string' && value.trim().length > 0;

export function CVPreviewPanel({ title, template, data }: CVPreviewPanelProps) {
  const styles = getTemplatePreviewClasses(template);
  const personal = data.personal_info || {};

  return (
    <Card className={`${styles.wrapper} overflow-hidden`} padding="none">
      <div className="p-6 space-y-6">
        <header className="space-y-2">
          <h2 className={`text-2xl ${styles.heading}`}>
            {personal.full_name || title || 'Your Name'}
          </h2>
          {hasText(personal.headline) && (
            <p className={`text-sm ${styles.subheading}`}>{personal.headline}</p>
          )}
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {[personal.email, personal.phone, personal.location]
              .filter((item) => hasText(item))
              .join(' | ') || 'Email | Phone | Location'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Template: {template}</p>
        </header>

        {hasText(data.summary) && (
          <section className="space-y-2">
            <h3
              className={`text-xs font-semibold uppercase tracking-wide pb-1 ${styles.sectionTitle}`}
            >
              Summary
            </h3>
            <p className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
              {data.summary}
            </p>
          </section>
        )}

        {data.education.length > 0 && (
          <section className="space-y-2">
            <h3
              className={`text-xs font-semibold uppercase tracking-wide pb-1 ${styles.sectionTitle}`}
            >
              Education
            </h3>
            <div className="space-y-3">
              {data.education
                .filter((item) => hasText(item.institution))
                .map((item, index) => (
                  <div key={`${item.institution}-${index}`} className="text-sm">
                    <p className="font-medium text-slate-900 dark:text-white">{item.institution}</p>
                    <p className="text-slate-700 dark:text-slate-200">
                      {[item.degree, item.field_of_study]
                        .filter((part) => hasText(part))
                        .join(' - ') || 'Degree'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatRange(item.start_date, item.end_date)}
                    </p>
                  </div>
                ))}
            </div>
          </section>
        )}

        {data.experience.length > 0 && (
          <section className="space-y-2">
            <h3
              className={`text-xs font-semibold uppercase tracking-wide pb-1 ${styles.sectionTitle}`}
            >
              Experience
            </h3>
            <div className="space-y-3">
              {data.experience
                .filter((item) => hasText(item.company) || hasText(item.position))
                .map((item, index) => (
                  <div key={`${item.company}-${item.position}-${index}`} className="text-sm">
                    <p className="font-medium text-slate-900 dark:text-white">
                      {item.position || 'Role'}
                      {item.company ? ` - ${item.company}` : ''}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatRange(item.start_date, item.end_date, item.is_current)}
                    </p>
                    {hasText(item.description) && (
                      <p className="whitespace-pre-wrap text-slate-700 dark:text-slate-200">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
            </div>
          </section>
        )}

        {data.skills.length > 0 && (
          <section className="space-y-2">
            <h3
              className={`text-xs font-semibold uppercase tracking-wide pb-1 ${styles.sectionTitle}`}
            >
              Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {data.skills
                .filter((skill) => hasText(skill.name))
                .map((skill, index) => (
                  <span
                    key={`${skill.name}-${index}`}
                    className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                  >
                    {skill.name}
                    {skill.level ? ` (${skill.level})` : ''}
                  </span>
                ))}
            </div>
          </section>
        )}

        {data.projects.length > 0 && (
          <section className="space-y-2">
            <h3
              className={`text-xs font-semibold uppercase tracking-wide pb-1 ${styles.sectionTitle}`}
            >
              Projects
            </h3>
            <div className="space-y-3">
              {data.projects
                .filter((project) => hasText(project.title))
                .map((project, index) => (
                  <div key={`${project.title}-${index}`} className="text-sm">
                    <p className="font-medium text-slate-900 dark:text-white">{project.title}</p>
                    {hasText(project.description) && (
                      <p className="whitespace-pre-wrap text-slate-700 dark:text-slate-200">
                        {project.description}
                      </p>
                    )}
                    {Array.isArray(project.technologies) && project.technologies.length > 0 && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {project.technologies.join(', ')}
                      </p>
                    )}
                  </div>
                ))}
            </div>
          </section>
        )}

        {data.certifications.length > 0 && (
          <section className="space-y-2">
            <h3
              className={`text-xs font-semibold uppercase tracking-wide pb-1 ${styles.sectionTitle}`}
            >
              Certifications
            </h3>
            <div className="space-y-3">
              {data.certifications
                .filter((cert) => hasText(cert.name))
                .map((cert, index) => (
                  <div key={`${cert.name}-${index}`} className="text-sm">
                    <p className="font-medium text-slate-900 dark:text-white">{cert.name}</p>
                    <p className="text-slate-500 dark:text-slate-400">
                      {[cert.issuer, cert.issue_date].filter((item) => hasText(item)).join(' | ')}
                    </p>
                  </div>
                ))}
            </div>
          </section>
        )}
      </div>
    </Card>
  );
}
