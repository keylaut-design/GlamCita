# GlamCita 💅

App de citas para salón de uñas hecha con **Ionic 9 + Angular 22** (Programación de Dispositivos Móviles, Semana 3 — UAPA).

## Pantallas
- **Inicio:** próxima cita, promoción del día, servicios y accesos rápidos.
- **Mis citas:** lista de citas con swipe para eliminar y menú contextual con long-press.
- **Galería de diseños:** tarjetas de diseños, zoom con dos dedos y favoritos.

## Gestos
| Gesto | Dónde | Componente |
|---|---|---|
| Swipe para eliminar | Mis citas | `ion-item-sliding` |
| Pull-to-refresh | Inicio, Mis citas, Galería | `ion-refresher` |
| Pinch / zoom | Visor de diseño | touch events + `GestureController` |
| Long-press | Mis citas | pointer events + `ActionSheetController` |

## Menú
`ion-menu` con logo, nombre e iconos, dentro de `ion-split-pane` (fijo en tablet/computadora).

## Cómo ejecutarla
```bash
npm install
ionic serve
```


**Autora:** Keila Maciel Ulloa Tavarez — 100064171
