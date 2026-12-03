import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage';

/**
 * Almacenamiento local con @ionic/storage.
 * En el teléfono guarda en IndexedDB/SQLite, así los datos no se pierden aunque no haya internet
 * o se cierre la app.
 */
@Injectable({ providedIn: 'root' })
export class AlmacenService {
  private storage = new Storage({ name: 'glamcita' });
  private listo: Promise<Storage>;

  constructor() {
    this.listo = this.storage.create();
  }

  async leer<T>(clave: string, porDefecto: T): Promise<T> {
    const s = await this.listo;
    const valor = await s.get(clave);
    return valor ?? porDefecto;
  }

  async guardar<T>(clave: string, valor: T): Promise<void> {
    const s = await this.listo;
    await s.set(clave, valor);
  }
}
