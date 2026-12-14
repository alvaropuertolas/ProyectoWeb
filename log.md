# Registro de cambios (log)

Cambios relevantes del proyecto, del más reciente al más antiguo.

## Cuándo añadir una entrada
- Cambia el contenido o el comportamiento de la web.
- Se añade, elimina o reorganiza un archivo.
- Se corrige un error.
- Cambia el diseño, la accesibilidad o la compatibilidad.
- Se toma o cambia una decisión técnica.

No hace falta registrar retoques tipográficos ni cambios automáticos. Agrupa los cambios pequeños relacionados en una sola entrada.

## Formato

```markdown
## AAAA-MM-DD — Título breve
- **Cambios:** qué se ha añadido, modificado o corregido.
- **Motivo:** para qué se hizo.
- **Verificación:** cómo se comprobó.
- **Pendientes:** solo si hay.
```

Reglas:
1. La entrada nueva va arriba, justo debajo de estas instrucciones.
2. Fecha en formato ISO (`AAAA-MM-DD`).
3. Incluye `log.md` en el mismo commit que el cambio.
4. No apuntes como completado algo que no se ha verificado.

---

## 2026-12-15 — La "p" del titular ya no sale recortada al abrir
- **Cambios:** la caja del titular se amplía (padding arriba, abajo y a la izquierda) y se compensa con márgenes negativos, para que la cola de la "p" y los remates de la cursiva queden dentro sin mover el texto.
- **Motivo:** con interlineado 0,9 la cola de la "p" de "por" sobresalía de la caja; durante el fundido de entrada de la portada Safari la pinta en una capa del tamaño de la caja y la recortaba en plano. Se arreglaba sola al cambiar de pantalla o al rato, cuando Safari volvía a pintar.
- **Verificación:** medido en Safari: antes la caja acababa en 390 px y el texto en 406; ahora la caja va de 175 a 422 px y el texto sigue en 180–406 px, con el pie en el mismo sitio.

## 2026-12-15 — Titular de portada sin cortes y título de la pestaña
- **Cambios:** el tamaño del titular "La batalla por mi atención." también se limita al ancho de su caja (`min(10.5vw, 13.5cqi)`, con `container-type` en la portada) y lleva margen derecho para la cursiva. La pestaña se llama "La batalla por mi atención" (sin el nombre).
- **Motivo:** mientras Kuronuri carga se ve Georgia, más ancha, y a 375 px y 320 px la línea "por mi atención." se salía y se cortaba; el usuario lo veía "a veces". El nombre en la pestaña chocaba al ver los datos de otra persona.
- **Verificación:** medido en Safari a 375 px con Kuronuri (318 de 330 px) y con Georgia forzada (cabe); en ordenador el tamaño no cambia (107 px a 1.024 px).

## 2026-12-14 — Arreglos de la revisión a fondo y fin del scroll-snap en ordenador
- **Cambios:** revisión con tres revisores (Safari, interacción, datos); se contrastaron y arreglaron 16 hallazgos. Safari: en ordenador fuera `scroll-snap-type` (el imán por pantalla lo hace `script.js` con un scroll suave al dejar de desplazarse); en pantallas táctiles sigue el de CSS. Interacción: el "dentro del panel" mira la caja del panel y solo si tiene scroll; las teclas de scroll se bloquean en fase de captura; se puede ampliar con dos dedos; la sala y el sonido quedan inertes con el panel abierto y el foco vuelve al cerrar; se puede soltar la carpeta en cualquier parte del panel; un archivo que no se deja abrir se salta; nunca falla en silencio; el botón "Prueba con tus datos" no se puede pulsar cuando no se ve. Datos: solo se leen HTML/JSON que contienen `youtube.com` (Takeout de todos los productos); fechas en sueco/danés, polaco, turco y ruso, y aviso propio si el idioma no se reconoce; un año de pocos días (exportar a primeros de enero) no es capítulo ni veredicto; sin búsquedas se muestra "—" y no se dice "busqué"; el JSON no cuenta YouTube Music (como el HTML); un CSV con columna URL (suscripciones) nunca da el nombre; una carga fallida borra la anterior; en móvil, un JSON de más de 80 MB pide exportar en HTML.
- **Motivo:** dejar la función lista para cualquier navegador y dispositivo antes de publicarla.
- **Verificación:** pruebas en Node (fechas en 11 idiomas, CSV, años cortos, sin búsquedas, JSON ajeno, YouTube Music, fechas ilegibles, tope de JSON, los dos Takeout reales). En Safari: sin snap de CSS en ordenador, imán por JS (62 % → 2.ª pantalla, 180 % → 3.ª), botón invisible no pulsable, rueda y teclas bloqueadas con el panel abierto, soltar sobre el título, flujo completo y vuelta de la sala, sin errores. El usuario probó en su Safari con el servidor sin caché y no hubo más caídas. Sin probar en Chrome, Firefox ni móviles reales.

