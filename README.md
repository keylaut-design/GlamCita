# GlamCita

App de citas para un salón de uñas, hecha con Ionic y Angular para la asignatura Programación de Dispositivos Móviles (UAPA).

## Pantallas

- Inicio: próxima cita, promoción del día, servicios y accesos rápidos.
- Mis citas: lista de citas. Se pueden eliminar deslizando y tienen menú al mantener presionado.
- Galería de diseños: fotos de diseños con zoom y favoritos.

## Gestos

| Gesto | Pantalla | Cómo lo hice |
|---|---|---|
| Swipe para eliminar | Mis citas | ion-item-sliding |
| Pull-to-refresh | Inicio, Mis citas y Galería | ion-refresher |
| Pinch / zoom | Galería (vista ampliada) | touch events y GestureController |
| Long-press | Mis citas | pointer events y ActionSheetController |

## Menú

Menú lateral con ion-menu (logo, nombre e iconos). En tablet o computadora queda fijo con ion-split-pane.

## Cómo correrla

```
npm install
ionic serve
```

Keila Maciel Ulloa Tavarez, 100064171
