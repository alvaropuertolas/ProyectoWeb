# Memoria del proyecto

> Estado y decisiones del proyecto, para retomarlo sin contexto previo.

## Qué es
Página web de una sola página, con HTML, CSS y JavaScript nativos. Sin frameworks, sin `package.json` y sin proceso de compilación. Proyecto académico de Elisava.

## Tema
"Algoritmo vs. Voluntad: La batalla por mi atención". Un recorrido por el historial de YouTube para ver cuánto tiempo se pierde por el algoritmo, y la pregunta de investigación: "¿Consumo lo que yo decido buscar o lo que la página de inicio me sirve en bandeja?".

## Decisiones
- Mantener la estructura simple de la plantilla: HTML, CSS y JavaScript en archivos separados.
- Home de tres pantallas apiladas (portada, pregunta y play) con scroll vertical nativo y ajuste magnético, al estilo onegrain.world.
- Tras el play se entra en una sala 3D a pantalla completa con capítulos por año (2019–2025), raíl lateral clicable y cámara navegable (ratón y rueda/arrastre) que se imanta a cada capítulo al parar. Datos placeholder en construcción.
- En móvil, la sala usa safe areas; el permiso de giroscopio se pide al pulsar el play (iOS exige un gesto) y el arrastre táctil sigue funcionando siempre: mientras arrastras, manda el dedo y luego vuelve el giro.
- Entrada con las manchas formando el nombre; se disuelven y el contenido aparece. Se puede saltar y respeta `prefers-reduced-motion`.
- El ojo sigue el cursor y parpadea; al final se transforma en un play. Fondo con rejilla, capas de manchas, parallax, grano de película y cursor tipo lente.
- Scroll con imán por pantalla; las manchas orbitan el puntero y un clic sobre el ojo lo hace parpadear con sonido.
- Los datos están en construcción y solo se llega pulsando el play; con scroll no se pasa del play. Debajo hay una pista "click". La transición hace que las manchas salgan despedidas y den paso a la sala 3D; "volver"/Esc regresan al home.
- Sonido generado con Web Audio (pad grave y campanas): solo se activa con el botón, apagado por defecto. Tras probar el autoplay se descartó porque los navegadores lo bloquean.
- Cifras reales del Takeout orientadas a algoritmo vs voluntad; 2019–2022 reconstruidos y marcados. HUD de telemetría en mono y Kuronuri como segunda voz, que se pixela cuanto más manda el algoritmo; capítulo final "fin": esfera de 100 manchas (las 86 se hunden en un remolino, las 14 siguen al cursor y, si te quedas quieto, el remolino se las traga; al 100 %, "El algoritmo elige por ti." y vuelta a la portada; se probó un ojo y se descartó). La sala con TV se descartó el 2026-12-01 por caricaturesca, tras hablarlo con la profesora. Cada año tiene su mundo 3D y la cámara pierde control según el % de algoritmo; los datos de todos los años siguen el mismo hilo: vídeos, búsquedas y vídeos por búsqueda (2026-11-26). La portada pone la tesis como titular y el nombre como firma; la entrada sigue formando el nombre con manchas. 2019–2022 se muestran sin la etiqueta de reconstruidos por decisión del usuario.
- Paleta: fondo `#141415`, texto hueso y acento naranja `#ff5a36`.

- Al final, "Prueba con tus datos": el visitante suelta su carpeta de Takeout y la web se rehace con su nombre, sus años y su veredicto, todo en su navegador (2026-12-14). Por defecto, los datos de Alvaro.

## Estado
- El home está montado y pendiente de revisión visual en navegador.
- Sin tests y sin build: se comprueba abriendo `index.html` en el navegador.

## Pendientes
- Revisar el home en el navegador y ajustar velocidad, densidad y tamaño del ojo.
- Revisar el resultado en un móvil real y el rendimiento.
- Construir las páginas de datos con el export de YouTube.
