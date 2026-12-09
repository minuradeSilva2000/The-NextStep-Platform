// exams.routes.ts
import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import { rbacMiddleware } from '../../middlewares/rbac.js';
import { validateMiddleware } from '../../middlewares/validate.js';
import {
  createExamSchema,
  addExamQuestionsSchema,
  scheduleExamSchema,
  submitExamSchema,
  logViolationSchema,
  shortlistCandidatesSchema,
} from './exams.schema.js';
import * as examController from './exams.controller.js';

const router = Router();

// ============================================================
// COMPANY ROUTES - Exam Management
// ============================================================

// GET /api/jobs/:id/exam - Get exam for a job (company only)
router.get(
  '/jobs/:id/exam',
  authMiddleware,
  rbacMiddleware('company'),
  examController.getExamByJobId
);

// POST /api/jobs/:id/exam - Create exam for a job (company only)
router.post(
  '/jobs/:id/exam',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(createExamSchema),
  examController.createExam
);

// POST /api/exam/:id/questions - Add questions to exam (company only)
router.post(
  '/exam/:id/questions',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(addExamQuestionsSchema),
  examController.addExamQuestions
);

// POST /api/exam/:id/schedule - Schedule exam (company only)
router.post(
  '/exam/:id/schedule',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(scheduleExamSchema),
  examController.scheduleExam
);

// GET /api/exam/:id/results - Get exam results (company only)
router.get(
  '/exam/:id/results',
  authMiddleware,
  rbacMiddleware('company'),
  examController.getExamResults
);

// POST /api/exam/:id/shortlist - Shortlist top candidates (company only)
router.post(
  '/exam/:id/shortlist',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(shortlistCandidatesSchema),
  examController.shortlistCandidates
);

// ============================================================
// STUDENT ROUTES - Exam Attempt
// ============================================================

// GET /api/exam/:id - Get exam details (student only)
router.get('/exam/:id', authMiddleware, rbacMiddleware('student'), examController.getExam);

// POST /api/exam/:id/attempt - Start exam attempt (student only)
router.post(
  '/exam/:id/attempt',
  authMiddleware,
  rbacMiddleware('student'),
  examController.startAttempt
);

// POST /api/exam/attempt/:id/submit - Submit exam attempt (student only)
router.post(
  '/exam/attempt/:id/submit',
  authMiddleware,
  rbacMiddleware('student'),
  validateMiddleware(submitExamSchema),
  examController.submitAttempt
);

// POST /api/exam/attempt/:id/violations - Log violation (student only)
router.post(
  '/exam/attempt/:id/violations',
  authMiddleware,
  rbacMiddleware('student'),
  validateMiddleware(logViolationSchema),
  examController.logViolation
);

export default router;
