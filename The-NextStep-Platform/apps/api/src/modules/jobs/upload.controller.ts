import { Response, NextFunction } from 'express';
import type { AuthRequest } from '../../middlewares/auth.js';
import { AppError } from '../../middlewares/errorHandler.js';
import { sendSuccess } from '../../utils/response.js';
import { env } from '../../config/env.js';

export const uploadJobPoster = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    console.log('[upload] Request received:', {
      hasFile: !!req.file,
      body: req.body,
      contentType: req.headers['content-type'],
    });

    if (!req.file) {
      return next(new AppError(400, 'No file uploaded. Please select an image file.'));
    }

    // Return the file URL - use the API base URL
    const apiUrl = `http://localhost:${env.PORT}`;
    const fileUrl = `${apiUrl}/uploads/${req.file.filename}`;

    console.log('[upload] File uploaded successfully:', {
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
      url: fileUrl,
    });

    return sendSuccess(res, { url: fileUrl }, 'File uploaded successfully');
  } catch (err) {
    console.error('[upload] Error:', err);
    next(err);
  }
};
