// exam.service.ts
import axiosInstance from '@/lib/axios';
import type {
  Exam,
  CreateExamInput,
  AddExamQuestionsInput,
  ScheduleExamInput,
  SubmitExamInput,
  LogViolationInput,
  ShortlistCandidatesInput,
  ExamResult,
  ExamAttempt,
} from '@/types/exam.types';

export const examService = {
  // Company: Create exam for a job
  createExam: async (jobId: string, data: CreateExamInput) => {
    const response = await axiosInstance.post<{ data: Exam }>(`/jobs/${jobId}/exam`, data);
    return response.data.data;
  },

  // Company: Get exam for a job
  getExamByJobId: async (jobId: string) => {
    const response = await axiosInstance.get<{ data: Exam }>(`/jobs/${jobId}/exam`);
    return response.data.data;
  },

  // Company: Add questions to exam (bulk)
  addExamQuestions: async (examId: string, data: AddExamQuestionsInput) => {
    const response = await axiosInstance.post<{ data: any }>(`/exam/${examId}/questions`, data);
    return response.data.data;
  },

  // Company: Schedule exam
  scheduleExam: async (examId: string, data: ScheduleExamInput) => {
    const response = await axiosInstance.post<{ data: Exam }>(`/exam/${examId}/schedule`, data);
    return response.data.data;
  },

  // Student: Get exam details
  getExam: async (examId: string) => {
    const response = await axiosInstance.get<{ data: Exam }>(`/exam/${examId}`);
    return response.data.data;
  },

  // Student: Start exam attempt
  startAttempt: async (examId: string, applicationId: string) => {
    const response = await axiosInstance.post<{ data: ExamAttempt }>(`/exam/${examId}/attempt`, {
      application_id: applicationId,
    });
    return response.data.data;
  },

  // Student: Submit exam attempt
  submitAttempt: async (attemptId: string, data: SubmitExamInput) => {
    const response = await axiosInstance.post<{ data: ExamAttempt }>(
      `/exam/attempt/${attemptId}/submit`,
      data
    );
    return response.data.data;
  },

  // Student: Log violation
  logViolation: async (attemptId: string, data: LogViolationInput) => {
    const response = await axiosInstance.post<{ data: any }>(
      `/exam/attempt/${attemptId}/violations`,
      data
    );
    return response.data.data;
  },

  // Company: Get exam results
  getExamResults: async (examId: string) => {
    const response = await axiosInstance.get<{ data: ExamResult[] }>(`/exam/${examId}/results`);
    return response.data.data;
  },

  // Company: Shortlist candidates
  shortlistCandidates: async (examId: string, data: ShortlistCandidatesInput) => {
    const response = await axiosInstance.post<{ data: any }>(`/exam/${examId}/shortlist`, data);
    return response.data.data;
  },
};
