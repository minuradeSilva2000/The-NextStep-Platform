'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { examService } from '@/services/exam.service';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';
import { ArrowLeft, Users, Award, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import type { ExamResult, Exam, ShortlistCandidatesInput } from '@/types/exam.types';
import toast from 'react-hot-toast';

export default function ExamResultsPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.id as string;

  const [exam, setExam] = useState<Exam | null>(null);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [isShortlistModalOpen, setIsShortlistModalOpen] = useState(false);
  const [shortlistCriteria, setShortlistCriteria] = useState<'top_n' | 'top_percentage'>('top_n');
  const [shortlistValue, setShortlistValue] = useState<number>(10);
  const [shortlisting, setShortlisting] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const examData = await examService.getExamByJobId(jobId);
        setExam(examData);
        if (examData) {
          const resultsData = await examService.getExamResults(examData.id);
          setResults(resultsData);
        }
      } catch (error: any) {
        console.error('Error loading exam results:', error);
        toast.error('Failed to load exam results');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [jobId]);

  const handleShortlist = async () => {
    if (!exam) return;

    setShortlisting(true);
    try {
      await examService.shortlistCandidates(exam.id, {
        criteria: shortlistCriteria,
        value: shortlistValue,
      });

      toast.success('Candidates shortlisted successfully!');
      setIsShortlistModalOpen(false);

      // Reload results
      const updatedResults = await examService.getExamResults(exam.id);
      setResults(updatedResults);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to shortlist candidates');
    } finally {
      setShortlisting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-4">No Exam Found</h2>
          <p className="text-gray-600 mb-4">You haven't created an exam for this job yet.</p>
          <Link href={`/company/jobs/${jobId}/exam/builder`}>
            <Button>Create Exam</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const shortlistedCount = results.filter((r) => r.is_shortlisted).length;
  const averageScore =
    results.length > 0 ? results.reduce((sum, r) => sum + r.score, 0) / results.length : 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <Link href={`/company/jobs/${jobId}`}>
        <Button variant="ghost" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Job
        </Button>
      </Link>

      <h1 className="text-3xl font-bold mb-6">Exam Results: {exam.title}</h1>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-full">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Attempts</p>
              <p className="text-2xl font-bold">{results.length}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-full">
              <Award className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Average Score</p>
              <p className="text-2xl font-bold">{averageScore.toFixed(1)}%</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 rounded-full">
              <AlertTriangle className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Shortlisted</p>
              <p className="text-2xl font-bold">{shortlistedCount}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Leaderboard</h2>
        {results.length > 0 && (
          <div className="flex gap-2">
            <Link href={`/company/jobs/${jobId}/exam/builder`}>
              <Button variant="outline">Edit Exam</Button>
            </Link>
            <Button onClick={() => setIsShortlistModalOpen(true)}>Shortlist Candidates</Button>
          </div>
        )}
      </div>

      {/* Results Table */}
      {results.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-gray-500">No submissions yet</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Candidate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tab Switches
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Submitted At
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {results.map((result, index) => (
                  <tr key={result.id} className={result.is_shortlisted ? 'bg-green-50' : ''}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {result.rank <= 3 && (
                          <span className="mr-2">
                            {result.rank === 1 && '🥇'}
                            {result.rank === 2 && '🥈'}
                            {result.rank === 3 && '🥉'}
                          </span>
                        )}
                        <span className="font-medium">#{result.rank}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="font-medium text-gray-900">
                          {result.first_name} {result.last_name}
                        </div>
                        <div className="text-sm text-gray-500">{result.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-lg font-semibold text-gray-900">
                        {result.score.toFixed(1)}%
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Badge
                        variant={
                          result.tab_switches === 0
                            ? 'success'
                            : result.tab_switches > (exam.tab_switch_limit || 3)
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {result.tab_switches}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {result.is_disqualified ? (
                        <Badge variant="danger">Disqualified</Badge>
                      ) : result.is_shortlisted ? (
                        <Badge variant="success">Shortlisted</Badge>
                      ) : (
                        <Badge variant="gray">Completed</Badge>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(result.submitted_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Shortlist Modal */}
      <Modal
        isOpen={isShortlistModalOpen}
        onClose={() => setIsShortlistModalOpen(false)}
        title="Shortlist Candidates"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Select candidates based on their exam performance. Shortlisted candidates will have
            their application status updated.
          </p>

          <div>
            <label className="block font-medium mb-2">Criteria</label>
            <select
              value={shortlistCriteria}
              onChange={(e) => setShortlistCriteria(e.target.value as 'top_n' | 'top_percentage')}
              className="w-full border rounded-md px-3 py-2"
            >
              <option value="top_n">Top N Candidates</option>
              <option value="top_percentage">Top Percentage</option>
            </select>
          </div>

          <div>
            <label className="block font-medium mb-2">
              {shortlistCriteria === 'top_n' ? 'Number of Candidates' : 'Percentage (%)'}
            </label>
            <input
              type="number"
              value={shortlistValue}
              onChange={(e) => setShortlistValue(Number(e.target.value))}
              min="1"
              max={shortlistCriteria === 'top_percentage' ? 100 : results.length}
              className="w-full border rounded-md px-3 py-2"
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
            <p className="text-sm text-blue-800">
              {shortlistCriteria === 'top_n'
                ? `Top ${shortlistValue} candidate(s) will be shortlisted`
                : `Top ${shortlistValue}% of candidates (${Math.ceil((shortlistValue / 100) * results.length)}) will be shortlisted`}
            </p>
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setIsShortlistModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleShortlist} disabled={shortlisting}>
              {shortlisting ? (
                <>
                  <Spinner size="sm" className="mr-2" /> Processing...
                </>
              ) : (
                'Shortlist'
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
