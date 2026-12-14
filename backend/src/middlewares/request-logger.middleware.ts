import { Request, Response, NextFunction } from 'express';

export function requestLoggerMiddleware(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(
      JSON.stringify({
        method: req.method,
        url: req.url,
        status: res.statusCode,
        duration: `${duration}ms`,
        time: new Date().toISOString(),
      }),
    );
  });

  next();
}
