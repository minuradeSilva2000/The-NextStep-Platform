'use client';

import { FormEvent, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { createFreelanceProject, createMilestone } from '@/services/freelance.service';

interface MilestoneDraft {
  title: string;
  amount: string;
  dueDate: string;
  description: string;
}

export default function NewFreelanceProjectPage() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skills, setSkills] = useState('');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [deadline, setDeadline] = useState('');
  const [milestones, setMilestones] = useState<MilestoneDraft[]>([]);

  const [milestoneDraft, setMilestoneDraft] = useState<MilestoneDraft>({
    title: '',
    amount: '',
    dueDate: '',
    description: '',
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const project = await createFreelanceProject({
        title,
        description,
        skillsRequired: skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        budgetMin: budgetMin ? Number(budgetMin) : undefined,
        budgetMax: budgetMax ? Number(budgetMax) : undefined,
        deadline: deadline || undefined,
      });

      for (let i = 0; i < milestones.length; i += 1) {
        const item = milestones[i];
        await createMilestone(project.id, {
          title: item.title,
          description: item.description || undefined,
          amount: Number(item.amount),
          dueDate: item.dueDate || undefined,
          orderIndex: i + 1,
        });
      }

      return project;
    },
    onSuccess: (project) => {
      toast.success('Freelance project created');
      router.push(`/freelance/${project.id}`);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to create project');
    },
  });

  const onAddMilestone = () => {
    if (!milestoneDraft.title || !milestoneDraft.amount) return;
    setMilestones((prev) => [...prev, milestoneDraft]);
    setMilestoneDraft({ title: '', amount: '', dueDate: '', description: '' });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    createMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="mx-auto max-w-4xl rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Post Freelance Project</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Create project and optionally define milestones.
        </p>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project title"
            className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
            required
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Project description"
            minLength={20}
            rows={5}
            className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
            required
          />
          <input
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="Skills (comma separated)"
            className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="number"
              value={budgetMin}
              onChange={(e) => setBudgetMin(e.target.value)}
              placeholder="Budget min"
              className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
            />
            <input
              type="number"
              value={budgetMax}
              onChange={(e) => setBudgetMax(e.target.value)}
              placeholder="Budget max"
              className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
            />
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
            />
          </div>

          <section className="rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <h2 className="font-semibold text-gray-900 dark:text-white">Milestone Builder</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <input
                value={milestoneDraft.title}
                onChange={(e) => setMilestoneDraft((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Milestone title"
                className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
              />
              <input
                type="number"
                value={milestoneDraft.amount}
                onChange={(e) => setMilestoneDraft((prev) => ({ ...prev, amount: e.target.value }))}
                placeholder="Amount"
                className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
              />
              <input
                type="date"
                value={milestoneDraft.dueDate}
                onChange={(e) =>
                  setMilestoneDraft((prev) => ({ ...prev, dueDate: e.target.value }))
                }
                className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
              />
              <input
                value={milestoneDraft.description}
                onChange={(e) =>
                  setMilestoneDraft((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Short description"
                className="rounded-md border border-gray-300 dark:border-gray-600 bg-transparent px-3 py-2"
              />
            </div>
            <button
              type="button"
              onClick={onAddMilestone}
              className="mt-3 rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm"
            >
              Add Milestone
            </button>

            {milestones.length > 0 && (
              <ul className="mt-3 space-y-2 text-sm">
                {milestones.map((m, idx) => (
                  <li
                    key={`${m.title}-${idx}`}
                    className="rounded bg-gray-50 dark:bg-gray-700/40 px-3 py-2"
                  >
                    {idx + 1}. {m.title} - {m.amount}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <button
            type="submit"
            disabled={createMutation.isPending}
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {createMutation.isPending ? 'Creating...' : 'Create Project'}
          </button>
        </form>
      </div>
    </div>
  );
}