## 2026-12-14 — Caída de Safari al cargar datos: era el bloqueo de scroll
- **Cambios:** fuera `overflow: hidden` de `body.is-intro` y `body.room-mode`. El scroll se bloquea ahora desde `script.js` (rueda, arrastre táctil y teclas de scroll, con `passive: false`), sin tocar la barra de scroll de la página; dentro del panel de datos el scroll sigue funcionando y no pasa a la página (`overscroll-behavior: contain`). El panel tiene un solo botón, "Elegir carpeta"; en móviles sin selector de carpetas, el mismo botón pasa a "Elegir archivos".
- **Motivo:** 9 informes de fallo de macOS (`com.apple.WebKit.WebContent`, 22:58–23:15) muestran que Safari se caía en `WebCore::ScrollAnimationMomentum::updateScrollExtents()` al volver a añadir la barra de scroll (salir de la sala con "Ver mi historial") o al cambiar el tamaño de la ventana, con la inercia del trackpad en marcha. Es un fallo de WebKit que la web provocaba al quitar y devolver la barra; no tenía que ver con el tamaño de los datos. No pasaba en el preview de VS Code (Chromium) ni en las pruebas automáticas (sin trackpad).
- **Verificación:** en Safari, la página mantiene el mismo `overflow` y altura (1.923 px) en entrada, portada, sala, panel y vuelta; la rueda se frena donde debe (sala, panel fuera, entrada repetida) y mueve la cámara en la sala; flujo completo con datos sin errores. No se ha podido reproducir la inercia del trackpad de forma automática: falta la prueba del usuario.

## 2026-12-14 — Revisión de "Prueba con tus datos"
- **Cambios:** `datos.js`: el rango de tildes pasa a escapes visibles; el HTML ya no tiene tope de tamaño (se lee por trozos) y el JSON mantiene el de 400 MB. `script.js`: con 95 % o más de algoritmo la frase dice "Casi todos los vídeos llegaron solos: el 97 %" en lugar de "10 de cada diez"; con "reducir movimiento" activado, al cargar datos también se vuelve arriba. `index.html`: icono vacío para evitar el 404 de `favicon.ico`.
- **Motivo:** revisión pedida por el usuario para evitar fallos.
- **Verificación:** pruebas en Node del lector (fechas en 7 idiomas, nombre del canal en 20 órdenes aleatorios, JSON en inglés con anuncios y duplicados, Takeout real de 69.000 registros y de 125.000 por trozos): todas pasan. En Safari (localhost): datos por defecto en los 7 años y veredicto 86 %; JSON de un solo año con 97 % → sala "2025 · fin", frase correcta, 3 blancas, nombre largo ajustado; Takeout sin canal ni búsquedas → "tu canal" y 0 búsquedas. Sin errores en consola. No se ha probado el arrastre real de carpeta (no se puede automatizar), ni en Chrome/Firefox, ni en móvil real. El preview de VS Code no permite elegir ni arrastrar archivos: hay que usar un navegador.

## 2026-12-14 — Nombre del canal: ya no sale una suscripción
- **Cambios:** `datos.js` solo toma el nombre de un CSV de una única fila y da prioridad a `canal.csv` / `channel.csv`.
- **Motivo:** `suscripciones.csv` tiene las mismas columnas (ID y título del canal) y, según el orden en que el navegador entregaba los archivos, salía el nombre de un youtuber suscrito.
- **Verificación:** en Node, con los 14 CSV del Takeout de prueba en 20 órdenes aleatorios, el nombre sale siempre de `canal.csv`; un CSV de suscripciones da `null`. Las pruebas anteriores siguen pasando.

## 2026-12-14 — Los datos nuevos se aplican al pulsar "Ver mi historial"
- **Cambios:** al terminar de leer el Takeout ya no se aplican los datos solos: el panel dice "Listo" y muestra el botón "Ver mi historial →". Al pulsarlo se para el veredicto, se cierra la sala, se cambian los datos y empieza la entrada con el nombre del canal.
- **Motivo:** cargar los datos con la esfera en marcha la reconstruía por detrás; con un % de algoritmo más alto (98 %, 2 blancas) el remolino ya había "comido" de más, saltaba el final naranja y la web volvía a la portada: parecía que se rompía.
- **Verificación:** Safari (localhost) con el Takeout de 134 MB, cargado tras dejar que el remolino se tragara 4 blancas: nada cambia por detrás; con el botón, portada con su nombre y "2020 — 2026", sala con 7 años y veredicto 98 % sin final automático. Sin errores en consola.

## 2026-12-14 — Historiales grandes sin recargar la página
- **Cambios:** `datos.js` lee los HTML de más de 4 MB por trozos (con `TextDecoder` en modo stream, que no rompe tildes entre trozos) en lugar de cargarlos enteros, y guarda cada enlace como una huella numérica en vez de una copia del texto. La barra de estado avanza por porcentaje.
- **Motivo:** con un Takeout de 134 MB (historial de reproducciones de 103 MB) la página se "reiniciaba": un navegador con poca memoria, sobre todo Safari en iPhone, recarga la pestaña al leer el archivo de golpe.
- **Verificación:** en Node con archivos como Blob, mismas cifras que antes en los dos Takeout (el de 134 MB usa ~20 MB de memoria en vez de cientos). En Safari con ese Takeout: progreso 0–100 %, sin recarga, datos aplicados. Sin probar en un iPhone real.

