import { Injectable, signal } from '@angular/core';
import { ToastController } from '@ionic/angular/lazy';
import { Cita, DatosService } from '../datos.service';
import { AlmacenService } from './almacen.service';
import { NetworkService } from './network.service';

/**
 * Modo offline + sincronización.
 * - Si no hay conexión, la cita se guarda en el teléfono con @ionic/storage y queda "pendiente".
 * - Cuando vuelve la conexión, se envían solas al servidor del salón y se marcan como sincronizadas.
 *
 * Nota: el servidor del salón está simulado (guarda en otra clave del almacenamiento y tarda 1.2 s),
 * porque la práctica se enfoca en el módulo de conectividad de la app.
 */
@Injectable({ providedIn: 'root' })
export class SincronizacionService {
  readonly sincronizando = signal(false);

  constructor(
    private red: NetworkService,
    private almacen: AlmacenService,
    private datos: DatosService,
    private toastCtrl: ToastController,
  ) {}

  async iniciar() {
    // Precarga el componente de avisos (toast) para que funcione aunque se pierda la conexión
    await this.toastCtrl.create({ message: '' });
    await this.datos.cargar();
    // Cuando cambia la red: si volvió la conexión, sincronizamos automáticamente.
    this.red.alCambiar(async enLinea => {
      if (enLinea) {
        await this.aviso('Conexión recuperada. Sincronizando tus citas...', 'success');
        await this.sincronizar();
      } else {
        await this.aviso('Estás sin conexión, tus datos se guardarán localmente', 'warning');
      }
    });
    if (this.red.enLinea()) await this.sincronizar();
  }

  /** Agendar una cita: siempre se guarda primero en el teléfono (offline-first). */
  async agendar(): Promise<Cita> {
    const cita = await this.datos.nuevaCita(); // se guarda en storage con sincronizada = false
    if (this.red.enLinea()) {
      await this.sincronizar();
    } else {
      await this.aviso('Estás sin conexión, tus datos se guardarán localmente', 'warning');
    }
    return cita;
  }

  /** Envía al servidor todas las citas pendientes. */
  async sincronizar(): Promise<number> {
    const pendientes = this.datos.citas.filter(c => !c.sincronizada);
    if (!pendientes.length || !this.red.enLinea() || this.sincronizando()) return 0;
    this.sincronizando.set(true);
    try {
      for (const cita of pendientes) {
        await this.enviarAlServidor(cita);
        await this.datos.marcarSincronizada(cita.id);
      }
      await this.aviso(`${pendientes.length} cita(s) sincronizada(s) con el salón`, 'success');
      return pendientes.length;
    } catch {
      await this.aviso('No se pudo sincronizar. Se intentará de nuevo al reconectar.', 'danger');
      return 0;
    } finally {
      this.sincronizando.set(false);
    }
  }

  /** Servidor simulado: espera 1.2 s y guarda la cita en la "base de datos del salón". */
  private async enviarAlServidor(cita: Cita) {
    await new Promise(r => setTimeout(r, 1200));
    if (!this.red.enLinea()) throw new Error('Se perdió la conexión');
    const servidor = await this.almacen.leer<Cita[]>('servidor_citas', []);
    servidor.push({ ...cita, sincronizada: true });
    await this.almacen.guardar('servidor_citas', servidor);
  }

  private async aviso(texto: string, color: string) {
    const t = await this.toastCtrl.create({ message: texto, duration: 2200, position: 'top', color });
    await t.present();
  }
}
