import { NextFunction, Response } from 'express';
import { ZodError } from 'zod';
import type { AuthRequest } from '../../middlewares/auth.js';
import { AppError } from '../../middlewares/errorHandler.js';
import { sendCreated, sendSuccess } from '../../utils/response.js';
import {
	cvSectionSchema,
	parseCreateSectionInput,
	parseUpdateSectionInput,
	type CreateCvInput,
	type CvSectionType,
	type UpdateCvInput,
} from './cv.schema.js';
import * as cvService from './cv.service.js';

const getUserIdFromRequest = (req: AuthRequest, next: NextFunction): string | null => {
	if (!req.user) {
		next(new AppError(401, 'Unauthorized'));
		return null;
	}
	return req.user.userId;
};

const parseSectionParam = (sectionParam: string): CvSectionType => {
	const parsed = cvSectionSchema.safeParse(sectionParam);
	if (!parsed.success) {
		throw new AppError(400, 'Invalid CV section. Use education, experience, skills, projects, certifications.');
	}
	return parsed.data;
};

const getSingleParam = (value: string | string[] | undefined, name: string): string => {
	if (!value) {
		throw new AppError(400, `${name} is required`);
	}

	return Array.isArray(value) ? value[0] : value;
};

const getQueryString = (value: unknown): string | undefined => {
	if (typeof value === 'string') {
		return value;
	}

	if (Array.isArray(value) && typeof value[0] === 'string') {
		return value[0];
	}

	return undefined;
};

const handleKnownError = (err: unknown, next: NextFunction) => {
	if (err instanceof ZodError) {
		return next(new AppError(400, err.errors[0]?.message || 'Validation error'));
	}

	const message = (err as Error).message;
	if (message.includes('not found')) {
		return next(new AppError(404, message));
	}
	if (message.includes('Access denied')) {
		return next(new AppError(403, message));
	}
	return next(err as Error);
};

// GET /api/cv - List student CVs
export const getMyCvs = async (req: AuthRequest, res: Response, next: NextFunction) => {
	try {
		const userId = getUserIdFromRequest(req, next);
		if (!userId) return;

		const { page, limit } = req.query;
		const pageValue = getQueryString(page);
		const limitValue = getQueryString(limit);
		const result = await cvService.getStudentCvs(
			userId,
			pageValue ? parseInt(pageValue, 10) : undefined,
			limitValue ? parseInt(limitValue, 10) : undefined
		);

		return sendSuccess(res, result, 'CV list retrieved successfully');
	} catch (err) {
		handleKnownError(err, next);
	}
};

// POST /api/cv - Create CV
export const createCv = async (req: AuthRequest, res: Response, next: NextFunction) => {
	try {
		const userId = getUserIdFromRequest(req, next);
		if (!userId) return;

		const input = req.body as CreateCvInput;
		const cv = await cvService.createCv(userId, input);

		return sendCreated(res, cv, 'CV created successfully');
	} catch (err) {
		handleKnownError(err, next);
	}
};

// GET /api/cv/:id - Get full CV
export const getCvById = async (req: AuthRequest, res: Response, next: NextFunction) => {
	try {
		const userId = getUserIdFromRequest(req, next);
		if (!userId) return;

		const cvId = getSingleParam(req.params.id, 'cv id');
		const cv = await cvService.getCvById(userId, cvId);
		return sendSuccess(res, cv, 'CV retrieved successfully');
	} catch (err) {
		handleKnownError(err, next);
	}
};

// PUT /api/cv/:id - Update CV JSON payload
export const updateCv = async (req: AuthRequest, res: Response, next: NextFunction) => {
	try {
		const userId = getUserIdFromRequest(req, next);
		if (!userId) return;

		const input = req.body as UpdateCvInput;
		const cvId = getSingleParam(req.params.id, 'cv id');
		const cv = await cvService.updateCv(userId, cvId, input);

		return sendSuccess(res, cv, 'CV updated successfully');
	} catch (err) {
		handleKnownError(err, next);
	}
};

