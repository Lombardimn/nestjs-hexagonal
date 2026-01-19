import { ValidationException } from '../exception/Validation.exception';

/**
 * Clase base para Value Objects.
 * Los VO son inmutables y se comparan por valor, no por identidad.
 */
export abstract class ValueObject<T> {
  protected readonly value: T;

  constructor(value: T, errorMessage?: string) {
    this.validate(value, errorMessage);
    this.value = value;
  }

  /**
   * Método abstracto para validar el valor
   */
  protected abstract validate(value: T, errorMessage?: string): void;

  /**
   * Obtiene el valor encapsulado
   */
  public getValue(): T {
    return this.value;
  }

  /**
   * Compara dos Value Objects por su valor
   */
  public equals(vo: ValueObject<T>): boolean {
    if (!vo) return false;
    return JSON.stringify(this.value) === JSON.stringify(vo.value);
  }

  /**
   * Lanza excepción de validación
   */
  protected throwValidationError(message: string): never {
    throw new ValidationException(message);
  }
}
