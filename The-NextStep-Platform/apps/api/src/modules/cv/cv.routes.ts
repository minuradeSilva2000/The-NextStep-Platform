import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth.js';
import { rbacMiddleware } from '../../middlewares/rbac.js';
import { validateMiddleware } from '../../middlewares/validate.js';
import { createCvSchema, updateCvSchema } from './cv.schema.js';
import * as cvController from './cv.controller.js';

const router = Router();

// All CV routes are student-only.
router.use(authMiddleware, rbacMiddleware('student'));

// Core CV CRUD
router.get('/', cvController.getMyCvs);
router.post('/', validateMiddleware(createCvSchema), cvController.createCv);
router.get('/:id', cvController.getCvById);
router.put('/:id', validateMiddleware(updateCvSchema), cvController.updateCv);
router.delete('/:id', cvController.deleteCv);
router.patch('/:id/primary', cvController.setPrimaryCv);
router.post('/:id/export', cvController.exportCv);

// Section CRUD endpoints (education, experience, skills, projects, certifications)
router.get('/:id/sections/:section', cvController.getCvSectionItems);
router.post('/:id/sections/:section', cvController.createCvSectionItem);
router.put('/:id/sections/:section/:sectionId', cvController.updateCvSectionItem);
router.delete('/:id/sections/:section/:sectionId', cvController.deleteCvSectionItem);

export default router;
