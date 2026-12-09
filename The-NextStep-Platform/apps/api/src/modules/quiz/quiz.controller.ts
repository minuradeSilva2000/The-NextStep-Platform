// quiz.controller.ts
import type { Response, NextFunction } from 'express';
import type { AuthRequest } from '../../middlewares/auth.js';
import * as quizService from './quiz.service.js';
import { sendSuccess } from '../../utils/response.js';

// Create quiz for a job (Company)
export const createQuiz = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: jobId } = req.params;
    const quiz = await quizService.createQuiz(jobId as string, req.user!.userId, req.body);
    sendSuccess(res, quiz, 'Quiz created successfully', 201);
  } catch (error) {
    next(error);
  }
};

// Get quiz by id
export const getQuiz = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: quizId } = req.params;
    const quiz = await quizService.getQuizById(quizId as string);
    const questions = await quizService.getQuizQuestions(quizId as string, false);

    sendSuccess(res, { ...quiz, questions });
  } catch (error) {
    next(error);
  }
};

// Get quiz by job id (Company)
export const getQuizByJobId = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: jobId } = req.params;
    const quiz = await quizService.getQuizByJobId(jobId as string, req.user!.userId);

    if (quiz) {
      const questions = await quizService.getQuizQuestions(quiz.id, true);
      sendSuccess(res, { ...quiz, questions });
    } else {
      sendSuccess(res, null);
    }
  } catch (error) {
    next(error);
  }
};

// Add question to quiz (Company)
export const addQuestion = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: quizId } = req.params;
    const question = await quizService.addQuestion(quizId as string, req.user!.userId, req.body);
    sendSuccess(res, question, 'Question added successfully', 201);
  } catch (error) {
    next(error);
  }
};

// Update question (Company)
export const updateQuestion = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: quizId, qid: questionId } = req.params;
    const question = await quizService.updateQuestion(
      quizId as string,
      questionId as string,
      req.user!.userId,
      req.body
    );
    sendSuccess(res, question, 'Question updated successfully');
  } catch (error) {
    next(error);
  }
};

// Delete question (Company)
export const deleteQuestion = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: quizId, qid: questionId } = req.params;
    const result = await quizService.deleteQuestion(
      quizId as string,
      questionId as string,
      req.user!.userId
    );
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

// Start quiz attempt (Student)
export const startAttempt = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: quizId } = req.params;
    const { application_id } = req.body;

    const attempt = await quizService.startQuizAttempt(
      quizId as string,
      req.user!.userId,
      application_id
    );
    sendSuccess(res, attempt, 'Quiz attempt started', 201);
  } catch (error) {
    next(error);
  }
};

// Submit quiz attempt (Student)
export const submitAttempt = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: attemptId } = req.params;
    const result = await quizService.submitQuizAttempt(
      attemptId as string,
      req.user!.userId,
      req.body
    );
    sendSuccess(res, result, 'Quiz submitted successfully');
  } catch (error) {
    next(error);
  }
};

// Get student's quiz attempts (Student)
export const getAttempts = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id: quizId } = req.params;
    const attempts = await quizService.getStudentAttempts(quizId as string, req.user!.userId);
    sendSuccess(res, attempts);
  } catch (error) {
    next(error);
  }
};
