import { Component } from '@angular/core';
import { addIcons } from 'ionicons';
import { cloudDoneOutline, cloudOffline, cloudOfflineOutline, cloudUploadOutline, wifi } from 'ionicons/icons';
import { DatosService } from './datos.service';
import { NetworkService } from './servicios/network.service';
import { SincronizacionService } from './servicios/sincronizacion.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  protected readonly appPages: { title: string; url: string; icon: string; badge?: () => number }[];

  constructor(private datos: DatosService, red: NetworkService, sync: SincronizacionService) {
    // Al abrir la app: primero arranca el detector de red y luego el modo offline/sincronización
    red.iniciar().then(() => sync.iniciar());
    // Íconos del modo offline registrados dentro de la app: así se ven aunque no haya internet
    addIcons({ 'cloud-offline': cloudOffline, 'cloud-offline-outline': cloudOfflineOutline, 'cloud-upload-outline': cloudUploadOutline, 'cloud-done-outline': cloudDoneOutline, wifi });
    this.appPages = [
      { title: 'Inicio', url: '/inicio', icon: 'home-outline' },
      { title: 'Mis citas', url: '/citas', icon: 'calendar-outline', badge: () => this.datos.citas.length },
      { title: 'Galería de diseños', url: '/galeria', icon: 'images-outline' },
    ];
  }
}
