'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useQuiz } from '@/hooks/useQuiz';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { ArrowLeft, Clock, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import type { QuizAnswer, QuizAttempt } from '@/types/quiz.types';

export default function TakeQuizPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const quizId = params.id as string;
  const applicationId = searchParams.get('applicationId') || '';

  const { quiz, isLoading, startAttempt, submitAttempt, attempts } = useQuiz(quizId);

  const [attemptId, setAttemptId] = useState<string>('');
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizAttempt | null>(null);

  // Timer
  useEffect(() => {
    if (!quizStarted || timeRemaining === null || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev === null || prev <= 1) {
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quizStarted, timeRemaining]);

  const handleStartQuiz = async () => {
    if (!applicationId) {
      toast.error('Application ID is required');
      return;
    }

    try {
      const attempt = await startAttempt({ quizId, applicationId });
      setAttemptId(attempt.id);
      setQuizStarted(true);
      if (quiz?.time_limit_minutes) {
        setTimeRemaining(quiz.time_limit_minutes * 60);
      }
      toast.success('Quiz started! Good luck!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to start quiz');
    }
  };

  const handleSubmitQuiz = useCallback(async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const formattedAnswers: QuizAnswer[] = Object.entries(answers).map(
        ([questionId, answer]) => ({
          question_id: questionId,
          answer,
        })
      );

      const result = await submitAttempt({
        attemptId,
        data: { answers: formattedAnswers },
      });

      setQuizResult(result);
      toast.success('Quiz submitted successfully!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit quiz');
      setIsSubmitting(false);
    }
  }, [answers, attemptId, submitAttempt, isSubmitting]);

  const handleAnswerChange = (questionId: string, answer: string | number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Quiz not found</p>
      </div>
    );
  }

  // Show result if quiz is completed
  if (quizResult) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className="text-center p-8">
          <div
            className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
              quizResult.is_passed ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'
            }`}
          >
            <CheckCircle
              className={`w-8 h-8 ${
                quizResult.is_passed
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            />
          </div>
          <h2 className="text-2xl font-bold mb-2">
            {quizResult.is_passed ? 'Congratulations!' : 'Quiz Completed'}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {quizResult.is_passed
              ? 'You passed the quiz!'
              : `You need ${quiz.passing_score}% to pass. Try again if attempts are remaining.`}
          </p>
          <div className="text-4xl font-bold mb-2">{quizResult.score?.toFixed(1)}%</div>
          <p className="text-sm text-gray-500 mb-6">
            Score: {quizResult.score?.toFixed(1)} / {quizResult.total_points}
          </p>
          <Link href="/student/applications">
            <Button>Back to Applications</Button>
          </Link>
        </Card>
      </div>
    );
  }

  // Show start screen
  if (!quizStarted) {
    const attemptCount = attempts?.length || 0;
    const canAttempt = attemptCount < quiz.max_attempts;

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/student/applications">
            <Button variant="ghost" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
              Back
            </Button>
          </Link>
        </div>

        <Card>
          <h1 className="text-2xl font-bold mb-2">{quiz.title}</h1>
          {quiz.description && (
            <p className="text-gray-600 dark:text-gray-400 mb-4">{quiz.description}</p>
          )}

          <div className="space-y-2 mb-6 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Questions:</span>
              <span className="font-medium">{quiz.questions?.length || 0}</span>
            </div>
            {quiz.time_limit_minutes && (
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Time Limit:</span>
                <span className="font-medium">{quiz.time_limit_minutes} minutes</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Passing Score:</span>
              <span className="font-medium">{quiz.passing_score}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Attempts:</span>
              <span className="font-medium">
                {attemptCount} / {quiz.max_attempts}
              </span>
            </div>
          </div>

          {!canAttempt ? (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-red-800 dark:text-red-200">
              You have used all {quiz.max_attempts} attempts for this quiz.
            </div>
          ) : (
            <Button onClick={handleStartQuiz} size="lg" className="w-full">
              Start Quiz
            </Button>
          )}
        </Card>
      </div>
    );
  }

  const questions = quiz.questions || [];
  const question = questions[currentQuestion];

  if (!question) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No questions available</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Timer */}
      {timeRemaining !== null && (
        <Card className="flex items-center justify-between">
          <span className="text-sm text-gray-600 dark:text-gray-400">Time Remaining:</span>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span className={`font-mono font-bold ${timeRemaining < 60 ? 'text-red-500' : ''}`}>
              {formatTime(timeRemaining)}
            </span>
          </div>
        </Card>
      )}

      {/* Question */}
      <Card>
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <span className="text-sm text-gray-500">{question.points} point(s)</span>
          </div>
          <h2 className="text-lg font-semibold">{question.question_text}</h2>
        </div>

        {/* MCQ Options */}
        {question.question_type === 'mcq' && question.options && (
          <div className="space-y-2">
            {question.options.map((option, index) => (
              <label
                key={index}
                className={`block cursor-pointer rounded-lg border p-4 text-gray-800 transition dark:text-gray-200 ${
                  answers[question.id] === index
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value={index}
                  checked={answers[question.id] === index}
                  onChange={() => handleAnswerChange(question.id, index)}
                  className="mr-3"
                />
                {String.fromCharCode(65 + index)}. {option.text}
              </label>
            ))}
          </div>
        )}

        {/* True/False Options */}
        {question.question_type === 'true_false' && question.options && (
          <div className="space-y-2">
            {question.options.map((option, index) => (
              <label
                key={index}
                className={`block cursor-pointer rounded-lg border p-4 text-gray-800 transition dark:text-gray-200 ${
                  answers[question.id] === option.text
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value={option.text}
                  checked={answers[question.id] === option.text}
                  onChange={() => handleAnswerChange(question.id, option.text)}
                  className="mr-3"
                />
                {option.text}
              </label>
            ))}
          </div>
        )}

        {/* Short Answer */}
        {question.question_type === 'short_answer' && (
          <Input
            placeholder="Type your answer here..."
            value={(answers[question.id] as string) || ''}
            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
          />
        )}
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentQuestion((prev) => Math.max(0, prev - 1))}
          disabled={currentQuestion === 0}
        >
          Previous
        </Button>

        <div className="text-sm text-gray-500">
          {Object.keys(answers).length} / {questions.length} answered
        </div>

        {currentQuestion < questions.length - 1 ? (
          <Button onClick={() => setCurrentQuestion((prev) => prev + 1)}>Next</Button>
        ) : (
          <Button
            onClick={handleSubmitQuiz}
            disabled={isSubmitting}
            className="bg-green-600 hover:bg-green-700"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
          </Button>
        )}
      </div>

      {/* Question Navigator */}
      <Card>
        <h3 className="text-sm font-medium mb-3">Question Navigator</h3>
        <div className="grid grid-cols-10 gap-2">
          {questions.map((q, index) => (
            <button
              key={q.id}
              onClick={() => setCurrentQuestion(index)}
              className={`w-10 h-10 rounded-lg text-sm font-medium transition ${
                currentQuestion === index
                  ? 'bg-blue-600 text-white'
                  : answers[q.id] !== undefined
                    ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
