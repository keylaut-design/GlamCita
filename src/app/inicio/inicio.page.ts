import { ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController, RefresherCustomEvent } from '@ionic/angular/lazy';
import { DatosService } from '../datos.service';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
  standalone: false,
})
export class InicioPage {
  private indicePromo = 0;
  promo: string;

  constructor(public datos: DatosService, private toast: ToastController, private router: Router, private cdr: ChangeDetectorRef) {
    this.promo = this.datos.promociones[0];
  }

  get proxima() {
    return this.datos.citas[0];
  }

  // Pull-to-refresh: simula consultar el servidor y muestra otra promoción
  refrescar(event: RefresherCustomEvent) {
    setTimeout(() => {
      this.indicePromo = (this.indicePromo + 1) % this.datos.promociones.length;
      this.promo = this.datos.promociones[this.indicePromo];
      event.target.complete();
      this.cdr.markForCheck();
    }, 1500);
  }

  async agendar(servicio: string) {
    await this.mensaje(`Abriendo agenda para: ${servicio}`);
    this.router.navigate(['/citas']);
  }

  async mensaje(texto: string) {
    const t = await this.toast.create({ message: texto, duration: 1600, position: 'top', color: 'dark' });
    await t.present();
  }
}
