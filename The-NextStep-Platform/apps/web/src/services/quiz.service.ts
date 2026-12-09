// quiz.service.ts
import api from '@/lib/axios';
import type {
  Quiz,
  QuizAttempt,
  CreateQuizInput,
  AddQuestionInput,
  SubmitQuizInput,
} from '@/types/quiz.types';
import type { ApiResponse } from '@/types/api.types';

export const quizService = {
  // Create quiz for a job (Company)
  createQuiz: async (jobId: string, data: CreateQuizInput): Promise<Quiz> => {
    const response = await api.post<ApiResponse<Quiz>>(`/jobs/${jobId}/quiz`, data);
    return response.data.data;
  },

  // Get quiz by id
  getQuiz: async (quizId: string): Promise<Quiz> => {
    const response = await api.get<ApiResponse<Quiz>>(`/quiz/${quizId}`);
    return response.data.data;
  },

  // Get quiz by job id (Company)
  getQuizByJobId: async (jobId: string): Promise<Quiz | null> => {
    const response = await api.get<ApiResponse<Quiz | null>>(`/jobs/${jobId}/quiz`);
    return response.data.data;
  },

  // Add question to quiz (Company)
  addQuestion: async (quizId: string, data: AddQuestionInput) => {
    const response = await api.post(`/quiz/${quizId}/questions`, data);
    return response.data.data;
  },

  // Update question (Company)
  updateQuestion: async (quizId: string, questionId: string, data: Partial<AddQuestionInput>) => {
    const response = await api.put(`/quiz/${quizId}/questions/${questionId}`, data);
    return response.data.data;
  },

  // Delete question (Company)
  deleteQuestion: async (quizId: string, questionId: string) => {
    const response = await api.delete(`/quiz/${quizId}/questions/${questionId}`);
    return response.data;
  },

  // Start quiz attempt (Student)
  startAttempt: async (quizId: string, applicationId: string): Promise<QuizAttempt> => {
    const response = await api.post<ApiResponse<QuizAttempt>>(`/quiz/${quizId}/attempt`, {
      application_id: applicationId,
    });
    return response.data.data;
  },

  // Submit quiz attempt (Student)
  submitAttempt: async (attemptId: string, data: SubmitQuizInput): Promise<QuizAttempt> => {
    const response = await api.post<ApiResponse<QuizAttempt>>(
      `/quiz/attempt/${attemptId}/submit`,
      data
    );
    return response.data.data;
  },

  // Get student's quiz attempts (Student)
  getAttempts: async (quizId: string): Promise<QuizAttempt[]> => {
    const response = await api.get<ApiResponse<QuizAttempt[]>>(`/quiz/${quizId}/attempts`);
    return response.data.data;
  },
};
