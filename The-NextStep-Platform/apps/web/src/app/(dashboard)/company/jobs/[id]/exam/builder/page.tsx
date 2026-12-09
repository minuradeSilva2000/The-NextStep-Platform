'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { examService } from '@/services/exam.service';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { ArrowLeft, Plus, Edit, Trash2, Calendar, Save } from 'lucide-react';
import Link from 'next/link';
import type {
  CreateExamInput,
  AddExamQuestionInput,
  ExamQuestion,
  QuestionType,
  Exam,
  ScheduleExamInput,
} from '@/types/exam.types';
import toast from 'react-hot-toast';

export default function ExamBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.id as string;

  const [examCreated, setExamCreated] = useState(false);
  const [examId, setExamId] = useState<string>('');
  const [loadedExam, setLoadedExam] = useState<Exam | null>(null);
  const [questions, setQuestions] = useState<AddExamQuestionInput[]>([]);
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [editingQuestionIndex, setEditingQuestionIndex] = useState<number | null>(null);
  const [loadingExisting, setLoadingExisting] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Load existing exam on mount
  useEffect(() => {
    const loadExistingExam = async () => {
      try {
        const existingExam = await examService.getExamByJobId(jobId);
        if (existingExam) {
          setLoadedExam(existingExam);
          setExamId(existingExam.id);
          setExamCreated(true);
          if (existingExam.questions) {
            setQuestions(
              existingExam.questions.map((q) => ({
                question_text: q.question_text,
                question_type: q.question_type,
                options: q.options?.map((opt) => ({
                  text: opt.text,
                  is_correct: opt.is_correct ?? false,
                })),
                correct_answer: q.correct_answer,
                marks: q.marks,
                order_index: q.order_index,
              }))
            );
          }
        }
      } catch (error) {
        console.error('Error loading existing exam:', error);
      } finally {
        setLoadingExisting(false);
      }
    };

    loadExistingExam();
  }, [jobId]);

  // Exam form
  const examForm = useForm<CreateExamInput>({
    defaultValues: {
      title: 'Mock Examination',
      duration_minutes: 60,
      total_marks: 100,
      passing_marks: 50,
      anti_cheat_enabled: true,
      full_screen_required: true,
      tab_switch_limit: 3,
    },
  });

  // Question form
  const questionForm = useForm<AddExamQuestionInput>({
    defaultValues: {
      question_type: 'mcq',
      marks: 1,
      options: [
        { text: '', is_correct: false },
        { text: '', is_correct: false },
      ],
    },
  });

  // Schedule form
  const scheduleForm = useForm<ScheduleExamInput>({
    defaultValues: {
      is_active: true,
    },
  });

  const questionType = questionForm.watch('question_type');

  const handleCreateExam = async (data: CreateExamInput) => {
    try {
      const newExam = await examService.createExam(jobId, data);
      setExamId(newExam.id);
      setLoadedExam(newExam);
      setExamCreated(true);
      toast.success('Exam created! Now add questions.');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create exam');
    }
  };

  const handleOpenQuestionModal = (index?: number) => {
    if (index !== undefined) {
      setEditingQuestionIndex(index);
      const question = questions[index];
      questionForm.reset(question);
    } else {
      setEditingQuestionIndex(null);
      questionForm.reset({
        question_type: 'mcq',
        marks: 1,
        question_text: '',
        options: [
          { text: '', is_correct: false },
          { text: '', is_correct: false },
        ],
      });
    }
    setIsQuestionModalOpen(true);
  };

  const handleSaveQuestion = (data: AddExamQuestionInput) => {
    if (editingQuestionIndex !== null) {
      // Update existing question
      const updatedQuestions = [...questions];
      updatedQuestions[editingQuestionIndex] = {
        ...data,
        order_index: editingQuestionIndex,
      };
      setQuestions(updatedQuestions);
      toast.success('Question updated!');
    } else {
      // Add new question
      setQuestions([
        ...questions,
        {
          ...data,
          order_index: questions.length,
        },
      ]);
      toast.success('Question added!');
    }
    setIsQuestionModalOpen(false);
    questionForm.reset();
  };

  const handleDeleteQuestion = (index: number) => {
    const updatedQuestions = questions.filter((_, i) => i !== index);
    // Re-index remaining questions
    const reindexed = updatedQuestions.map((q, i) => ({
      ...q,
      order_index: i,
    }));
    setQuestions(reindexed);
    toast.success('Question deleted!');
  };

  const handleSubmitExam = async () => {
    if (questions.length === 0) {
      toast.error('Please add at least one question');
      return;
    }

    setSubmitting(true);
    try {
      await examService.addExamQuestions(examId, { questions });
      toast.success('Exam questions saved successfully!');
      router.push(`/company/jobs/${jobId}/exam/results`);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save questions');
    } finally {
      setSubmitting(false);
    }
  };

  const handleScheduleExam = async (data: ScheduleExamInput) => {
    try {
      await examService.scheduleExam(examId, data);
      toast.success('Exam scheduled successfully!');
      setIsScheduleModalOpen(false);
      // Reload exam
      const updatedExam = await examService.getExamByJobId(jobId);
      setLoadedExam(updatedExam);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to schedule exam');
    }
  };

  if (loadingExisting) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <Link href={`/company/jobs/${jobId}`}>
        <Button variant="ghost" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Job
        </Button>
      </Link>

      <h1 className="text-3xl font-bold mb-6">Mock Exam Builder</h1>

      {!examCreated ? (
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Create Exam</h2>
          <form onSubmit={examForm.handleSubmit(handleCreateExam)} className="space-y-4">
            <Input
              label="Exam Title"
              {...examForm.register('title', { required: true })}
              placeholder="e.g., Technical Assessment"
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Duration (minutes)"
                type="number"
                {...examForm.register('duration_minutes', {
                  required: true,
                  valueAsNumber: true,
                })}
              />

              <Input
                label="Total Marks"
                type="number"
                {...examForm.register('total_marks', { required: true, valueAsNumber: true })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Passing Marks"
                type="number"
                {...examForm.register('passing_marks', { valueAsNumber: true })}
              />

              <Input
                label="Tab Switch Limit"
                type="number"
                {...examForm.register('tab_switch_limit', { valueAsNumber: true })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex items-center gap-2">
                <input type="checkbox" {...examForm.register('anti_cheat_enabled')} />
                <span>Enable Anti-Cheat</span>
              </label>

              <label className="flex items-center gap-2">
                <input type="checkbox" {...examForm.register('full_screen_required')} />
                <span>Require Full Screen</span>
              </label>
            </div>

            <Button type="submit" className="w-full">
              Create Exam
            </Button>
          </form>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Exam Info Card */}
          <Card className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-semibold">{loadedExam?.title}</h2>
                <p className="text-gray-600">
                  Duration: {loadedExam?.duration_minutes} min | Total: {loadedExam?.total_marks}{' '}
                  marks
                </p>
                {loadedExam?.starts_at && (
                  <p className="text-sm text-green-600">
                    Scheduled: {new Date(loadedExam.starts_at).toLocaleString()} -{' '}
                    {new Date(loadedExam.ends_at!).toLocaleString()}
                  </p>
                )}
              </div>
              <Button onClick={() => setIsScheduleModalOpen(true)} variant="outline">
                <Calendar className="mr-2 h-4 w-4" />
                {loadedExam?.starts_at ? 'Reschedule' : 'Schedule'}
              </Button>
            </div>
          </Card>

          {/* Questions List */}
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Questions ({questions.length})</h2>
              <Button onClick={() => handleOpenQuestionModal()}>
                <Plus className="mr-2 h-4 w-4" /> Add Question
              </Button>
            </div>

            {questions.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No questions yet. Click "Add Question" to get started.
              </p>
            ) : (
              <div className="space-y-4">
                {questions.map((question, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold">Q{index + 1}.</span>
                          <span className="text-xs bg-gray-200 px-2 py-1 rounded">
                            {question.question_type.toUpperCase()}
                          </span>
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            {question.marks} {question.marks === 1 ? 'mark' : 'marks'}
                          </span>
                        </div>
                        <p className="mb-2">{question.question_text}</p>
                        {question.options && (
                          <div className="space-y-1">
                            {question.options.map((opt, i) => (
                              <div
                                key={i}
                                className={`text-sm ${opt.is_correct ? 'text-green-600 font-medium' : 'text-gray-600'}`}
                              >
                                {String.fromCharCode(65 + i)}. {opt.text}
                                {opt.is_correct && ' ✓'}
                              </div>
                            ))}
                          </div>
                        )}
                        {question.correct_answer && (
                          <p className="text-sm text-green-600">
                            Answer: {question.correct_answer}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenQuestionModal(index)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteQuestion(index)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {questions.length > 0 && (
              <Button
                onClick={handleSubmitExam}
                disabled={submitting}
                className="w-full mt-6"
                variant="primary"
              >
                {submitting ? (
                  <>
                    <Spinner size="sm" className="mr-2" /> Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" /> Save Exam & View Results
                  </>
                )}
              </Button>
            )}
          </Card>
        </div>
      )}

      {/* Question Modal */}
      <Modal
        isOpen={isQuestionModalOpen}
        onClose={() => setIsQuestionModalOpen(false)}
        title={editingQuestionIndex !== null ? 'Edit Question' : 'Add Question'}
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
            label="Marks"
            type="number"
            {...questionForm.register('marks', { required: true, valueAsNumber: true })}
          />

          {(questionType === 'mcq' || questionType === 'true_false') && (
            <div className="space-y-2">
              <label className="font-medium">Options</label>
              {questionForm.watch('options')?.map((_, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    {...questionForm.register(`options.${index}.text` as const)}
                    placeholder={`Option ${index + 1}`}
                  />
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      {...questionForm.register(`options.${index}.is_correct` as const)}
                      onChange={() => {
                        // Set all others to false
                        const options = questionForm.getValues('options');
                        options?.forEach((opt, i) => {
                          questionForm.setValue(`options.${i}.is_correct` as const, i === index);
                        });
                      }}
                    />
                    Correct
                  </label>
                </div>
              ))}
              {questionType === 'mcq' && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const currentOptions = questionForm.getValues('options') || [];
                    questionForm.setValue('options', [
                      ...currentOptions,
                      { text: '', is_correct: false },
                    ]);
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" /> Add Option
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
            <Button type="submit">
              {editingQuestionIndex !== null ? 'Update' : 'Add'} Question
            </Button>
          </div>
        </form>
      </Modal>

      {/* Schedule Modal */}
      <Modal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        title="Schedule Exam"
      >
        <form onSubmit={scheduleForm.handleSubmit(handleScheduleExam)} className="space-y-4">
          <Input
            label="Start Date & Time"
            type="datetime-local"
            {...scheduleForm.register('starts_at', { required: true })}
          />

          <Input
            label="End Date & Time"
            type="datetime-local"
            {...scheduleForm.register('ends_at', { required: true })}
          />

          <label className="flex items-center gap-2">
            <input type="checkbox" {...scheduleForm.register('is_active')} />
            <span>Activate exam immediately</span>
          </label>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => setIsScheduleModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Schedule Exam</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
