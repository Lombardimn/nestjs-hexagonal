import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

/**
 * Servicio de dominio para encriptar y comparar contraseñas.
 */
@Injectable()
export class PasswordService {
  private readonly saltRounds = 10;

  /**
   * Encripta una contraseña usando bcrypt
   */
  async encrypt(password: string): Promise<string> {
    return await bcrypt.hash(password, this.saltRounds);
  }

  /**
   * Compara una contraseña plana con su hash
   */
  async compare(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
  }
}
