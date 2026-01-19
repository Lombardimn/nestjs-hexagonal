import { HttpStatus } from '@nestjs/common';

/**
 * Formato estándar para respuestas de la API.
 */
export interface AppResponse<T> {
  status: HttpStatus;
  message: string;
  data: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}
