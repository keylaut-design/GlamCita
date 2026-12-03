import { Component } from '@angular/core';
import { NetworkService } from '../servicios/network.service';
import { SincronizacionService } from '../servicios/sincronizacion.service';

/** Indicador visual del estado de la red: se ve en todas las pantallas. */
@Component({
  selector: 'app-estado-red',
  standalone: false,
  template: `
    <div class="estado" [class.offline]="!red.enLinea()" [class.sync]="sync.sincronizando()">
      @if (sync.sincronizando()) {
        <ion-spinner name="dots"></ion-spinner> Sincronizando...
      } @else if (red.enLinea()) {
        <ion-icon name="wifi"></ion-icon> En línea
      } @else {
        <ion-icon name="cloud-offline"></ion-icon> Sin conexión
      }
    </div>
  `,
  styles: [`
    .estado{position:fixed;left:16px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:9999;
      display:flex;align-items:center;gap:6px;padding:6px 14px;border-radius:20px;font:600 13px/1 Roboto,Arial,sans-serif;
      background:#2e7d32;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.25);transition:background .3s}
    .estado.offline{background:#c62828}
    .estado.sync{background:#f9a825;color:#222}
    ion-icon{font-size:16px} ion-spinner{width:18px;height:14px;color:inherit}
  `],
})
export class EstadoRedComponent {
  constructor(public red: NetworkService, public sync: SincronizacionService) {}
}
