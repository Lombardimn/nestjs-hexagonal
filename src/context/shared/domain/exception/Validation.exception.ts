import { BadRequestException } from '@nestjs/common';

/**
 * Excepción para errores de validación de dominio.
 */
export class ValidationException extends BadRequestException {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationException';
  }
}
