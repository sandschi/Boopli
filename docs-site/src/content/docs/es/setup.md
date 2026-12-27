---
title: Configurar Boopli
description: El asistente de configuración, las guías, la pestaña Configuración y los cambios sin guardar.
---

## Configuración inicial

La primera vez que abras Boopli, se abrirá un asistente. A la izquierda verás la lista de pasos. Hay una pregunta por pantalla, una barra de progreso, un botón **Volver** y una opción segura por defecto en cada paso. Puedes saltarte cualquier paso. **Saltar por ahora** cierra todo el asistente. Tus respuestas se guardan a medida que avanzas. Si cierras la pestaña a mitad del proceso, se conserva lo que ya respondiste. El asistente te pide el nombre de tu mascota, tu teléfono, las horas de silencio, cuánto dura la pausa al posponer y el estilo de recordatorio por defecto. También te pide que elijas las luces para recordatorios y te pregunta si quieres usar altavoces. En esa pantalla puedes elegir **Configurar altavoces** o **Saltar**. Para saber dónde estás, te pide una entidad de persona que le indica cuándo estás fuera. Por último, te ofrece algunas tareas de ejemplo (Lavavajillas, Lavar la ropa, Basura y Pastillas). Ya vienen seleccionadas y se añaden sin horario, así que solo recibirás recordatorios cuando les pongas una hora o las inicies. Selecciona **Probar** para probar un recordatorio en un dispositivo. Por su cuenta, Boopli no envía nada a ningún servicio de IA. Si usas [Ayuda con IA](/Boopli/es/ai-help/) o [Preguntar a Claude](/Boopli/es/ask-claude/), el servicio de IA que elijas recibe tu tarea, tus respuestas y las notas de espacios o fotos que compartas. Si el servicio funciona en la nube, el proveedor puede conservar esos datos.

Si te saltas el asistente o lo dejas a medias, en Hoy aparece el aviso **Terminar de configurar**. Desde ahí puedes seguir donde lo dejaste. Si tu instalación ya tenía tareas o ajustes antes de que existiera el asistente, se considera configurada.

El panel está disponible en inglés (en), alemán (de), neerlandés (nl), francés (fr) y español (es). El panel adopta el idioma de Home Assistant. Para elegir otro idioma en este navegador, ve a **Configuración → Idioma**. Selecciona **Igual que en Home Assistant** para volver al idioma por defecto. La opción `?lang=xx` en la dirección tiene prioridad.

## Horas de silencio para cada día

Cada día de la semana tiene su propio horario o la opción **Sin límite**. Los días se configuran por separado, porque no todo el mundo tiene el mismo fin de semana. Selecciona **Igual que el lun** para copiar el horario del lunes al día siguiente.

![La página Configuración con tarjetas de dispositivos, tiempos y extras, cada una con Paso a paso y Opciones avanzadas](/Boopli/img/es/settings.jpg)

## Guías y opciones avanzadas

Cada tarjeta de Configuración resume tus ajustes. Selecciona **Paso a paso** para abrir una guía o **Opciones avanzadas** para abrir los ajustes de esa tarjeta. La guía de altavoces te ayuda a configurar el altavoz, el sonido breve, la lectura en voz alta, la alarma y los tiempos. Los dispositivos de alarma tienen su propia guía.

Todos los asistentes terminan en **Todo listo**, donde puedes ver qué cambió. Por ejemplo, «Posponer: 15 → 10 min.»

## Los cambios sin guardar siempre están a la vista

En Configuración y en el editor de tareas, aparece una barra en la parte inferior en cuanto haces un cambio. En Configuración, la barra indica qué tarjetas tienen cambios sin guardar. Selecciona un nombre para ir a esa tarjeta y resaltarla. Las tarjetas que cambiaste llevan la etiqueta naranja «Sin guardar». Las pestañas Configuración y Tareas muestran un punto. Si cambias de pestaña, abres un asistente o cierras la página con cambios sin guardar, puedes elegir **Guardar**, **Descartar** o **Quedarme**. En el editor de tareas, **Guardar** deja el editor abierto. **Guardar y cerrar** guarda tus cambios y cierra el editor.

## Toda la configuración en una sola página

Las tarjetas se organizan en tres grupos. En **Dispositivos** están **Teléfono**, **Luces para recordatorios**, **Altavoces**, **Dispositivos de alarma** y **Botones**. En **Tiempos** están **Horas de silencio**, **Posponer y tiempos**, **Cadenas de recordatorios** y **Dónde estás**. En **Extras** están **Tu mascota y el color de acento**, **Wallboard**, **Ayuda con IA**, **Copia de seguridad** e **Idioma**. La mayoría de las tarjetas tienen dos botones, **Paso a paso** (una guía) y **Opciones avanzadas** (una ventana con los ajustes de esa tarjeta). En la tarjeta **Wallboard**, **Editar en el Wallboard** abre el Wallboard en modo de edición. En Opciones avanzadas puedes elegir **Guardar y cerrar**, **Descartar y cerrar** (descarta lo que cambiaste en esa ventana) o **Dejar para más tarde** (cierra la ventana y conserva los cambios como borrador sin guardar).



## Botones para todas las tareas

En la tarjeta **Botones** puedes configurar un botón para todas las tareas, por ejemplo, un botón Zigbee junto a la puerta. Elige una entidad `event`, `input_button` o `button`. Si quieres, puedes limitarla a un solo tipo de pulsación. Los controles remotos como el IKEA RODRET también funcionan sin entidad con Zigbee2MQTT o ZHA. Boopli los muestra con el nombre del dispositivo en Home Assistant. ¿No ves tu control remoto en la lista? Pulsa cada botón una vez y luego selecciona **Actualizar**. Para un control remoto sin entidad, elige un solo tipo de pulsación. El control envía una señal cuando mantienes pulsado el botón y otra cuando lo sueltas. Selecciona **Detectar al pulsar** y pulsa el botón como prefieras. Boopli selecciona el tipo de pulsación por ti. En **Al pulsarlo** eliges si el botón **marca el paso como hecho** o **pospone el paso**. Un mismo botón puede hacer las dos cosas. Por ejemplo, pulsa una vez para marcar el paso como hecho y dos para posponerlo.

Siempre se refiere al paso del que Boopli te está enviando un recordatorio ahora. Si hay varios, el más reciente. Si aún no hay recordatorio, el paso más reciente que toca hacer. Si no toca nada, pulsarlo no hace nada. Si un paso tiene el mismo botón en su propio **Se completa automáticamente cuando…**, manda el ajuste del paso.

## Volver a empezar

Al final de Configuración, **Repetir la configuración inicial** vuelve a abrir el asistente. Todos los asistentes terminan con una lista de cambios para que puedas ver exactamente qué hiciste.
