import type { NextFunction, Request, Response } from 'express';
import { AppError, MSG_CHECK_INPUT } from '../AppError';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (res.headersSent) {
    return;
  }

  let status = 500;
  let message = MSG_CHECK_INPUT;

  if (err instanceof AppError) {
    status = err.statusCode;
    message = err.message;
  } else {
    console.error(err);
  }

  res.status(status).render('error', {
    title: 'Помилка',
    message,
    status,
  });
}
