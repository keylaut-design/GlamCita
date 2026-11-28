import { Component } from '@angular/core';
import { DatosService } from './datos.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  protected readonly appPages: { title: string; url: string; icon: string; badge?: () => number }[];

  constructor(private datos: DatosService) {
    this.appPages = [
      { title: 'Inicio', url: '/inicio', icon: 'home-outline' },
      { title: 'Mis citas', url: '/citas', icon: 'calendar-outline', badge: () => this.datos.citas.length },
      { title: 'Galería de diseños', url: '/galeria', icon: 'images-outline' },
    ];
  }
}
