import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quizService } from '@/services/quiz.service';
import type { CreateQuizInput, AddQuestionInput, SubmitQuizInput } from '@/types/quiz.types';
import toast from 'react-hot-toast';

export const useQuiz = (quizId?: string) => {
  const queryClient = useQueryClient();

  // Get quiz by id
  const {
    data: quiz,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['quiz', quizId],
    queryFn: () => quizService.getQuiz(quizId!),
    enabled: !!quizId,
  });

  // Create quiz mutation
  const createQuizMutation = useMutation({
    mutationFn: ({ jobId, data }: { jobId: string; data: CreateQuizInput }) =>
      quizService.createQuiz(jobId, data),
    onSuccess: () => {
      toast.success('Quiz created successfully');
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create quiz');
    },
  });

  // Add question mutation
  const addQuestionMutation = useMutation({
    mutationFn: ({ quizId, data }: { quizId: string; data: AddQuestionInput }) =>
      quizService.addQuestion(quizId, data),
    onSuccess: () => {
      toast.success('Question added successfully');
      queryClient.invalidateQueries({ queryKey: ['quiz', quizId] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to add question');
    },
  });

  // Update question mutation
  const updateQuestionMutation = useMutation({
    mutationFn: ({
      quizId,
      questionId,
      data,
    }: {
      quizId: string;
      questionId: string;
      data: Partial<AddQuestionInput>;
    }) => quizService.updateQuestion(quizId, questionId, data),
    onSuccess: () => {
      toast.success('Question updated successfully');
      queryClient.invalidateQueries({ queryKey: ['quiz', quizId] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update question');
    },
  });

  // Delete question mutation
  const deleteQuestionMutation = useMutation({
    mutationFn: ({ quizId, questionId }: { quizId: string; questionId: string }) =>
      quizService.deleteQuestion(quizId, questionId),
    onSuccess: () => {
      toast.success('Question deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['quiz', quizId] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete question');
    },
  });

  // Start attempt mutation
  const startAttemptMutation = useMutation({
    mutationFn: ({ quizId, applicationId }: { quizId: string; applicationId: string }) =>
      quizService.startAttempt(quizId, applicationId),
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to start quiz');
    },
  });

  // Submit attempt mutation
  const submitAttemptMutation = useMutation({
    mutationFn: ({ attemptId, data }: { attemptId: string; data: SubmitQuizInput }) =>
      quizService.submitAttempt(attemptId, data),
    onSuccess: () => {
      toast.success('Quiz submitted successfully');
      queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to submit quiz');
    },
  });

  // Get attempts query
  const { data: attempts } = useQuery({
    queryKey: ['quiz-attempts', quizId],
    queryFn: () => quizService.getAttempts(quizId!),
    enabled: !!quizId,
  });

  return {
    quiz,
    isLoading,
    error,
    attempts,
    createQuiz: createQuizMutation.mutateAsync,
    addQuestion: addQuestionMutation.mutateAsync,
    updateQuestion: updateQuestionMutation.mutateAsync,
    deleteQuestion: deleteQuestionMutation.mutateAsync,
    startAttempt: startAttemptMutation.mutateAsync,
    submitAttempt: submitAttemptMutation.mutateAsync,
  };
};
