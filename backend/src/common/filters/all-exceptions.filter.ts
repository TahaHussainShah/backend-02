import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      message = typeof res === 'string' ? res : (res as any).message || message;
      if (Array.isArray(message)) message = message.join('. ');
    } else if (exception instanceof Error) {
      // TypeORM unique violation
      if ((exception as any).code === '23505') {
        status = HttpStatus.BAD_REQUEST;
        const detail = (exception as any).detail || '';
        const field = detail.match(/\((\w+)\)/)?.[1] || 'field';
        message = `${field} already exists`;
      } else {
        message = exception.message;
      }
    }

    if (process.env.NODE_ENV === 'development') {
      console.error('ERROR:', exception);
    }

    response.status(status).json({ success: false, error: message });
  }
}
