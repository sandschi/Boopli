---
title: Boopli installieren
description: Installiere Boopli über den Marketplace oder von Hand und füge es zu Home Assistant hinzu.
---

Boopli ist eine benutzerdefinierte Integration für Home Assistant. Du kannst die Aufgaben und Stupse mit deiner vorhandenen Home-Assistant-Einrichtung nutzen.

## Über den Marketplace

1. Öffne ab Home Assistant 2026.11 **Einstellungen → Marketplace**. Füge `https://github.com/sandschi/Boopli` als benutzerdefiniertes Repository hinzu. Du kannst auch einfach `sandschi/Boopli` eingeben.
2. Lade Boopli herunter und starte Home Assistant neu.

### Frühe Versionen

Neben stabilen Versionen gibt es frühe Testversionen wie `0.1.0-alpha.3`. Aktiviere für Boopli im Marketplace „Include pre-releases“, um sie zu sehen. Wähle „Refresh information“, um nach einer neuen Version zu suchen.

Speichere vor dem Update eine Kopie deiner Boopli-Einrichtung über **Einstellungen → Backup → Exportieren** in Boopli. Sichere auch Home Assistant. Wenn du zu einer älteren Version zurück möchtest, [empfiehlt Home Assistant, ein Backup wiederherzustellen](https://www.home-assistant.io/integrations/marketplace/#installing-another-version).

## Von Hand

Kopiere den Ordner `custom_components/boopli` aus dem Repository in den Ordner `custom_components` deiner Home-Assistant-Konfiguration. Starte danach Home Assistant neu.

## Zu Home Assistant hinzufügen

Gehe zu **Einstellungen → Geräte & Dienste → Integration hinzufügen** und wähle **Boopli** aus. Du kannst auch diese Schaltfläche nutzen:

[![Öffne deine Home-Assistant-Instanz und beginne mit der Einrichtung von Boopli.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=boopli)

Boopli erscheint danach als Panel in der Seitenleiste von Home Assistant. Beim ersten Öffnen startet der Assistent zur Einrichtung. Das Panel, der Einrichtungsdialog und die Aktionsbeschreibungen sind auf Englisch (en), Deutsch (de), Niederländisch (nl), Französisch (fr) und Spanisch (es) verfügbar. Weiter geht’s mit [Boopli einrichten](/Boopli/de/setup/).
