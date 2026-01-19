import { AggregateRoot as NestAggregateRoot } from '@nestjs/cqrs';

/**
 * Clase base para todos los Aggregate Roots.
 * Extiende de NestJS CQRS para manejo de eventos.
 */
export abstract class AggregateRoot extends NestAggregateRoot {
  /**
   * Publica un evento de dominio
   */
  protected publishEvent(event: any): void {
    this.apply(event);
  }
}
