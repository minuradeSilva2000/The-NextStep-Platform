'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { examService } from '@/services/exam.service';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Maximize,
  XCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { Exam, ExamAttempt, SubmitExamInput } from '@/types/exam.types';
import toast from 'react-hot-toast';

export default function StudentExamPage() {
  const params = useParams();
  const router = useRouter();
  const examId = params.id as string;

  const [exam, setExam] = useState<Exam | null>(null);
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [warningMessage, setWarningMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Load exam details
  useEffect(() => {
    const loadExam = async () => {
      try {
        const examData = await examService.getExam(examId);
        setExam(examData);
      } catch (error: any) {
        console.error('Error loading exam:', error);
        toast.error('Failed to load exam');
      } finally {
        setLoading(false);
      }
    };

    loadExam();
  }, [examId]);

  // Start exam
  const handleStartExam = async () => {
    if (!exam) return;

    // Get application ID from query params or prompt user
    const urlParams = new URLSearchParams(window.location.search);
    const applicationId = urlParams.get('application_id');

    if (!applicationId) {
      toast.error('Application ID is required to start the exam');
      return;
    }

    try {
      const attemptData = await examService.startAttempt(examId, applicationId);
      setAttempt(attemptData);
      setStarted(true);
      setTimeRemaining(exam.duration_minutes * 60); // Convert to seconds

      // Request fullscreen if required
      if (exam.full_screen_required) {
        requestFullscreen();
      }

      toast.success('Exam started! Good luck!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to start exam');
    }
  };

  // Timer effect
  useEffect(() => {
    if (started && !finished && timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
    }
  }, [started, finished, timeRemaining]);

  // Fullscreen API
  const requestFullscreen = () => {
    if (containerRef.current) {
      containerRef.current.requestFullscreen?.().then(() => {
        setIsFullscreen(true);
      });
    }
  };

  const exitFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Anti-cheat: Tab visibility tracking
  useEffect(() => {
    if (!started || finished || !exam?.anti_cheat_enabled) return;

    const handleVisibilityChange = async () => {
      if (document.hidden && attempt) {
        // Log violation
        try {
          await examService.logViolation(attempt.id, {
            type: 'tab_switch',
            details: { timestamp: new Date().toISOString() },
          });

          setTabSwitches((prev) => {
            const newCount = prev + 1;
            if (newCount > (exam.tab_switch_limit || 3)) {
              setWarningMessage(
                `You have exceeded the tab switch limit (${exam.tab_switch_limit}). You have been disqualified.`
              );
              setShowWarning(true);
              setTimeout(() => {
                router.push('/student/applications');
              }, 3000);
            } else {
              setWarningMessage(
                `Warning: Tab switch detected (${newCount}/${exam.tab_switch_limit}). Avoid switching tabs or you will be disqualified.`
              );
              setShowWarning(true);
              setTimeout(() => setShowWarning(false), 5000);
            }
            return newCount;
          });
        } catch (error) {
          console.error('Failed to log violation:', error);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [started, finished, exam, attempt]);

  // Anti-cheat: Copy/Paste blocking
  useEffect(() => {
    if (!started || finished || !exam?.anti_cheat_enabled) return;

    const handleCopyPaste = async (e: ClipboardEvent) => {
      e.preventDefault();
      if (attempt) {
        try {
          await examService.logViolation(attempt.id, {
            type: 'copy_paste',
            details: { action: e.type, timestamp: new Date().toISOString() },
          });
        } catch (error) {
          console.error('Failed to log violation:', error);
        }
      }
      toast.error('Copy/Paste is disabled during the exam');
    };

    document.addEventListener('copy', handleCopyPaste);
    document.addEventListener('paste', handleCopyPaste);
    document.addEventListener('cut', handleCopyPaste);

    return () => {
      document.removeEventListener('copy', handleCopyPaste);
      document.removeEventListener('paste', handleCopyPaste);
      document.removeEventListener('cut', handleCopyPaste);
    };
  }, [started, finished, exam, attempt]);

  // Handle answer change
  const handleAnswerChange = (questionId: string, answer: string | number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  // Submit exam
  const handleSubmitExam = async () => {
    if (!attempt || !exam) return;

    const unansweredCount = (exam.questions?.length || 0) - Object.keys(answers).length;

    if (unansweredCount > 0) {
      const confirmed = window.confirm(
        `You have ${unansweredCount} unanswered question(s). Are you sure you want to submit?`
      );
      if (!confirmed) return;
    }

    setSubmitting(true);

    try {
      const submission: SubmitExamInput = {
        answers: Object.entries(answers).map(([question_id, answer]) => ({
          question_id,
          answer,
        })),
      };

      const result = await examService.submitAttempt(attempt.id, submission);

      setFinished(true);
      exitFullscreen();

      toast.success(`Exam submitted! Your score: ${result.score?.toFixed(1)}%`);

      // Redirect to results page after 3 seconds
      setTimeout(() => {
        router.push('/student/applications');
      }, 3000);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit exam');
    } finally {
      setSubmitting(false);
    }
  };

  // Auto-submit when time runs out
  const handleAutoSubmit = useCallback(async () => {
    if (!attempt || finished) return;

    toast('Time is up! Submitting your exam automatically...');
    await handleSubmitExam();
  }, [attempt, finished]);

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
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
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Card className="p-8 text-center">
          <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold mb-2">Exam Not Found</h2>
          <p className="text-gray-600">The exam you're looking for doesn't exist.</p>
        </Card>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Card className="p-8 text-center max-w-md">
          <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold mb-2">Exam Submitted!</h2>
          <p className="text-gray-600 mb-4">
            Your exam has been submitted successfully. Redirecting you to applications page...
          </p>
          <Spinner size="sm" className="mx-auto" />
        </Card>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Card className="p-8">
          <h1 className="text-3xl font-bold mb-4">{exam.title}</h1>

          {exam.description && <p className="text-gray-600 mb-6">{exam.description}</p>}

          {exam.instructions && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h3 className="font-semibold mb-2">Instructions:</h3>
              <p className="text-sm">{exam.instructions}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Duration</p>
              <p className="text-xl font-semibold">{exam.duration_minutes} minutes</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Total Marks</p>
              <p className="text-xl font-semibold">{exam.total_marks}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Questions</p>
              <p className="text-xl font-semibold">{exam.questions?.length || 0}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Passing Marks</p>
              <p className="text-xl font-semibold">{exam.passing_marks || 'N/A'}</p>
            </div>
          </div>

          {exam.anti_cheat_enabled && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                Anti-Cheat Measures Active
              </h3>
              <ul className="text-sm space-y-1 list-disc list-inside">
                {exam.full_screen_required && <li>Full-screen mode required</li>}
                <li>Tab switching limited to {exam.tab_switch_limit} times</li>
                <li>Copy/Paste disabled</li>
                <li>Violations will be logged and may result in disqualification</li>
              </ul>
            </div>
          )}

          <Button onClick={handleStartExam} className="w-full" size="lg">
            <Maximize className="mr-2 h-5 w-5" />
            Start Exam
          </Button>
        </Card>
      </div>
    );
  }

  const currentQuestion = exam.questions?.[currentQuestionIndex];
  const totalQuestions = exam.questions?.length || 0;
  const answeredCount = Object.keys(answers).length;

  return (
    <div ref={containerRef} className="min-h-screen bg-gray-50 p-4">
      {/* Warning Modal */}
      {showWarning && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-md">
          <div className="bg-red-100 border border-red-400 rounded-lg p-4 shadow-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-800 font-medium">{warningMessage}</p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white border-b shadow-sm mb-4 px-6 py-4">
        <div className="flex justify-between items-center max-w-6xl mx-auto">
          <div>
            <h1 className="text-xl font-bold">{exam.title}</h1>
            <p className="text-sm text-gray-600">
              Question {currentQuestionIndex + 1} of {totalQuestions}
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Timer */}
            <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-lg">
              <Clock className="h-5 w-5 text-blue-600" />
              <span
                className={`font-mono text-lg font-semibold ${timeRemaining < 300 ? 'text-red-600' : 'text-blue-600'}`}
              >
                {formatTime(timeRemaining)}
              </span>
            </div>

            {/* Tab Switches */}
            {exam.anti_cheat_enabled && (
              <div className="bg-yellow-50 px-4 py-2 rounded-lg">
                <p className="text-xs text-gray-600">Tab Switches</p>
                <p
                  className={`font-semibold ${tabSwitches > exam.tab_switch_limit ? 'text-red-600' : 'text-yellow-600'}`}
                >
                  {tabSwitches} / {exam.tab_switch_limit}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Question Navigator */}
        <div className="lg:col-span-1">
          <Card className="p-4 sticky top-4">
            <h3 className="font-semibold mb-3">Question Navigator</h3>
            <div className="grid grid-cols-5 lg:grid-cols-4 gap-2">
              {exam.questions?.map((q, index) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestionIndex(index)}
                  className={`
                    aspect-square rounded-md border-2 font-semibold text-sm
                    ${
                      index === currentQuestionIndex
                        ? 'bg-blue-600 text-white border-blue-600'
                        : answers[q.id]
                          ? 'bg-green-100 border-green-600 text-green-800'
                          : 'bg-white border-gray-300 text-gray-700 hover:border-blue-400'
                    }
                  `}
                >
                  {index + 1}
                </button>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Answered:</span>
                <Badge variant="success">{answeredCount}</Badge>
              </div>
              <div className="flex justify-between">
                <span>Not Answered:</span>
                <Badge variant="gray">{totalQuestions - answeredCount}</Badge>
              </div>
            </div>
          </Card>
        </div>

        {/* Question Card */}
        <div className="lg:col-span-3">
          <Card className="p-6">
            {currentQuestion && (
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="gray">{currentQuestion.question_type.toUpperCase()}</Badge>
                      <Badge variant="info">{currentQuestion.marks} marks</Badge>
                    </div>
                    <p className="text-lg font-medium leading-relaxed">
                      {currentQuestion.question_text}
                    </p>
                  </div>
                </div>

                {/* MCQ Options */}
                {currentQuestion.question_type === 'mcq' && currentQuestion.options && (
                  <div className="space-y-3">
                    {currentQuestion.options.map((option, index) => (
                      <label
                        key={index}
                        className={`
                          flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition
                          ${
                            answers[currentQuestion.id] === index
                              ? 'border-blue-600 bg-blue-50'
                              : 'border-gray-200 hover:border-blue-300'
                          }
                        `}
                      >
                        <input
                          type="radio"
                          name={currentQuestion.id}
                          checked={answers[currentQuestion.id] === index}
                          onChange={() => handleAnswerChange(currentQuestion.id, index)}
                          className="w-4 h-4"
                        />
                        <span className="flex-1">{option.text}</span>
                      </label>
                    ))}
                  </div>
                )}

                {/* True/False Options */}
                {currentQuestion.question_type === 'true_false' && currentQuestion.options && (
                  <div className="space-y-3">
                    {currentQuestion.options.map((option, index) => (
                      <label
                        key={index}
                        className={`
                          flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition
                          ${
                            answers[currentQuestion.id] === option.text
                              ? 'border-blue-600 bg-blue-50'
                              : 'border-gray-200 hover:border-blue-300'
                          }
                        `}
                      >
                        <input
                          type="radio"
                          name={currentQuestion.id}
                          checked={answers[currentQuestion.id] === option.text}
                          onChange={() => handleAnswerChange(currentQuestion.id, option.text)}
                          className="w-4 h-4"
                        />
                        <span className="flex-1 font-medium">{option.text}</span>
                      </label>
                    ))}
                  </div>
                )}

                {/* Short Answer */}
                {currentQuestion.question_type === 'short_answer' && (
                  <textarea
                    value={(answers[currentQuestion.id] as string) || ''}
                    onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                    className="w-full border-2 border-gray-300 rounded-lg p-4 focus:border-blue-600 focus:outline-none"
                    rows={4}
                    placeholder="Type your answer here..."
                  />
                )}

                {/* Navigation Buttons */}
                <div className="flex justify-between items-center pt-6 border-t">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                    disabled={currentQuestionIndex === 0}
                  >
                    <ChevronLeft className="mr-2 h-4 w-4" /> Previous
                  </Button>

                  {currentQuestionIndex === totalQuestions - 1 ? (
                    <Button onClick={handleSubmitExam} disabled={submitting} variant="primary">
                      {submitting ? (
                        <>
                          <Spinner size="sm" className="mr-2" /> Submitting...
                        </>
                      ) : (
                        'Submit Exam'
                      )}
                    </Button>
                  ) : (
                    <Button
                      onClick={() =>
                        setCurrentQuestionIndex((prev) => Math.min(totalQuestions - 1, prev + 1))
                      }
                    >
                      Next <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
