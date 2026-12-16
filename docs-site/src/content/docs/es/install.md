---
title: Instalar Boopli
description: Instala Boopli desde el Marketplace o de forma manual y añádelo a Home Assistant.
---

Boopli es una integración personalizada para Home Assistant. Puedes usar sus tareas y recordatorios con la configuración de Home Assistant que ya tienes.

## Desde el Marketplace

1. En Home Assistant 2026.11 o posterior, abre **Configuración → Marketplace**. Añade `https://github.com/sandschi/Boopli` como repositorio personalizado. También puedes escribir `sandschi/Boopli`.
2. Descarga Boopli y reinicia Home Assistant.

### Versiones de prueba

Además de las versiones estables, hay versiones de prueba como `0.1.0-alpha.3`. Activa «Include pre-releases» para Boopli en el Marketplace para verlas. Para buscar una versión nueva, selecciona «Refresh information».

Antes de actualizar, guarda una copia de tu configuración en Boopli desde **Configuración → Copia de seguridad → Exportar**. Haz también una copia de seguridad de Home Assistant. Si necesitas volver a una versión anterior, [Home Assistant recomienda restaurar una copia de seguridad](https://www.home-assistant.io/integrations/marketplace/#installing-another-version).

## De forma manual

Copia la carpeta `custom_components/boopli` del repositorio a la carpeta `custom_components` de tu configuración de Home Assistant. Después, reinicia Home Assistant.

## Añadir Boopli a Home Assistant

Ve a **Configuración → Dispositivos y servicios → Añadir integración** y selecciona **Boopli**. También puedes usar este botón.

[![Abre tu instancia de Home Assistant y empieza a configurar Boopli.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=boopli)

Boopli aparece como un panel en la barra lateral de Home Assistant. La primera vez que lo abras, verás el asistente de configuración. El panel, la ventana de configuración y las descripciones de las acciones están disponibles en inglés (en), alemán (de), neerlandés (nl), francés (fr) y español (es). Sigue con [Configurar Boopli](/Boopli/es/setup/).
