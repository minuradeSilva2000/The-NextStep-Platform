// exams.controller.ts
import type { Request, Response, NextFunction } from 'express';
import * as examService from './exams.service.js';
import type {
  CreateExamInput,
  AddExamQuestionsInput,
  ScheduleExamInput,
  SubmitExamInput,
  LogViolationInput,
  ShortlistCandidatesInput,
} from './exams.schema.js';

// POST /api/jobs/:id/exam - Create exam for a job
export const createExam = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const jobId = req.params.id;
    const companyUserId = req.user.id;
    const input = req.body as CreateExamInput;

    const exam = await examService.createExam(jobId, companyUserId, input);

    res.status(201).json({
      success: true,
      data: exam,
      message: 'Exam created successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

// GET /api/jobs/:id/exam - Get exam for a job (company only)
export const getExamByJobId = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const jobId = req.params.id;
    const companyUserId = req.user.id;

    const exam = await examService.getExamByJobId(jobId, companyUserId);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: 'No exam found for this job',
      });
    }

    // Get questions
    const questions = await examService.getExamQuestions(exam.id, true);

    res.json({
      success: true,
      data: {
        ...exam,
        questions,
      },
    });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/exam/:id/questions - Add questions to exam (bulk)
export const addExamQuestions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const examId = req.params.id;
    const companyUserId = req.user.id;
    const input = req.body as AddExamQuestionsInput;

    const questions = await examService.addExamQuestions(examId, companyUserId, input);

    res.status(201).json({
      success: true,
      data: questions,
      message: 'Questions added successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/exam/:id/schedule - Schedule exam
export const scheduleExam = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const examId = req.params.id;
    const companyUserId = req.user.id;
    const input = req.body as ScheduleExamInput;

    const exam = await examService.scheduleExam(examId, companyUserId, input);

    res.json({
      success: true,
      data: exam,
      message: 'Exam scheduled successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

// GET /api/exam/:id - Get exam details (student only)
export const getExam = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const examId = req.params.id;

    const exam = await examService.getExamById(examId);
    const questions = await examService.getExamQuestions(examId, false);

    res.json({
      success: true,
      data: {
        ...exam,
        questions,
      },
    });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/exam/:id/attempt - Start exam attempt
export const startAttempt = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const examId = req.params.id;
    const studentUserId = req.user.id;
    const { application_id } = req.body;

    if (!application_id) {
      return res.status(400).json({
        success: false,
        message: 'Application ID is required',
      });
    }

    const attempt = await examService.startExamAttempt(examId, studentUserId, application_id);

    res.status(201).json({
      success: true,
      data: attempt,
      message: 'Exam attempt started successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/exam/attempt/:id/submit - Submit exam attempt
export const submitAttempt = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const attemptId = req.params.id;
    const studentUserId = req.user.id;
    const submission = req.body as SubmitExamInput;

    const result = await examService.submitExamAttempt(attemptId, studentUserId, submission);

    res.json({
      success: true,
      data: result,
      message: 'Exam submitted successfully',
    });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/exam/attempt/:id/violations - Log violation
export const logViolation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const attemptId = req.params.id;
    const studentUserId = req.user.id;
    const violation = req.body as LogViolationInput;

    const result = await examService.logViolation(attemptId, studentUserId, violation);

    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};

// GET /api/exam/:id/results - Get exam results (leaderboard)
export const getExamResults = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const examId = req.params.id;
    const companyUserId = req.user.id;

    const results = await examService.getExamResults(examId, companyUserId);

    res.json({
      success: true,
      data: results,
    });
  } catch (error: any) {
    next(error);
  }
};

// POST /api/exam/:id/shortlist - Shortlist top candidates
export const shortlistCandidates = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const examId = req.params.id;
    const companyUserId = req.user.id;
    const criteria = req.body as ShortlistCandidatesInput;

    const result = await examService.shortlistTopCandidates(examId, companyUserId, criteria);

    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    next(error);
  }
};
