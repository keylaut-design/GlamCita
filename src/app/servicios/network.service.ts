import { Injectable, signal } from '@angular/core';
import { ConnectionStatus, Network } from '@capacitor/network';

/**
 * Detector de red de GlamCita.
 * Usa el plugin @capacitor/network para saber si el teléfono tiene conexión
 * y avisa en tiempo real cada vez que cambia (por ejemplo, al activar el modo avión).
 */
@Injectable({ providedIn: 'root' })
export class NetworkService {
  /** true = en línea, false = sin conexión. Es una signal para que la pantalla se actualice sola. */
  readonly enLinea = signal(true);
  /** Tipo de conexión que reporta el plugin: 'wifi', 'cellular', 'none' o 'unknown'. */
  readonly tipo = signal<string>('unknown');

  /** Funciones que otros servicios registran para enterarse de los cambios (por ejemplo, la sincronización). */
  private oyentes: ((enLinea: boolean) => void)[] = [];

  async iniciar() {
    // 1) Estado actual: se consulta una sola vez al abrir la app.
    const estado = await Network.getStatus();
    this.actualizar(estado);

    // 2) Cambios en tiempo real: el plugin llama a esta función cada vez que la conexión cambia.
    await Network.addListener('networkStatusChange', (nuevo: ConnectionStatus) => {
      const antes = this.enLinea();
      this.actualizar(nuevo);
      if (antes !== nuevo.connected) this.oyentes.forEach(f => f(nuevo.connected));
    });
  }

  alCambiar(funcion: (enLinea: boolean) => void) {
    this.oyentes.push(funcion);
  }

  private actualizar(estado: ConnectionStatus) {
    this.enLinea.set(estado.connected);
    this.tipo.set(estado.connectionType);
  }
}
