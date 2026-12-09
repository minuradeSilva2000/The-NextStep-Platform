'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { listFreelanceProjects } from '@/services/freelance.service';
import { Button } from '@/components/ui/Button';

export default function FreelanceListingPage() {
  const [search, setSearch] = useState('');
  const [skill, setSkill] = useState('');
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');

  const filters = useMemo(
    () => ({
      search: search || undefined,
      skill: skill || undefined,
      minBudget: minBudget ? Number(minBudget) : undefined,
      maxBudget: maxBudget ? Number(maxBudget) : undefined,
    }),
    [search, skill, minBudget, maxBudget]
  );

  const {
    data: projects = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['freelance-projects', filters],
    queryFn: () => listFreelanceProjects(filters),
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Back Button */}
        <div>
          <Link href="/">
            <Button variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
              Back to Home
            </Button>
          </Link>
        </div>

        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Freelance Projects</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Browse open projects and place your bids.
          </p>
        </div>

        <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <div className="grid gap-3 md:grid-cols-4">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title/description"
              className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
            />
            <input
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              placeholder="Skill"
              className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
            />
            <input
              value={minBudget}
              onChange={(e) => setMinBudget(e.target.value)}
              placeholder="Min Budget"
              type="number"
              className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
            />
            <input
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              placeholder="Max Budget"
              type="number"
              className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
            />
          </div>
          <div className="mt-3 flex gap-3">
            <button
              onClick={() => refetch()}
              className="rounded-md bg-gray-900 dark:bg-gray-100 px-4 py-2 text-sm font-medium text-white dark:text-gray-900"
            >
              Apply Filters
            </button>
            <button
              onClick={() => {
                setSearch('');
                setSkill('');
                setMinBudget('');
                setMaxBudget('');
              }}
              className="rounded-md border border-gray-300 dark:border-gray-600 px-4 py-2 text-sm"
            >
              Clear
            </button>
          </div>
        </section>

        {isLoading ? (
          <p className="text-gray-600 dark:text-gray-400">Loading projects...</p>
        ) : projects.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 text-gray-600 dark:text-gray-400">
            No open projects found.
          </p>
        ) : (
          <section className="grid gap-4 md:grid-cols-2">
            {projects.map((project) => (
              <article
                key={project.id}
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5"
              >
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {project.title}
                  </h2>
                  <span className="rounded-full bg-emerald-100 dark:bg-emerald-900/30 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    {project.status}
                  </span>
                </div>
                <p className="line-clamp-3 text-sm text-gray-600 dark:text-gray-400">
                  {project.description}
                </p>
                <div className="mt-3 text-sm text-gray-700 dark:text-gray-300">
                  <p>
                    <span className="font-medium">Budget:</span> {project.currency}{' '}
                    {project.budget_min ?? 0} - {project.budget_max ?? 'N/A'}
                  </p>
                  <p>
                    <span className="font-medium">Company:</span> {project.company_name ?? 'N/A'}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(project.skills_required ?? []).map((s) => (
                    <span
                      key={`${project.id}-${s}`}
                      className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-700 dark:bg-gray-700 dark:text-gray-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Deadline: {project.deadline ? project.deadline.slice(0, 10) : 'Not specified'}
                  </span>
                  <Link
                    href={`/freelance/${project.id}`}
                    className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
                  >
                    View Project
                  </Link>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
