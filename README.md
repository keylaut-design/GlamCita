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


## Semana 4: Conectividad y modo offline

- **Detector de red** (`src/app/servicios/network.service.ts`): usa `@capacitor/network` con `Network.getStatus()` y el evento `networkStatusChange` para saber en tiempo real si hay conexión.
- **Indicador visual** (`src/app/estado-red/`): muestra "En línea", "Sin conexión" o "Sincronizando..." en todas las pantallas.
- **Almacenamiento local** (`src/app/servicios/almacen.service.ts`): guarda las citas con `@ionic/storage`, así no se pierden sin internet ni al cerrar la app.
- **Sincronización** (`src/app/servicios/sincronizacion.service.ts`): las citas creadas sin conexión quedan como "Pendiente de sincronizar" y se envían solas cuando vuelve la red. También se puede sincronizar deslizando hacia abajo en Mis citas.
- Los precios se muestran en pesos dominicanos (RD$) y la galería usa fotos reales de diseños.

Dependencias nuevas: `npm install @capacitor/network @ionic/storage`