## 2026-12-14 — Prueba con tus datos (Takeout del visitante)
- **Cambios:** en el veredicto, botón "Prueba con tus datos" que abre un panel con 5 pasos para descargar el Takeout de YouTube y un recuadro para soltar la carpeta descomprimida (o elegir carpeta / archivos; en móvil solo archivos). Nuevo `datos.js` que lee el historial en el navegador sin subir nada: HTML o JSON, independiente del idioma (vídeo o búsqueda por el enlace, anuncios por su sección de detalles, fechas en es, en, ca, fr, pt, it, de, nl y formatos numéricos/asiáticos) y el nombre del canal del CSV del canal. Calcula por año vídeos, búsquedas, vídeos por búsqueda, % de algoritmo (mismo criterio: sin búsqueda en los 2 min previos), media diaria, récord y horas punta. `script.js` pasa a datos variables (`DATA`, `HOURS`, `NAME`, `EVENTS`, rango de algoritmo): con un Takeout cargado, la sala tiene solo los años reales del visitante (hasta 7, con los mismos mundos repartidos), frases generadas con sus cifras, su nombre en la entrada y en la portada, y su veredicto con tantas blancas como % eligió; luego la web vuelve a empezar con la entrada formando su nombre. Sin cargar nada, la web sigue con los datos de Alvaro.
- **Motivo:** el usuario quiere que cualquiera pueda ver su propio historial al final, con instrucciones y lo más compatible posible.
- **Verificación:** `datos.js` probado en Node con el Takeout real (2024: 83 %, 2025: 86 %, récord 223; vídeos ±0,4 %, los borrados no llevan enlace) y fechas en 7 idiomas. En Safari: Takeout de prueba en inglés cargado por "Elegir archivos" → nombre "Test Channel" en la entrada y el HUD, sala 2024–2025 con 70 % y 85 %, veredicto 85 %; panel revisado a 390 px. Sin probar con el arrastre real de una carpeta ni en un móvil real.

## 2026-12-12 — Remolino más grande
- **Cambios:** en el veredicto, las 86 naranjas tienen el mismo tamaño que las blancas (antes se encogían al hundirse) y el remolino gira en un radio de 110–240 en lugar de 40–95; el resplandor de detrás crece en proporción.
- **Motivo:** la profesora lo veía pequeño y poco vistoso.
- **Verificación:** Safari escritorio: el remolino ocupa el centro de la pantalla con formas del mismo tamaño que las blancas; sin errores en consola.

## 2026-12-01 — Absorción cada 2 s
- **Cambios:** el remolino traga una forma cada ~2 s (antes ~3,5 s; se probó 3 s).
- **Motivo:** petición del usuario, para probar un ritmo más rápido.
- **Verificación:** `node --check` sin errores; sin revisión visual.

## 2026-12-01 — Frase final con glitch y vuelta sin salto
- **Cambios:** "El algoritmo elige por ti." se escribe con el efecto de descifrado (glitch) y pasa a Kuronuri 50, porque en 100 la "El" se deshacía. La vuelta ya no es un salto: bajo el naranja se sale de la sala y se vuelve a la portada; la frase se rompe en glifos, el naranja se encoge en un círculo hacia el centro con una nota suave y deja ver la portada mientras las manchas vuelven a formar el nombre (la entrada se repite: HUD "ADQUIRIENDO" y registros contando). El overlay naranja se mueve al `body` para seguir encima cuando la sala desaparece.
- **Motivo:** el usuario quiere la frase con efecto de escritura, que "El" se lea bien y que volver al inicio no sea un salto seco.
- **Verificación:** Safari escritorio, ciclo completo: frase a medio descifrar capturada; al cerrarse, el círculo naranja encogiéndose sobre la portada con la entrada repitiéndose. Sin errores en consola.

## 2026-12-01 — Sonido del remolino y ajustes de móvil
- **Cambios:** el pad ya no se apaga al entrar en el veredicto. El remolino tiene su propio zumbido grave (dos dientes de sierra a 55 Hz con filtro) que crece al formarse y se abre con cada forma tragada, y un tono de tensión que sube mientras tira de una blanca y se corta si la salvas; todo calla al salir de "fin". Móvil: sin cursor, tus 14 esperan debajo del remolino (antes tapaban la lista de años), y en "fin" arrastrar con el dedo mueve tus 14 sin cambiar de año.
- **Motivo:** el usuario pide revisar móvil y que las pantallas finales tengan sonido.
- **Verificación:** Safari a 390 × 844: portada, ficha de 2022 y veredicto legibles; arrastre táctil simulado mueve el círculo y se queda en "fin"; sin errores en consola. El sonido no se ha escuchado (la sesión no tiene audio) y falta probar en un móvil real.

## 2026-12-01 — 3,5 s por forma y el naranja lo invade todo
- **Cambios:** el remolino traga una forma cada ~3,5 s. Final nuevo: tras contraerse en un punto, el naranja se expande desde el centro en un círculo hasta cubrir toda la pantalla (con golpe grave y ráfaga de ruido); encima aparece en oscuro "El algoritmo elige por ti." y, a los ~3,6 s, la web vuelve a la portada. Los controles de la sala se ocultan mientras tanto.
- **Motivo:** el usuario quiere más ritmo y una animación de verdad antes del texto, no un salto.
- **Verificación:** Safari escritorio: círculo completo con 12 restantes al 88 %; al 100 %, pantalla naranja con el texto (capturada) y vuelta a la portada. Sin probar en móvil ni con sonido.

## 2026-12-01 — Absorción cada 5 s y final sobrio
- **Cambios:** la absorción se mide en tiempo real (una forma cada ~5 s con el cursor quieto), ya no por fotogramas. Fuera la onda y el estallido: al tragarse la última, todo se contrae en un punto naranja que late una vez y se apaga. El texto final es "El algoritmo elige por ti." (sin cuenta atrás) y a los ~3 s la web vuelve sola a la portada.
- **Motivo:** el usuario lo ve demasiado lento, la explosión le parece cutre y quiere el texto "el algoritmo elige por ti" antes de volver al inicio.
- **Verificación:** Safari escritorio: 94 % a los 47 s (≈ 5 s por forma); al 100 % se contrae y vuelve a la portada. El texto final no se llegó a capturar.