// DELETE /api/cv/:id - Delete CV
export const deleteCv = async (req: AuthRequest, res: Response, next: NextFunction) => {
	try {
		const userId = getUserIdFromRequest(req, next);
		if (!userId) return;

		const cvId = getSingleParam(req.params.id, 'cv id');
		const result = await cvService.deleteCv(userId, cvId);
		return sendSuccess(res, result, 'CV deleted successfully');
	} catch (err) {
		handleKnownError(err, next);
	}
};

// PATCH /api/cv/:id/primary - Set CV primary
export const setPrimaryCv = async (req: AuthRequest, res: Response, next: NextFunction) => {
	try {
		const userId = getUserIdFromRequest(req, next);
		if (!userId) return;

		const cvId = getSingleParam(req.params.id, 'cv id');
		const cv = await cvService.setPrimaryCv(userId, cvId);
		return sendSuccess(res, cv, 'Primary CV updated successfully');
	} catch (err) {
		handleKnownError(err, next);
	}
};

// POST /api/cv/:id/export - Generate PDF export URL
export const exportCv = async (req: AuthRequest, res: Response, next: NextFunction) => {
	try {
		const userId = getUserIdFromRequest(req, next);
		if (!userId) return;

		const cvId = getSingleParam(req.params.id, 'cv id');
		const result = await cvService.exportCvAsPdf(userId, cvId);
		return sendSuccess(res, result, 'CV exported successfully');
	} catch (err) {
		handleKnownError(err, next);
	}
};

// GET /api/cv/:id/sections/:section - List section entries
export const getCvSectionItems = async (req: AuthRequest, res: Response, next: NextFunction) => {
	try {
		const userId = getUserIdFromRequest(req, next);
		if (!userId) return;

		const cvId = getSingleParam(req.params.id, 'cv id');
		const section = parseSectionParam(getSingleParam(req.params.section, 'section'));
		const items = await cvService.getCvSections(userId, cvId, section);

		return sendSuccess(res, items, `${section} entries retrieved successfully`);
	} catch (err) {
		handleKnownError(err, next);
	}
};

// POST /api/cv/:id/sections/:section - Create section entry
export const createCvSectionItem = async (
	req: AuthRequest,
	res: Response,
	next: NextFunction
) => {
	try {
		const userId = getUserIdFromRequest(req, next);
		if (!userId) return;

		const cvId = getSingleParam(req.params.id, 'cv id');
		const section = parseSectionParam(getSingleParam(req.params.section, 'section'));
		const input = parseCreateSectionInput(section, req.body);
		const item = await cvService.createCvSection(userId, cvId, section, input);

		return sendCreated(res, item, `${section} entry created successfully`);
	} catch (err) {
		handleKnownError(err, next);
	}
};

// PUT /api/cv/:id/sections/:section/:sectionId - Update section entry
export const updateCvSectionItem = async (
	req: AuthRequest,
	res: Response,
	next: NextFunction
) => {
	try {
		const userId = getUserIdFromRequest(req, next);
		if (!userId) return;

		const cvId = getSingleParam(req.params.id, 'cv id');
		const section = parseSectionParam(getSingleParam(req.params.section, 'section'));
		const sectionId = getSingleParam(req.params.sectionId, 'section id');
		const input = parseUpdateSectionInput(section, req.body);
		const item = await cvService.updateCvSection(userId, cvId, section, sectionId, input);

		return sendSuccess(res, item, `${section} entry updated successfully`);
	} catch (err) {
		handleKnownError(err, next);
	}
};

// DELETE /api/cv/:id/sections/:section/:sectionId - Delete section entry
export const deleteCvSectionItem = async (
	req: AuthRequest,
	res: Response,
	next: NextFunction
) => {
	try {
		const userId = getUserIdFromRequest(req, next);
		if (!userId) return;

		const cvId = getSingleParam(req.params.id, 'cv id');
		const section = parseSectionParam(getSingleParam(req.params.section, 'section'));
		const sectionId = getSingleParam(req.params.sectionId, 'section id');
		const item = await cvService.deleteCvSection(
			userId,
			cvId,
			section,
			sectionId
		);

		return sendSuccess(res, item, `${section} entry deleted successfully`);
	} catch (err) {
		handleKnownError(err, next);
	}
};
