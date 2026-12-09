import type { Express, NextFunction, Request, Response } from 'express';
import swaggerUi from 'swagger-ui-express';

const clearSwaggerSecurityHeaders = (_req: Request, res: Response, next: NextFunction) => {
  res.removeHeader('Content-Security-Policy');
  next();
};

export const setupSwagger = (app: Express, spec: Record<string, unknown>) => {
  app.get('/api/docs.json', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(spec);
  });

  app.use(
    '/api/docs',
    clearSwaggerSecurityHeaders,
    swaggerUi.serve,
    swaggerUi.setup(spec, {
      explorer: true,
      customSiteTitle: 'NextStep API Documentation',
      swaggerOptions: {
        persistAuthorization: true,
      },
    })
  );
};