## 2026-12-01 — Círculo completo, absorción lenta y final en autoplay
- **Cambios:** las claras que quedan se reparten siempre en un círculo completo alrededor del cursor. El remolino absorbe más despacio (≈ 5,5 s por forma). Quitado "YA NO ELIGES NADA": al tragarse la última, el remolino se colapsa en un punto, sale una onda naranja, las manchas salen despedidas y aparece una reproducción automática ("Si no eliges, eligen por ti.") con cuenta atrás de 5 en un anillo; al terminar, la web vuelve sola a la portada.
- **Motivo:** peticiones del usuario: círculo siempre completo, absorber más lento y que al 100 % ocurra algo.
- **Verificación:** Safari escritorio con el cursor quieto: a 96 % las 4 restantes forman el círculo; al 100 % se activa el autoplay y vuelve a la portada. La pantalla del autoplay no se capturó. Sin probar en móvil real ni con sonido.

## 2026-12-01 — Sin etiquetas en el remolino
- **Cambios:** quitadas las etiquetas "ALGORITMO · %" y "TÚ · %" del veredicto. Se mantiene "YA NO ELIGES NADA" cuando el remolino se traga las 14.
- **Motivo:** con la mecánica de quedarse quieto, el usuario ya no las ve necesarias.
- **Verificación:** `node --check` sin errores; sin revisión visual.

## 2026-12-01 — Vuelve el remolino, ahora se entiende solo
- **Cambios:** quitado el ojo del veredicto; vuelve el remolino de las 86 y las 14 claras que siguen al cursor. Para que se entienda sin explicación: etiquetas con línea guía en la escena ("ALGORITMO · 86 %" en el remolino, "TÚ · 14 %" en tus claras) y una mecánica: si el cursor se queda quieto más de 1,5 s, el remolino atrapa una clara (se estira atada al centro con una línea naranja) y se la traga; se vuelve naranja, suena un golpe grave y el número sube en directo (87 %, 88 %…). Si mueves el ratón, la que caía se escapa. Con las 14 tragadas aparece "YA NO ELIGES NADA". Pista: "si te quedas quieto, el algoritmo elige por ti". Quitada del pie la fila fija "lo que elegí yo 14 %".
- **Motivo:** al usuario le gustaba más el remolino, pero quedaba aburrido y no se entendía sin explicación.
- **Verificación:** Safari escritorio: tras quedarse quieto, el número pasa a 87 % y las etiquetas a 87 / 13; sin errores en consola. Sin probar en móvil real ni con sonido.

## 2026-12-01 — Las 86 forman el ojo
- **Cambios:** en el veredicto, las 86 manchas naranjas ya no se hunden en un remolino: dejan la esfera y forman el ojo de la portada (contorno de almendra, iris y pupila) con trazos finos. El iris mira hacia donde están tus 14 claras (el cursor) y el ojo parpadea si te acercas o cada pocos segundos. Pista: "las 14 claras son tuyas · el ojo no las pierde".
- **Motivo:** el usuario no entendía qué significaban el centro naranja y las blancas que siguen al ratón; se juntan las opciones 1 y 2.
- **Verificación:** Safari escritorio con cursor simulado abajo a la izquierda: el iris lo sigue; sin errores en consola. Sin probar en móvil real.

## 2026-12-01 — Veredicto: esfera de 100 manchas
- **Cambios:** fuera la sala con TV (código, estilos y sonidos). El veredicto es ahora una esfera de 100 manchas, una por cada 1 %, que se forma al llegar a "fin". Las 86 del algoritmo se vuelven naranjas y se hunden en un remolino central; las 14 claras se sueltan y siguen al cursor en anillo, unidas por un hilo fino. La cámara se queda quieta: lo único que mueves son tus 14. Texto sobrio en el estilo de las fichas: "Veredicto · 2025", 86 % que cuenta, la frase en Kuronuri 100, las cifras, "las 14 claras son tuyas · muévelas" y "¿Y tú, cuántos eliges?". Sonido de barrido grave al hundirse.
- **Motivo:** la profesora y el usuario ven la TV demasiado caricaturesca para el tono de la web; se elige la opción 2 de tres propuestas en 3D.
- **Verificación:** Safari escritorio a 2 s y a 7 s con cursor simulado; sin errores en consola. Sin probar en móvil real ni con sonido.

## 2026-11-26 — Sin silla y "?" sin cortar
- **Cambios:** quitada la silla de la sala del veredicto. "¿Y tú, cuántos eliges?" con margen a la derecha para que la cursiva no corte la "?".
- **Motivo:** el usuario ve la silla fuera de lugar y la interrogación cortada.
- **Verificación:** Safari escritorio: sin silla y el texto acaba 7 px dentro de su caja.

## 2026-11-26 — Sala del veredicto oscura y con detalle
- **Cambios:** la sala final pasa a estar a oscuras: un velo negro cubre todo y la única luz es la pantalla, que parpadea; cada línea (dividida en tramos) se ilumina según su distancia a la tele y se apaga hacia el negro. Detalle nuevo: suelo de baldosas, paredes alicatadas con zócalo, puerta cerrada con una raya de luz por debajo, cable de la tele por el suelo, bombilla apagada que se balancea, polvo visible solo en el haz de la pantalla, resplandor sobre la tele y una silla vacía de espaldas con correas en los brazos (el espectador).
- **Motivo:** el usuario ve la sala básica y la quiere oscura, tipo sala de interrogatorio, aprovechando el brillo de la pantalla.
- **Verificación:** Safari escritorio, estado final a 6 s, 60 fps, sin errores en consola. Sin probar en móvil real ni con sonido.

