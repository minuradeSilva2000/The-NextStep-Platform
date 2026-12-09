import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import { rbacMiddleware } from '../../middlewares/rbac.js';
import { validateMiddleware } from '../../middlewares/validate.js';
import { upload } from '../../middlewares/upload.js';
import * as usersController from './users.controller.js';
import {
  updateStudentProfileSchema,
  updateCompanyProfileSchema,
  updateConsultantProfileSchema,
  updateAdminProfileSchema,
  lockUserSchema,
  rejectCompanySchema,
  deleteOwnProfileSchema,
} from './users.schema.js';

const router = Router();

// Profile routes
router.get(
  '/student/profile',
  authMiddleware,
  rbacMiddleware('student'),
  usersController.getStudentProfile
);
router.put(
  '/student/profile',
  authMiddleware,
  rbacMiddleware('student'),
  validateMiddleware(updateStudentProfileSchema),
  usersController.updateStudentProfile
);

router.get(
  '/company/profile',
  authMiddleware,
  rbacMiddleware('company'),
  usersController.getCompanyProfile
);
router.put(
  '/company/profile',
  authMiddleware,
  rbacMiddleware('company'),
  validateMiddleware(updateCompanyProfileSchema),
  usersController.updateCompanyProfile
);

router.get(
  '/consultant/profile',
  authMiddleware,
  rbacMiddleware('consultant'),
  usersController.getConsultantProfile
);
router.put(
  '/consultant/profile',
  authMiddleware,
  rbacMiddleware('consultant'),
  validateMiddleware(updateConsultantProfileSchema),
  usersController.updateConsultantProfile
);

router.get(
  '/admin/profile',
  authMiddleware,
  rbacMiddleware('admin'),
  usersController.getAdminProfile
);
router.put(
  '/admin/profile',
  authMiddleware,
  rbacMiddleware('admin'),
  validateMiddleware(updateAdminProfileSchema),
  usersController.updateAdminProfile
);
router.get(
  '/admin/profile/details',
  authMiddleware,
  rbacMiddleware('admin'),
  usersController.getAdminProfileWithDetails
);
router.get('/admin/stats', authMiddleware, rbacMiddleware('admin'), usersController.getAdminStats);
router.get('/admin/list', authMiddleware, rbacMiddleware('admin'), usersController.getAdminList);

router.delete(
  '/profile',
  authMiddleware,
  validateMiddleware(deleteOwnProfileSchema),
  usersController.deleteOwnProfile
);

// Upload route
router.post(
  '/upload/avatar',
  authMiddleware,
  upload.single('avatar'),
  usersController.uploadAvatar
);

// Admin user management routes
router.get(
  '/admin/users/export',
  authMiddleware,
  rbacMiddleware('admin'),
  usersController.exportUsers
);
router.get('/admin/users', authMiddleware, rbacMiddleware('admin'), usersController.listUsers);
router.get(
  '/admin/users/:id',
  authMiddleware,
  rbacMiddleware('admin'),
  usersController.getUserDetail
);
router.patch(
  '/admin/users/:id/activate',
  authMiddleware,
  rbacMiddleware('admin'),
  usersController.activateUser
);
router.patch(
  '/admin/users/:id/lock',
  authMiddleware,
  rbacMiddleware('admin'),
  validateMiddleware(lockUserSchema),
  usersController.lockUser
);
router.patch(
  '/admin/users/:id/archive',
  authMiddleware,
  rbacMiddleware('admin'),
  usersController.archiveUser
);

router.get(
  '/admin/companies/pending',
  authMiddleware,
  rbacMiddleware('admin'),
  usersController.getPendingCompanies
);
router.patch(
  '/admin/companies/:id/verify',
  authMiddleware,
  rbacMiddleware('admin'),
  usersController.verifyCompany
);
router.patch(
  '/admin/companies/:id/reject',
  authMiddleware,
  rbacMiddleware('admin'),
  validateMiddleware(rejectCompanySchema),
  usersController.rejectCompany
);

export default router;
