/**
 * Clase base para entidades de dominio.
 * Una entidad tiene identidad única (id).
 */
export abstract class Entity<T extends { id: unknown }> {
  protected props: T;

  constructor(props: T) {
    this.props = props;
  }

  protected abstract get id(): unknown;

  /**
   * Compara si dos entidades son iguales por su ID
   */
  public equals(entity: Entity<T>): boolean {
    if (!entity) return false;
    if (this === entity) return true;
    return this.id === entity.id;
  }

  /**
   * Convierte la entidad a objeto plano
   */
  abstract toPrimitives(): any;
}