## 2026-11-26 — Veredicto en una sala con TV antigua
- **Cambios:** el veredicto deja de ser una pantalla blanca. Al llegar a "fin" se construye, línea a línea, una sala virtual (suelo en rejilla, paredes, techo) con una TV antigua en 3D en el centro: cuerpo macizo con caras ordenadas por profundidad, antenas en V, botones que giran, rejilla de altavoz y patas. La TV se enciende con la raya típica de tele antigua y la pantalla muestra el 86 % contando, la cuadrícula 10 × 10 y la frase en Kuronuri 100, con líneas de barrido, estática, viñeta y saltos de imagen; su luz tiñe el suelo. Sonido de encendido (chasquido, pitido y estática). La cámara se calma frente a la tele. Las cifras y "¿Y tú, cuántos eliges?" entran al final, abajo. Quitados el número, la línea y la cuadrícula en HTML.
- **Motivo:** el usuario ve el final de sopetón y propone una sala virtual con una TV antigua que muestre el resultado.
- **Verificación:** Safari escritorio: construcción a 1,4 s y estado final a 6 s, sin errores en consola. Sin probar en móvil real ni con sonido.

## 2026-11-26 — Sala más suave, sonido por mundo y veredicto con cuadrícula
- **Cambios:** deriva y giro de la cámara reducidos a la mitad (mareaban). Quitada la nota "reconstruido" de la ficha (2019–2022 siguen siendo estimaciones; queda documentado en el código y en este log). Icono de sonido apagado recentrado (1,75 px). Cada mundo de la sala tiene su sonido (teclas, notas en órbita, tic-tac, scroll, autoplay, túnel, glitch), cada año entra con una nota más grave y el veredicto con un golpe grave tras bajar el pad. El veredicto añade una cuadrícula 10 × 10 que se llena de naranja hasta 86 y la pregunta "¿Y tú, cuántos eliges?". Portada: la tesis "La batalla por mi atención." pasa a ser el titular (`h1`, Kuronuri) y el nombre queda como firma; la entrada sigue formando "alvaropuertolas" con manchas, centrado y dibujado por su cuenta.
- **Motivo:** peticiones del usuario: menos mareo, que parezca real, icono centrado, que el sonido haga algo en la sala y un final menos aburrido; quitar protagonismo al nombre (opción elegida: tesis grande, nombre firma).
- **Verificación:** Safari escritorio: veredicto y cuadrícula (86 casillas), sin errores en consola. Sonido no escuchado (la sesión no tiene audio).

## 2026-11-26 — Un mundo por año y pérdida de control
- **Cambios:** cada año de la sala tiene su propio mundo 3D: 2019 barra de búsqueda que escribe "lo que yo quiera"; 2020 órbita con estelas; 2021 reloj de 24 barras con las horas reales de consumo; 2022 feed de miniaturas en scroll infinito con anuncios que parpadean; 2023 cadena de autoplay con un pulso; 2024 túnel de miniaturas hacia la cámara; 2025 remolino pixelado de 223 vídeos. La cámara pierde control con el % de algoritmo (100 % en 2019 → 15 % en 2025): deriva y se inclina sola; la telemetría muestra "TU CONTROL". Con sonido, el pad se abre y el ruido sube a la par. Datos con un mismo hilo en todos los años: vídeos, búsquedas y vídeos por búsqueda (1,6 → 5,6); fuera los comentarios. Icono de sonido centrado en ambos estados.
- **Motivo:** el usuario ve la sala repetitiva y pide que cada año se sienta distinto y que todos los datos apunten a que el algoritmo controla lo que ve.
- **Verificación:** Safari escritorio, los 7 años y el veredicto; centrado del icono medido (0 px de desvío horizontal). Sin probar en móvil real ni el sonido.

## 2026-11-26 — Kuronuri, veredicto y menos redundancia
- **Cambios:** serif cambiada a Kuronuri (OFL, lihbr; subconjunto latino en `fonts/`, licencia en `fonts/OFL-Kuronuri.txt`). La frase de cada año se pixela más cuanto más manda el algoritmo (niveles 0 → 100) y "me sirve en bandeja" ya sale degradada. Nuevo capítulo final "fin": la pantalla se invierte y responde a la pregunta del home con un 86 % gigante. Texto que se descifra al entrar en pantalla y al pasar por los años del raíl. Quitados duplicados: título del HUD, "capítulo 01 / 07", "[01 / 07]", registros y fuente repetidos; el gancho del home pasa a ser una pregunta ("39.839 vídeos. ¿Cuántos elegí yo?").
- **Motivo:** el usuario pide Kuronuri, menos redundancia y algo que le falta a la web (comparada con la de un compañero): faltaba variedad de mecánicas y un momento de revelación.
- **Verificación:** Safari escritorio: fuentes cargadas, 2025 pixelado, veredicto con 86 %, portada y pregunta. Sin probar en móvil real.

## 2026-11-26 — HUD de telemetría y datos reales por año
- **Cambios:** HUD en mono en las cuatro esquinas del home (reloj, mirada del cursor, estado, registros que se cargan en la entrada, panel actual y regla de progreso). Serif italic (Newsreader, Google Fonts) para la pregunta y el subtítulo; ficha "Muestra Nº 001" bajo el nombre; cifra gancho "≈ 9 / 10" en la pregunta. En la sala, cada año tiene ficha con frase, tres cifras que cuentan hacia arriba y barra algoritmo/voluntad; el aro del año se pinta en naranja según el % de algoritmo y la nube de cada año es más naranja cuanto más manda el algoritmo. Telemetría de profundidad y rumbo.
- **Datos:** Google Takeout de YouTube, agregados (sin títulos ni búsquedas). "Algoritmo" = reproducción sin búsqueda en los 2 min previos: 79 % (2023, jul–dic), 83 % (2024), 86 % (2025). Comentarios por año y anuncios de 2022 son reales. 2019–2022 no tienen historial de reproducciones: vídeos, horas y % se reconstruyen con la tendencia y la ficha lo marca ("≈ reconstruido").
- **Motivo:** pedido del usuario: web menos sosa con referentes onegrain.world y mf.avqor.studio, y datos orientados a cómo el algoritmo controla lo que ve.
- **Verificación:** abierto en Safari (escritorio y 390 px): entrada, HUD, sala, ficha de 2019 y 2025. Sin probar en móvil real.

