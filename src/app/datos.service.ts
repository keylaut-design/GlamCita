import { Injectable, signal } from '@angular/core';
import { AlmacenService } from './servicios/almacen.service';

export interface Cita {
  id: number;
  servicio: string;
  fecha: string;
  hora: string;
  tecnica: string;
  precio: number;
  /** false = guardada solo en el teléfono (pendiente de enviar al salón) */
  sincronizada?: boolean;
}

export interface Diseno {
  id: number;
  nombre: string;
  imagen: string;
  precio: number;
  favorito: boolean;
}

@Injectable({ providedIn: 'root' })
export class DatosService {
  servicios = [
    { nombre: 'Manicure clásico', icono: 'hand-left', duracion: '45 min', precio: 600 },
    { nombre: 'Uñas acrílicas', icono: 'sparkles', duracion: '1 h 30 min', precio: 1500 },
    { nombre: 'Gel semipermanente', icono: 'color-palette', duracion: '1 h', precio: 1000 },
    { nombre: 'Pedicure spa', icono: 'flower', duracion: '1 h', precio: 900 },
  ];

  private citasIniciales: Cita[] = [
    { id: 1, servicio: 'Gel semipermanente', fecha: 'Jue 26 nov', hora: '10:00 a. m.', tecnica: 'Ana', precio: 1000, sincronizada: true },
    { id: 2, servicio: 'Uñas acrílicas', fecha: 'Sáb 28 nov', hora: '2:30 p. m.', tecnica: 'Carla', precio: 1500, sincronizada: true },
    { id: 3, servicio: 'Pedicure spa', fecha: 'Mar 1 dic', hora: '4:00 p. m.', tecnica: 'Ana', precio: 900, sincronizada: true },
    { id: 4, servicio: 'Manicure clásico', fecha: 'Vie 4 dic', hora: '11:00 a. m.', tecnica: 'Luisa', precio: 600, sincronizada: true },
  ];

  /** Lista de citas como signal: la pantalla se actualiza sola cuando cambia. */
  private _citas = signal<Cita[]>(this.citasIniciales);
  get citas(): Cita[] { return this._citas(); }

  constructor(private almacen: AlmacenService) {}

  disenos: Diseno[] = [
    { id: 1, nombre: 'Mármol', imagen: 'assets/disenos/marmol.jpg', precio: 1500, favorito: false },
    { id: 2, nombre: 'Francesa', imagen: 'assets/disenos/francesa.jpg', precio: 1000, favorito: true },
    { id: 3, nombre: 'Baby boomer', imagen: 'assets/disenos/baby-boomer.jpg', precio: 1200, favorito: false },
  ];

  disenosExtra: Diseno[] = [
    { id: 4, nombre: 'Mano alzada', imagen: 'assets/disenos/mano-alzada.jpg', precio: 1800, favorito: false },
  ];

  promociones = [
    'Martes de gel: 15 % de descuento en semipermanente.',
    'Trae a una amiga y las dos reciben un diseño gratis.',
    'Pedicure + manicure por RD$1,300 este fin de semana.',
  ];

  private siguienteId = 5;

  /** Al abrir la app se cargan las citas guardadas en el teléfono (funciona sin internet). */
  async cargar() {
    const guardadas = await this.almacen.leer<Cita[] | null>('citas', null);
    if (guardadas) {
      this._citas.set(guardadas);
      this.siguienteId = Math.max(4, ...guardadas.map(c => c.id)) + 1;
    } else {
      await this.persistir();
    }
  }

  async nuevaCita(): Promise<Cita> {
    const c: Cita = { id: this.siguienteId++, servicio: 'Manicure clásico', fecha: 'Lun 7 dic', hora: '9:00 a. m.', tecnica: 'Carla', precio: 600, sincronizada: false };
    this._citas.update(lista => [...lista, c]);
    await this.persistir();
    return c;
  }

  async marcarSincronizada(id: number) {
    this._citas.update(lista => lista.map(c => (c.id === id ? { ...c, sincronizada: true } : c)));
    await this.persistir();
  }

  eliminarCita(id: number) {
    this._citas.update(lista => lista.filter(c => c.id !== id));
    this.persistir();
  }

  private persistir() {
    return this.almacen.guardar('citas', this._citas());
  }
}
