import { ChangeDetectorRef, Component, ElementRef, OnDestroy } from '@angular/core';
import { ActionSheetController, IonItemSliding, RefresherCustomEvent, ToastController } from '@ionic/angular/lazy';
import { Cita, DatosService } from '../datos.service';
import { NetworkService } from '../servicios/network.service';
import { SincronizacionService } from '../servicios/sincronizacion.service';

@Component({
  selector: 'app-citas',
  templateUrl: './citas.page.html',
  styleUrls: ['./citas.page.scss'],
  standalone: false,
})
export class CitasPage implements OnDestroy {
  private limpiezas: (() => void)[] = [];
  private temporizador: any;

  constructor(
    public datos: DatosService,
    private actionSheetCtrl: ActionSheetController,
    private toastCtrl: ToastController,
    private host: ElementRef,
    private cdr: ChangeDetectorRef,
    public red: NetworkService,
    private sync: SincronizacionService,
  ) {}

  ionViewDidEnter() {
    this.activarLongPress();
  }

  // GESTO 4: Long-press (mantener presionado 800 ms sin mover el dedo)
  // Primer intento: GestureController con threshold 0. Problema: ese gesto "captura" el toque
  // y bloqueaba el swipe de ion-item-sliding. Solución: escuchar los pointer events del elemento,
  // que no capturan el gesto y conviven con el swipe.
  private activarLongPress() {
    this.limpiezas.forEach(f => f());
    this.limpiezas = [];
    const items: HTMLElement[] = Array.from(this.host.nativeElement.querySelectorAll('ion-item.cita'));
    items.forEach(el => {
      const id = Number(el.dataset['cita']);
      let x0 = 0, y0 = 0;
      const abajo = (e: PointerEvent) => {
        x0 = e.clientX; y0 = e.clientY;
        el.classList.add('presionando');
        this.temporizador = setTimeout(() => {
          el.classList.remove('presionando');
          const cita = this.datos.citas.find(c => c.id === id);
          if (cita) this.menuContextual(cita);
        }, 800);
      };
      const mover = (e: PointerEvent) => {
        // si el dedo se mueve más de 10 px ya no es long-press (puede ser un swipe)
        if (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10) this.cancelarLongPress(el);
      };
      const fin = () => this.cancelarLongPress(el);
      el.addEventListener('pointerdown', abajo);
      el.addEventListener('pointermove', mover);
      el.addEventListener('pointerup', fin);
      el.addEventListener('pointercancel', fin);
      el.addEventListener('contextmenu', e => e.preventDefault());
      this.limpiezas.push(() => {
        el.removeEventListener('pointerdown', abajo);
        el.removeEventListener('pointermove', mover);
        el.removeEventListener('pointerup', fin);
        el.removeEventListener('pointercancel', fin);
      });
    });
  }

  private cancelarLongPress(el: HTMLElement) {
    clearTimeout(this.temporizador);
    el.classList.remove('presionando');
  }

  // Menú contextual que aparece con el long-press
  async menuContextual(cita: Cita) {
    const sheet = await this.actionSheetCtrl.create({
      header: `${cita.servicio} · ${cita.fecha}`,
      buttons: [
        { text: 'Reprogramar', icon: 'time-outline', handler: () => { this.reprogramar(cita); } },
        { text: 'Escribir a la técnica', icon: 'chatbubble-ellipses-outline', handler: () => { this.mensaje(`Abriendo chat con ${cita.tecnica}...`); } },
        { text: 'Cancelar cita', icon: 'trash-outline', role: 'destructive', handler: () => { this.eliminar(cita.id); } },
        { text: 'Cerrar', role: 'cancel' },
      ],
    });
    await sheet.present();
  }

  // GESTO 1: Swipe para eliminar
  eliminar(id: number) {
    this.datos.eliminarCita(id);
    this.cdr.markForCheck(); // la app es zoneless: avisamos a Angular que cambió la lista
    this.mensaje('Cita eliminada');
    setTimeout(() => this.activarLongPress(), 100);
  }

  reprogramar(cita: Cita, sliding?: IonItemSliding) {
    sliding?.close();
    this.mensaje(`Elige un nuevo horario para ${cita.servicio}`);
  }

  // GESTO 2: Pull-to-refresh
  // Pull-to-refresh: sincronización manual (además de la automática al reconectar)
  async sincronizar(event: RefresherCustomEvent) {
    if (!this.red.enLinea()) {
      this.mensaje('Sin conexión: tus citas siguen guardadas en el teléfono');
    } else if (!(await this.sync.sincronizar())) {
      this.mensaje('Todo está al día');
    }
    event.target.complete();
  }

  // Agendar: con o sin internet. Sin conexión la cita queda guardada en el teléfono como pendiente.
  async agregar() {
    await this.sync.agendar();
    setTimeout(() => this.activarLongPress(), 100);
  }

  async mensaje(texto: string) {
    const t = await this.toastCtrl.create({ message: texto, duration: 1600, position: 'top', color: 'dark' });
    await t.present();
  }

  ngOnDestroy() {
    this.limpiezas.forEach(f => f());
  }
}