## 2026-11-24 — Fichas del loop
- **Cambios:** añadida la carpeta `fichas/` con una ficha por scroll (portada, pregunta y play/sala). Cada ficha recoge qué se pidió, qué se obtuvo, cómo se verificó, dónde decido yo y quién verifica.
- **Motivo:** entrega pedida por el profesor.
- **Verificación:** contenido sacado de este log y del historial de git.
- **Pendientes:** el usuario revisa las columnas "Verificación" y "Dónde decido yo".

## 2026-11-24 — Ajustes de diseño tras revisión
- **Cambios:** en `style.css`, los microtextos (pista del play, pista de la sala y años del raíl) pasan a opacidad 0.6 para mejorar el contraste. El foco con teclado del play se marca con un contorno naranja en la pista. Todos los microtextos quedan en 0.7rem con 0.18em de tracking. El kicker pasa a tracking 0 y el nombre de -0.1em a -0.07em. En `index.html`, la pista "click" pasa a "pulsa" y se sube la versión de caché de los archivos.
- **Motivo:** el usuario pidió aplicar las mejoras de la revisión de diseño.
- **Verificación:** diff revisado; sin comprobación visual porque la captura de Safari salió en blanco.
- **Pendientes:** revisar en el navegador el espaciado del nombre y la legibilidad del raíl.

## 2026-11-23 — Móvil a pantalla completa y giroscopio
- **Cambios:** `viewport-fit=cover` y safe areas (`env(safe-area-inset-*)`) en paneles, sala, botón de sonido, raíl y pista inferior; la barra de la sala reserva espacio para el sonido y el estado se reduce en móvil. Eliminado el botón de giroscopio: el permiso se pide al pulsar el play (iOS exige un gesto) y, si se concede, la vista sigue la inclinación; el arrastre táctil sigue funcionando para avanzar y para mirar cuando el giro no está disponible. Icono de sonido cambiado a altavoz con ondas.
- **Motivo:** la cabecera se pisaba con el sonido y el usuario quería el permiso sin botón.
- **Verificación:** el usuario confirma que el giroscopio funciona; se invierte el eje vertical, luego se baja la sensibilidad y se suavizan los extremos. Finalmente el usuario pide invertir ambos ejes manteniendo esa suavidad. También se permite mirar arrastrando el dedo aunque el giroscopio esté activo: el dedo manda durante 1,5 s y después vuelve el giro.
- **Pendientes:** confirmar la sensación final en iPhone.

## 2026-11-23 — Más partículas y micro-movimiento
- **Cambios:** aumentada la densidad de manchas en el home y de partículas en la sala (general y nubes por año). Las manchas del ojo y del play ya no quedan quietas: tienen una oscilación lenta propia; las partículas de la sala también. Segundo aumento de densidad: casi el doble en toda la web y algo más en la sala.
- **Motivo:** petición del usuario: más partículas y el mismo micro-movimiento de la portada en todas las escenas.
- **Verificación:** sin verificación visual (sesión sin permisos de navegador).
- **Pendientes:** comprobar densidad y rendimiento en móvil.

## 2026-11-23 — Partículas al volver atrás
- **Cambios:** el polvo de la sala se recicla en ambos sentidos; al retroceder hacia años anteriores vuelve a rodear la cámara en lugar de quedarse fuera del plano lejano.
- **Motivo:** al volver desde 2025 las partículas desaparecían.
- **Verificación:** sin verificación visual (sesión sin permisos de navegador).
- **Pendientes:** comprobar el recorrido completo de ida y vuelta.

## 2026-11-23 — Sala de datos por años
- **Cambios:** la sala 3D se organiza en capítulos 2019–2025. Cada año muestra una etiqueta grande y tres datos placeholder (horas, vídeos, canales). Raíl lateral de años clicable, año actual en naranja; al dejar de hacer scroll, la cámara se imanta al capítulo más cercano. La rueda y el arrastre recorren el túnel. Ajuste: los años van en contorno, se desvanecen al acercarse y quedan dentro de un aro de paso; cada año tiene su propia nube de partículas.
- **Motivo:** tomar la estructura narrativa del referente cómic (años/capítulos), no su estética.
- **Verificación:** sin verificación visual (sesión sin permisos de navegador).
- **Pendientes:** sustituir los placeholders por los datos reales del export.

## 2026-11-23 — Sala de datos en 3D
- **Cambios:** la pantalla de datos desaparece del scroll; al pulsar el play (tras el warp) se entra en una sala 3D a pantalla completa: túnel de manchas con profundidad, niebla y etiquetas flotantes (horas, canales, categorías…). El ratón gira la cámara, la rueda avanza/retrocede y en móvil se arrastra. Botón "volver" y `Esc` para salir; dentro, el scroll de la web queda bloqueado.
- **Motivo:** petición del usuario: sentir que se mueve literalmente por los datos.
- **Verificación:** sin verificación visual (sesión sin permisos de navegador).
- **Pendientes:** sustituir las etiquetas de ejemplo por datos reales y probar rendimiento en móvil.

