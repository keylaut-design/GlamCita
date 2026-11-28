import { Injectable } from '@angular/core';

export interface Cita {
  id: number;
  servicio: string;
  fecha: string;
  hora: string;
  tecnica: string;
  precio: number;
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
    { nombre: 'Manicure clásico', icono: 'hand-left', duracion: '45 min', precio: 10 },
    { nombre: 'Uñas acrílicas', icono: 'sparkles', duracion: '1 h 30 min', precio: 25 },
    { nombre: 'Gel semipermanente', icono: 'color-palette', duracion: '1 h', precio: 18 },
    { nombre: 'Pedicure spa', icono: 'flower', duracion: '1 h', precio: 15 },
  ];

  citas: Cita[] = [
    { id: 1, servicio: 'Gel semipermanente', fecha: 'Jue 26 nov', hora: '10:00 a. m.', tecnica: 'Ana', precio: 18 },
    { id: 2, servicio: 'Uñas acrílicas', fecha: 'Sáb 28 nov', hora: '2:30 p. m.', tecnica: 'Carla', precio: 25 },
    { id: 3, servicio: 'Pedicure spa', fecha: 'Mar 1 dic', hora: '4:00 p. m.', tecnica: 'Ana', precio: 15 },
    { id: 4, servicio: 'Manicure clásico', fecha: 'Vie 4 dic', hora: '11:00 a. m.', tecnica: 'Luisa', precio: 10 },
  ];

  disenos: Diseno[] = [
    { id: 1, nombre: 'Francesa clásica', imagen: 'assets/disenos/d1.svg', precio: 20, favorito: false },
    { id: 2, nombre: 'Rosa con brillo', imagen: 'assets/disenos/d2.svg', precio: 22, favorito: true },
    { id: 3, nombre: 'Ombré atardecer', imagen: 'assets/disenos/d3.svg', precio: 24, favorito: false },
    { id: 4, nombre: 'Floral primavera', imagen: 'assets/disenos/d4.svg', precio: 26, favorito: false },
  ];

  disenosExtra: Diseno[] = [
    { id: 5, nombre: 'Mármol elegante', imagen: 'assets/disenos/d5.svg', precio: 28, favorito: false },
    { id: 6, nombre: 'Negro y dorado', imagen: 'assets/disenos/d6.svg', precio: 30, favorito: false },
  ];

  promociones = [
    'Martes de gel: 15 % de descuento en semipermanente.',
    'Trae a una amiga y las dos reciben un diseño gratis.',
    'Pedicure + manicure por US$22 este fin de semana.',
  ];

  private siguienteId = 5;

  nuevaCita(): Cita {
    const c: Cita = { id: this.siguienteId++, servicio: 'Manicure clásico', fecha: 'Lun 7 dic', hora: '9:00 a. m.', tecnica: 'Carla', precio: 10 };
    this.citas.push(c);
    return c;
  }

  eliminarCita(id: number) {
    this.citas = this.citas.filter(c => c.id !== id);
  }
}
