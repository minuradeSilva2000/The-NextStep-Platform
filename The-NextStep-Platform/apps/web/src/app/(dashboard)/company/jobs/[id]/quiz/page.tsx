'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useQuiz } from '@/hooks/useQuiz';
import { quizService } from '@/services/quiz.service';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { ArrowLeft, Plus, Edit, Trash2, Save } from 'lucide-react';
import Link from 'next/link';
import type {
  CreateQuizInput,
  AddQuestionInput,
  QuizQuestion,
  QuestionType,
  Quiz,
} from '@/types/quiz.types';
import toast from 'react-hot-toast';

export default function QuizBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.id as string;

  const [quizCreated, setQuizCreated] = useState(false);
  const [quizId, setQuizId] = useState<string>('');
  const [loadedQuiz, setLoadedQuiz] = useState<Quiz | null>(null);
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuizQuestion | null>(null);
  const [loadingExisting, setLoadingExisting] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  // Use useQuiz only for mutations, not for fetching
  const { createQuiz, addQuestion, updateQuestion, deleteQuestion } = useQuiz(undefined);

  // Load existing quiz on mount and when refreshKey changes
  useEffect(() => {
    const loadExistingQuiz = async () => {
      try {
        const existingQuiz = await quizService.getQuizByJobId(jobId);
        if (existingQuiz) {
          setLoadedQuiz(existingQuiz);
          setQuizId(existingQuiz.id);
          setQuizCreated(true);
        }
      } catch (error) {
        console.error('Error loading existing quiz:', error);
      } finally {
        setLoadingExisting(false);
      }
    };

    loadExistingQuiz();
  }, [jobId, refreshKey]);

  // Quiz form
  const quizForm = useForm<CreateQuizInput>({
    defaultValues: {
      title: 'Pre-employment Assessment',
      passing_score: 60,
      max_attempts: 1,
      is_active: true,
    },
  });

  // Question form
  const questionForm = useForm<AddQuestionInput>({
    defaultValues: {
      question_type: 'mcq',
      points: 1,
      options: [
        { text: '', is_correct: false },
        { text: '', is_correct: false },
      ],
    },
  });

  const questionType = questionForm.watch('question_type');

  const handleCreateQuiz = async (data: CreateQuizInput) => {
    try {
      const newQuiz = await createQuiz({ jobId, data });
      setQuizId(newQuiz.id);
      setLoadedQuiz(newQuiz);
      setQuizCreated(true);
      toast.success('Quiz created! Now add questions.');
    } catch (error) {
      // Error already handled by hook
    }
  };

  const handleOpenQuestionModal = (question?: QuizQuestion) => {
    if (question) {
      setEditingQuestion(question);
      questionForm.reset({
        question_text: question.question_text,
        question_type: question.question_type,
        options: question.options || [],
        correct_answer: question.correct_answer,
        points: question.points,
        order_index: question.order_index,
      });
    } else {
      setEditingQuestion(null);
      questionForm.reset({
        question_type: 'mcq',
        points: 1,
        order_index: loadedQuiz?.questions?.length || 0,
        options: [
          { text: '', is_correct: false },
          { text: '', is_correct: false },
        ],
      });
    }
    setIsQuestionModalOpen(true);
  };

  const handleSaveQuestion = async (data: AddQuestionInput) => {
    try {
      if (editingQuestion) {
        await updateQuestion({ quizId, questionId: editingQuestion.id, data });
      } else {
        await addQuestion({ quizId, data });
      }
      setIsQuestionModalOpen(false);
      questionForm.reset();
      setRefreshKey((k) => k + 1); // Refresh quiz data
    } catch (error) {
      // Error handled by hook
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (confirm('Are you sure you want to delete this question?')) {
      try {
        await deleteQuestion({ quizId, questionId });
        setRefreshKey((k) => k + 1); // Refresh quiz data
      } catch (error) {
        // Error handled by hook
      }
    }
  };

  const addOption = () => {
    const currentOptions = questionForm.getValues('options') || [];
    questionForm.setValue('options', [...currentOptions, { text: '', is_correct: false }]);
  };

  const removeOption = (index: number) => {
    const currentOptions = questionForm.getValues('options') || [];
    questionForm.setValue(
      'options',
      currentOptions.filter((_, i) => i !== index)
    );
  };

  const setCorrectOption = (index: number) => {
    const currentOptions = questionForm.getValues('options') || [];
    questionForm.setValue(
      'options',
      currentOptions.map((opt, i) => ({ ...opt, is_correct: i === index }))
    );
  };

  if (loadingExisting) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href={`/company/jobs/${jobId}/applicants`}>
          <Button variant="ghost" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Quiz Builder</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {quizCreated
              ? 'Manage quiz questions'
              : 'Create a quiz to assess applicants for this job'}
          </p>
        </div>
      </div>

      {!quizCreated ? (
        <Card>
          <h2 className="text-lg font-semibold mb-4">Quiz Settings</h2>
          <form onSubmit={quizForm.handleSubmit(handleCreateQuiz)} className="space-y-4">
            <Input label="Quiz Title" {...quizForm.register('title', { required: true })} />
            <Input
              label="Description"
              placeholder="Optional description"
              {...quizForm.register('description')}
            />
            <Input
              label="Time Limit (minutes)"
              type="number"
              placeholder="Leave empty for no limit"
              {...quizForm.register('time_limit_minutes', { valueAsNumber: true })}
            />
            <Input
              label="Passing Score (%)"
              type="number"
              {...quizForm.register('passing_score', { required: true, min: 0, max: 100 })}
            />
            <Input
              label="Max Attempts"
              type="number"
              {...quizForm.register('max_attempts', { required: true, min: 1 })}
            />
            <Button type="submit" icon={<Save className="w-4 h-4" />}>
              Create Quiz
            </Button>
          </form>
        </Card>
      ) : (
        <>
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">
                Questions ({loadedQuiz?.questions?.length || 0})
              </h2>
              <Button
                size="sm"
                icon={<Plus className="w-4 h-4" />}
                onClick={() => handleOpenQuestionModal()}
              >
                Add Question
              </Button>
            </div>

            {!loadedQuiz?.questions || loadedQuiz.questions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No questions yet. Click "Add Question" to get started.
              </div>
            ) : (
              <div className="space-y-4">
                {loadedQuiz.questions.map((question, index) => (
                  <div key={question.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold">Q{index + 1}.</span>
                          <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">
                            {question.question_type.toUpperCase()}
                          </span>
                          <span className="text-xs text-gray-500">{question.points} pts</span>
                        </div>
                        <p className="text-gray-900 dark:text-white mb-2">
                          {question.question_text}
                        </p>
                        {question.options && question.options.length > 0 && (
                          <ul className="space-y-1 ml-4">
                            {question.options.map((option, optIndex) => (
                              <li
                                key={optIndex}
                                className={`text-sm ${
                                  option.is_correct
                                    ? 'text-green-600 dark:text-green-400 font-medium'
                                    : 'text-gray-600 dark:text-gray-400'
                                }`}
                              >
                                {String.fromCharCode(65 + optIndex)}. {option.text}
                                {option.is_correct && ' ✓'}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<Edit className="w-4 h-4" />}
                          onClick={() => handleOpenQuestionModal(question)}
                        >
                          <span className="sr-only">Edit</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={<Trash2 className="w-4 h-4" />}
                          onClick={() => handleDeleteQuestion(question.id)}
                        >
                          <span className="sr-only">Delete</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}

      {/* Question Modal */}
      <Modal
        isOpen={isQuestionModalOpen}
        onClose={() => setIsQuestionModalOpen(false)}
        title={editingQuestion ? 'Edit Question' : 'Add Question'}
      >
        <form onSubmit={questionForm.handleSubmit(handleSaveQuestion)} className="space-y-4">
          <Select
            label="Question Type"
            {...questionForm.register('question_type')}
            options={[
              { value: 'mcq', label: 'Multiple Choice' },
              { value: 'true_false', label: 'True/False' },
              { value: 'short_answer', label: 'Short Answer' },
            ]}
          />

          <Input
            label="Question Text"
            {...questionForm.register('question_text', { required: true })}
            placeholder="Enter your question"
          />

          <Input
            label="Points"
            type="number"
            {...questionForm.register('points', { required: true, min: 0 })}
          />

          {(questionType === 'mcq' || questionType === 'true_false') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Options
              </label>
              {questionForm.watch('options')?.map((option, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <Input
                    placeholder={`Option ${index + 1}`}
                    value={option.text}
                    onChange={(e) => {
                      const options = questionForm.getValues('options') || [];
                      options[index].text = e.target.value;
                      questionForm.setValue('options', [...options]);
                    }}
                  />
                  <Button
                    type="button"
                    variant={option.is_correct ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setCorrectOption(index)}
                  >
                    {option.is_correct ? '✓' : 'Mark Correct'}
                  </Button>
                  {questionType === 'mcq' && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      icon={<Trash2 className="w-4 h-4" />}
                      onClick={() => removeOption(index)}
                    >
                      <span className="sr-only">Remove</span>
                    </Button>
                  )}
                </div>
              ))}
              {questionType === 'mcq' && (
                <Button type="button" variant="outline" size="sm" onClick={addOption}>
                  Add Option
                </Button>
              )}
            </div>
          )}

          {questionType === 'short_answer' && (
            <Input
              label="Correct Answer"
              {...questionForm.register('correct_answer', { required: true })}
              placeholder="Enter the correct answer"
            />
          )}

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => setIsQuestionModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" icon={<Save className="w-4 h-4" />}>
              {editingQuestion ? 'Update' : 'Add'} Question
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
