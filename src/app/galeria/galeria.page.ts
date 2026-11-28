import { ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { Gesture, GestureController, RefresherCustomEvent, ToastController } from '@ionic/angular/lazy';
import { DatosService, Diseno } from '../datos.service';

@Component({
  selector: 'app-galeria',
  templateUrl: './galeria.page.html',
  styleUrls: ['./galeria.page.scss'],
  standalone: false,
})
export class GaleriaPage implements OnDestroy {
  seleccionado: Diseno | null = null;
  soloFavoritos = false;
  escala = 1;
  private escalaInicial = 1;
  private distanciaInicial = 0;
  private x = 0;
  private y = 0;
  private gestoPan?: Gesture;
  private ultimoToque = 0;
  private quitarEventos?: () => void;

  constructor(public datos: DatosService, private gestureCtrl: GestureController, private toastCtrl: ToastController, private cdr: ChangeDetectorRef) {}

  get visibles() {
    return this.soloFavoritos ? this.datos.disenos.filter(d => d.favorito) : this.datos.disenos;
  }

  abrir(d: Diseno) {
    this.escala = 1; this.x = 0; this.y = 0;
    this.seleccionado = d;
  }

  cerrar() {
    this.seleccionado = null;
    this.gestoPan?.destroy();
    this.quitarEventos?.();
  }

  // GESTO 3: Pinch/Zoom sobre la imagen del diseño.
  // GestureController de Ionic no entrega el factor de escala (ev.scale), así que el pellizco
  // se calcula con la distancia entre los dos dedos (touch events) y el arrastre con GestureController.
  activarZoom() {
    const visor = document.getElementById('visor') as HTMLElement;
    const img = document.getElementById('imagen-zoom') as HTMLElement;
    if (!visor || !img) return;

    const distancia = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

    const inicio = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        this.distanciaInicial = distancia(e.touches);
        this.escalaInicial = this.escala;
      } else if (e.touches.length === 1) {
        const ahora = Date.now();
        if (ahora - this.ultimoToque < 300) { this.escala = 1; this.x = 0; this.y = 0; this.aplicar(img); }
        this.ultimoToque = ahora;
      }
    };
    const mover = (e: TouchEvent) => {
      if (e.touches.length === 2 && this.distanciaInicial > 0) {
        e.preventDefault();
        const nueva = this.escalaInicial * (distancia(e.touches) / this.distanciaInicial);
        this.escala = Math.max(1, Math.min(nueva, 5));
        this.aplicar(img);
      }
    };
    const fin = (e: TouchEvent) => { if (e.touches.length < 2) this.distanciaInicial = 0; };
    // En computadora: Ctrl + rueda del mouse también hace zoom (útil para probar en el navegador)
    const rueda = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      this.escala = Math.max(1, Math.min(this.escala * (e.deltaY < 0 ? 1.1 : 0.9), 5));
      this.aplicar(img);
    };

    visor.addEventListener('touchstart', inicio, { passive: true });
    visor.addEventListener('touchmove', mover, { passive: false });
    visor.addEventListener('touchend', fin);
    visor.addEventListener('wheel', rueda, { passive: false });
    this.quitarEventos = () => {
      visor.removeEventListener('touchstart', inicio);
      visor.removeEventListener('touchmove', mover);
      visor.removeEventListener('touchend', fin);
      visor.removeEventListener('wheel', rueda);
    };

    // Arrastre (pan) con GestureController cuando la imagen está ampliada
    let baseX = 0, baseY = 0;
    this.gestoPan = this.gestureCtrl.create({
      el: visor,
      gestureName: 'pan-imagen',
      threshold: 5,
      onStart: () => { baseX = this.x; baseY = this.y; },
      onMove: ev => {
        if (this.escala > 1 && this.distanciaInicial === 0) {
          this.x = baseX + ev.deltaX; this.y = baseY + ev.deltaY;
          this.aplicar(img);
        }
      },
    });
    this.gestoPan.enable();
  }

  private aplicar(img: HTMLElement) {
    img.style.transform = `translate(${this.x}px, ${this.y}px) scale(${this.escala})`;
    this.cdr.markForCheck();
  }

  favorito() {
    if (!this.seleccionado) return;
    this.seleccionado.favorito = !this.seleccionado.favorito;
    this.mensaje(this.seleccionado.favorito ? 'Agregado a favoritos' : 'Quitado de favoritos');
  }

  alternarFavoritos() {
    this.soloFavoritos = !this.soloFavoritos;
    this.mensaje(this.soloFavoritos ? 'Mostrando solo favoritos' : 'Mostrando todos los diseños');
  }

  // GESTO 2: Pull-to-refresh: agrega los diseños nuevos de la semana
  cargarNuevos(event: RefresherCustomEvent) {
    setTimeout(() => {
      const nuevo = this.datos.disenosExtra.shift();
      if (nuevo) { this.datos.disenos.unshift(nuevo); this.mensaje(`Nuevo diseño: ${nuevo.nombre}`); }
      else this.mensaje('Ya tienes todos los diseños de la semana');
      event.target.complete();
      this.cdr.markForCheck();
    }, 1500);
  }

  async mensaje(texto: string) {
    const t = await this.toastCtrl.create({ message: texto, duration: 1500, position: 'top', color: 'dark' });
    await t.present();
  }

  ngOnDestroy() { this.cerrar(); }
}