## 2026-11-23 — Transición warp y datos solo por clic
- **Cambios:** sustituido el portal por una huida de las manchas: al pulsar el play, las formas que lo componen salen despedidas hacia el espectador, se salta a la pantalla de datos y vuelven a asentarse detrás del título. La pantalla de datos ahora está `hidden` hasta el clic, así que no se puede alcanzar con scroll. El botón "click" sigue debajo del play.
- **Motivo:** el usuario consideró cutre el portal y pidió que las formas llevaran a los datos y que el acceso fuera obligatoriamente por clic.
- **Verificación:** sin verificación visual (sesión sin permisos de navegador).
- **Pendientes:** probar en Safari y móvil.

## 2026-11-23 — Portal al play y pantalla de datos
- **Cambios:** botón invisible sobre el play con la pista "click" debajo. Al pulsarlo, un portal circular naranja cubre la pantalla, se salta a la cuarta sección ("Los datos · en construcción") y se revela. Se ajustaron los tiempos de aparición del ojo y del play a cuatro pantallas.
- **Motivo:** pedido del usuario: una transición llamativa hacia los datos y una pista de clic.
- **Verificación:** sin verificación visual (sesión sin permisos de navegador).
- **Pendientes:** revisar la transición en Safari y en móvil.

## 2026-11-23 — Scroll con imán y guiño
- **Cambios:** scroll vertical con ajuste obligatorio por pantalla (`scroll-snap`). Las manchas cercanas al puntero orbitan además de apartarse. Un clic sobre el ojo lo hace parpadear con un pequeño sonido, si el audio está activado.
- **Motivo:** extras elegidos por el usuario.
- **Verificación:** sin verificación visual ni auditiva (sesión sin permisos de navegador).
- **Pendientes:** probar si el imán resulta demasiado agresivo en trackpad; en tal caso, pasar `mandatory` a `proximity`.

## 2026-11-23 — Ajustes para móvil
- **Cambios:** el canvas ya no se reconstruye cuando solo cambia la altura de la ventana (barra de Safari); menos manchas y resolución limitada a 1.25 en pantallas pequeñas; nombre y kicker reducidos por debajo de 360 px. El canvas se estira con CSS al cambiar la altura, sin reiniciar la animación.
- **Motivo:** evitar reinicios de la animación al hacer scroll en el móvil y mejorar el rendimiento.
- **Verificación:** sin verificación visual (sesión sin permisos de navegador).
- **Pendientes:** revisar en un teléfono real o en el modo responsive de Safari.

## 2026-11-23 — Vuelta al sonido manual
- **Cambios:** eliminados el autoplay, el intento con contexto aparte y los avisos pulsantes. El sonido se activa solo con el botón, como en la versión que funcionaba; se mantienen la mezcla suave (`0.16`) y las campanas en canal propio.
- **Motivo:** pedido del usuario tras no conseguir que sonara al abrir.
- **Verificación:** comprobado por el usuario en Safari: el sonido funciona al pulsar el botón; el fallo era del navegador.
- **Pendientes:** probar en Chrome y borrar `test-audio.html`.

## 2026-11-23 — Arreglo del arranque de audio
- **Cambios:** el botón solo se marca como activo cuando el contexto de audio está realmente en marcha; el primer clic, tecla o toque crea un contexto nuevo dentro del gesto. El icono pulsa mientras está apagado y deja de pulsar al sonar. El intento fallido ya no desarma los reintentos y la rueda deja de contar como gesto de activación.
- **Motivo:** el audio quedaba mudo por la política de autoplay; un intento fallido desactivaba los reintentos y el botón podía parecer encendido sin sonido.
- **Verificación:** sin verificación auditiva (sesión sin permisos de navegador).
- **Pendientes:** comprobar en Safari y Chrome con un clic real.

## 2026-11-23 — Sonido al abrir
- **Cambios:** al cargar se intenta arrancar el audio; si el navegador lo bloquea (política de autoplay), se activa con el primer gesto: clic, tecla, toque o rueda. El botón de sonido refleja el estado y permite silenciar.
- **Motivo:** petición del usuario: que la web se abra con sonido.
- **Verificación:** sin verificación auditiva; el autoplay depende de cada navegador.
- **Pendientes:** comprobar en Safari y Chrome.

## 2026-11-23 — Cursor propio
- **Cambios:** al primer movimiento de ratón se oculta el cursor nativo y se muestra solo el anillo propio, que crece y se tiñe de naranja sobre el botón de sonido. En táctil o sin JS se mantiene el cursor del sistema.
- **Motivo:** petición del usuario: ver únicamente el cursor de la web.
- **Verificación:** sin verificación visual (sesión sin permisos de navegador).
- **Pendientes:** comprobar que el anillo se ve bien en la pantalla de presentación.

## 2026-11-23 — Sonido, kicker más grande y entrada afinada
- **Cambios:** "Algoritmo vs Voluntad" más grande y sin punto. Botón de sonido fijo arriba a la derecha: activa un pad grave generado con Web Audio y campanas al formarse el ojo y el play. La entrada ya termina sola (temporizadores independientes del bucle), forma el nombre en barrido de izquierda a derecha, no tiembla al completarse, el canvas se limita a 1.5x y el grano es una textura estática.
- **Motivo:** petición del usuario y arreglo de la entrada, que se quedaba esperando un clic.
- **Verificación:** sin verificación visual ni auditiva (sesión sin permisos de navegador).
- **Pendientes:** escuchar el volumen del pad y ajustarlo si molesta.

