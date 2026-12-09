import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import { rbacMiddleware } from '../../middlewares/rbac.js';
import { validateMiddleware } from '../../middlewares/validate.js';
import {
  createQuizSchema,
  addQuestionSchema,
  updateQuestionSchema,
  submitQuizSchema,
} from './quiz.schema.js';
import * as quizController from './quiz.controller.js';

const router = Router();

// ============================================================
// COMPANY ROUTES - Quiz Management
// ============================================================

// GET /api/jobs/:id/quiz - Get quiz for a job (company only)
router.get(
  '/jobs/:id/quiz',
  authMiddleware,
  rbacMiddleware('company'),
  quizController.getQuizByJobId
);

// POST /api/jobs/:id/quiz - Create quiz for a job (company only)
router.post(
  '/jobs/:id/quiz',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(createQuizSchema),
  quizController.createQuiz
);

// POST /api/quiz/:id/questions - Add question to quiz (company only)
router.post(
  '/quiz/:id/questions',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(addQuestionSchema),
  quizController.addQuestion
);

// PUT /api/quiz/:id/questions/:qid - Update question (company only)
router.put(
  '/quiz/:id/questions/:qid',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(updateQuestionSchema),
  quizController.updateQuestion
);

// DELETE /api/quiz/:id/questions/:qid - Delete question (company only)
router.delete(
  '/quiz/:id/questions/:qid',
  authMiddleware,
  rbacMiddleware('company'),
  quizController.deleteQuestion
);

// ============================================================
// STUDENT ROUTES - Quiz Attempt
// ============================================================

// GET /api/quiz/:id - Get quiz to attempt (student only)
router.get('/quiz/:id', authMiddleware, rbacMiddleware('student'), quizController.getQuiz);

// POST /api/quiz/:id/attempt - Start quiz attempt (student only)
router.post(
  '/quiz/:id/attempt',
  authMiddleware,
  rbacMiddleware('student'),
  quizController.startAttempt
);

// POST /api/quiz/attempt/:id/submit - Submit quiz attempt (student only)
router.post(
  '/quiz/attempt/:id/submit',
  authMiddleware,
  rbacMiddleware('student'),
  validateMiddleware(submitQuizSchema),
  quizController.submitAttempt
);

// GET /api/quiz/:id/attempts - Get student's quiz attempts (student only)
router.get(
  '/quiz/:id/attempts',
  authMiddleware,
  rbacMiddleware('student'),
  quizController.getAttempts
);

export default router;