## 2026-11-22 — Entrada, mirada viva, metamorfosis y pulido
- **Cambios:** entrada en la que las manchas forman "alvaropuertolas" y se disuelven (puntos muestreados del `h1` real); el ojo sigue el cursor (pupila, iris y brillo), las manchas se apartan del puntero y el ojo parpadea con scroll rápido o cada pocos segundos. Tercera pantalla en la que el ojo se convierte en un play (triángulo con marco). Pulido: parallax del fondo, grano de película y cursor tipo lente. La entrada se puede saltar con cualquier gesto y todo respeta `prefers-reduced-motion`.
- **Motivo:** pedido del usuario: impresionar y sumar las cuatro mejoras propuestas.
- **Verificación:** sin verificación visual (sesión sin permisos de navegador). Revisar abriendo `index.html`.
- **Pendientes:** comprobar la legibilidad de la entrada y el rendimiento en el equipo real.

## 2026-11-22 — Fondo más poblado y ojo más legible
- **Cambios:** añadidos al canvas una rejilla tenue, cruces pequeñas flotantes, más manchas (hasta 260), contorno de almendra del ojo, iris con marcas, pupila naranja sólida, brillo y un segundo anillo exterior; ojo ampliado y más manchas asignadas al contorno.
- **Motivo:** hacer el ojo más reconocible y el fondo menos vacío.
- **Verificación:** sin verificación visual (sesión sin permisos de navegador). Revisar abriendo `index.html`.
- **Pendientes:** ajustar densidad si el resultado se ve cargado.

## 2026-11-22 — Scroll vertical y fondo enriquecido
- **Cambios:** home pasado a scroll vertical nativo: dos secciones apiladas a pantalla completa (portada y pregunta). Eliminados los microtextos e indicadores (barra superior, capítulo, pista de scroll, barra de progreso y descripción). Fondo ampliado en `script.js`: más manchas, capa de manchas grandes muy tenues, formas solo de contorno y anillo tipo lente que gira al formarse el ojo.
- **Motivo:** pedido del usuario: deslizamiento de arriba a abajo, menos texto y más fondo.
- **Verificación:** sin verificación visual (sesión sin permisos de navegador). Revisar abriendo `index.html`.
- **Pendientes:** ajustar densidad y velocidad al verlo.

## 2026-11-22 — Home de visualización: manchas y scroll horizontal
- **Cambios:** `index.html` reescrito como home de dos pantallas (portada + pregunta) con recorrido horizontal controlado por scroll vertical. `script.js` pasa a ser un motor de canvas: manchas grises irregulares que flotan y se agrupan formando un ojo con pupila naranja. `style.css` reescrito: fondo `#141415`, texto hueso, acento naranja, Helvetica, indicador de capítulo y barra de progreso. Eliminado el botón "Ver mi pregunta": la pregunta ahora es la segunda pantalla.
- **Motivo:** nuevo enfoque de visualización de datos al estilo onegrain.world.
- **Verificación:** sin verificación visual: la sesión no permite abrir el navegador. Revisar abriendo `index.html`.
- **Pendientes:** páginas de datos y ajuste de la animación al verla.

## 2026-11-18 — Rediseño completo y primer slide
- **Cambios:** `index.html` reestructurado como un slide a pantalla completa: "Alvaro Puertolas" como título, "Algoritmo vs. Voluntad" como kicker y "La batalla por mi atención" como subtítulo; se mantienen la descripción, el botón y la pregunta. Barra de reproductor decorativa (0:00 / ∞). `style.css` reescrito: fondo casi negro, Helvetica, acento naranja `#ff5a36`, segunda línea del nombre en contorno y animaciones de autoplay, barra y aparición de la pregunta.
- **Motivo:** el profesor pide un primer slide con el nombre.
- **Verificación:** sin verificación visual: la sesión no permite abrir el navegador. Revisar abriendo `index.html`.
- **Pendientes:** valorar si el resto de slides se añaden después.

## 2026-11-10 — Memoria actualizada
- **Cambios:** `memoria.md` reescrito en castellano y actualizado al estado actual; retoque de una línea en `contexto.md`.
- **Motivo:** dejar los cuatro documentos (contexto, criterio, personalidad y memoria) coherentes para la revisión del profesor.
- **Verificación:** contenido contrastado con `index.html`, `style.css`, `script.js` y `log.md`.

## 2026-11-04 — Fondo oscuro y tipografía Helvetica
- **Cambios:** fondo gris oscuro (`#333333`), texto claro (`#f0f0f0`), tipografía Helvetica y `letter-spacing: -0.02em` en `style.css`. Se mantiene el azul del `h1`.
- **Motivo:** quitar el fondo blanco y concentrar un poco el texto.
- **Verificación:** abierto `index.html` en Safari y revisado el resultado.

## 2026-11-04 — Documentos de contexto
- **Cambios:** añadidos `personalidad.md`, `contexto.md` y `criterio.md`; `context.md` renombrado a `contexto.md`, traducido y actualizado; `log.md` reescrito en castellano con este formato.
- **Motivo:** tener contexto estable entre sesiones: cómo trabajar, qué es el proyecto y con qué criterio decidir.
- **Verificación:** contenido contrastado con `index.html`, `style.css`, `script.js` y el historial de git.
- **Pendientes:** decidir si `memoria.md` se mantiene o se funde en `contexto.md`.

## 2026-11-02 — Revisión inicial y documentación
- **Cambios:** revisados `README.md`, `index.html`, `style.css` y `script.js`; añadidos `memoria.md`, `context.md` y este registro.
- **Motivo:** documentar la estructura inicial y establecer una base para el mantenimiento.
- **Verificación:** leídos los cuatro archivos originales; identificada una página HTML básica con CSS y JavaScript.
- **Pendientes:** definir el contenido definitivo de la página y mejorar el diseño.
