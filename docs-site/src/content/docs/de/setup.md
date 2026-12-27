---
title: Boopli einrichten
description: Die erste Einrichtung, die Assistenten, die Einstellungen und der Umgang mit ungespeicherten Änderungen.
---

## Erste Einrichtung

Beim ersten Öffnen von Boopli startet der Assistent von selbst. Links stehen die Schritte. Pro Seite gibt es eine Frage, einen Fortschrittsbalken, die Schaltfläche **Zurück** und überall eine sichere Voreinstellung. Du kannst jeden Schritt überspringen. Mit **Erst mal überspringen** schließt du den ganzen Assistenten. Boopli speichert deine Antworten unterwegs. Wenn du den Browser-Tab zwischendurch schließt, bleibt alles erhalten. Der Assistent fragt nach dem Namen deines Haustiers, deinem Handy, deinen Ruhezeiten, der Dauer fürs Verschieben und dem Standard-Stups-Stil. Dann geht es um Lampen für Stupse und um Lautsprecher. Bei den Lautsprechern gibt es eine Frage mit **Lautsprecher einrichten** oder **Überspringen**. Du kannst auch eine Personenentität wählen. Damit weiß Boopli, wo du bist und wann du unterwegs bist. Zum Schluss stehen ein paar erste Aufgaben zur Auswahl (Geschirrspüler, Wäsche, Müll, Tabletten). Sie sind vorausgewählt und werden ohne Zeitplan hinzugefügt. Boopli stupst dich dafür erst an, wenn du eine Zeit festlegst oder eine Aufgabe startest. Wähle **Testen**, um einen Stups auf einem Gerät auszuprobieren. Von sich aus sendet Boopli nichts an einen KI-Dienst. Wenn du die [KI-Hilfe](/Boopli/de/ai-help/) oder [Claude fragen](/Boopli/de/ask-claude/) nutzt, erhält der gewählte KI-Dienst deine Aufgabe und deine Antworten sowie alle Raumnotizen oder Fotos, die du teilst. Ein Cloud-Anbieter kann diese Daten speichern.

Wenn du die Einrichtung überspringst oder zwischendurch aufhörst, erscheint unter „Heute“ der Hinweis **Einrichtung abschließen**. Damit machst du dort weiter, wo du aufgehört hast. Wenn du schon vor Einführung des Assistenten Aufgaben oder Einstellungen hattest, gilt Boopli als eingerichtet.

Das Panel gibt es auf Englisch (en), Deutsch (de), Niederländisch (nl), Französisch (fr) und Spanisch (es). Es übernimmt die Sprache von Home Assistant. Unter **Einstellungen → Sprache** kannst du für diesen Browser eine andere Sprache wählen. Mit **Wie in Home Assistant** kehrst du zur Voreinstellung zurück. Steht `?lang=xx` in der Adresse, hat diese Einstellung Vorrang.

## Ruhezeiten für jeden Tag

Für jeden Wochentag kannst du eigene Zeiten oder **Kein Limit** wählen. Die Tage werden einzeln eingestellt, weil nicht alle am selben Tag Wochenende haben. Wähle **Wie Mo**, um die Zeiten vom Montag auf den nächsten Tag zu übernehmen.

![Die Einstellungen mit Karten für Geräte, Zeiten und Extras. Auf jeder Karte stehen „Schritt für Schritt“ und „Erweitert“.](/Boopli/img/de/settings.jpg)

## Assistenten und erweiterte Einstellungen

Auf jeder Karte in den Einstellungen siehst du, was eingestellt ist. Mit **Schritt für Schritt** öffnest du den Assistenten. Mit **Erweitert** öffnest du direkt die Einstellungen der Karte. Der Assistent für Lautsprecher führt dich durch die Auswahl des Lautsprechers, den kurzen Ton, das Vorlesen, den Alarmton und die Zeiten. Für Alarmgeräte gibt es einen eigenen Assistenten.

Jeder Assistent endet mit **Alles bereit**. Dort siehst du, was sich geändert hat, zum Beispiel „Verschieben um 15 → 10 min“.

## Ungespeicherte Änderungen bleiben sichtbar

Sobald du in den Einstellungen oder beim Bearbeiten einer Aufgabe etwas änderst, erscheint unten eine Leiste. In den Einstellungen zeigt sie die Karten mit ungespeicherten Änderungen. Wähle einen Namen aus. Die Seite springt zu dieser Karte und hebt sie hervor. Geänderte Karten bekommen die orange Markierung „Ungespeichert“. Bei „Einstellungen“ und „Aufgaben“ erscheint ein Punkt. Wenn du mit ungespeicherten Änderungen zu einem anderen Menüpunkt wechselst, einen Assistenten öffnest oder die Seite schließt, kannst du **Speichern**, **Verwerfen** oder **Hierbleiben** wählen. Beim Bearbeiten einer Aufgabe bleibt die Seite mit **Speichern** offen. Mit **Speichern und schließen** speicherst du deine Änderungen und schließt die Seite.

## Eine ruhige Seite für deine Einstellungen

Die Karten sind in drei Gruppen aufgeteilt. Unter **Geräte** findest du **Handy**, **Lampen für Stupse**, **Lautsprecher**, **Alarmgeräte** und **Tasten**. Unter **Zeiten** stehen **Ruhezeiten**, **Verschieben und Zeiten**, **Stups-Ketten** und **Wo du bist**. Unter **Extras** findest du **Dein Haustier und die Akzentfarbe**, **Wallboard**, **KI-Hilfe**, **Backup** und **Sprache**. Die meisten Karten haben zwei Schaltflächen. **Schritt für Schritt** öffnet den Assistenten und **Erweitert** öffnet das Fenster für die Karte. Auf der Karte **Wallboard** öffnet **Wallboard bearbeiten** das Wallboard direkt zum Bearbeiten. Im Fenster „Erweitert“ gibt es **Speichern und schließen**, **Verwerfen und schließen** (verwirft die Änderungen aus diesem Fenster) und **Für später behalten** (schließt das Fenster und behält deine Änderungen als ungespeicherten Entwurf).



## Tasten für alle Aufgaben

Auf der Karte **Tasten** richtest du eine Taste für alle Aufgaben ein, zum Beispiel eine Zigbee-Taste an der Tür. Wähl eine Entität vom Typ `event`, `input_button` oder `button` aus. Wenn du möchtest, kannst du festlegen, dass nur ein bestimmter Tastendruck zählt. Fernbedienungen wie die IKEA RODRET funktionieren über Zigbee2MQTT oder ZHA auch ohne Entität. Boopli zeigt sie unter ihrem Gerätenamen aus Home Assistant an. Fehlt deine Fernbedienung? Drück jede Taste darauf einmal und wähl dann **Aktualisieren**. Wähl bei einer Fernbedienung ohne Entität genau einen Tastendruck aus. Sie sendet beim Gedrückthalten und beim Loslassen jeweils ein Signal. Mit **Durch Drücken erkennen** übernimmt Boopli die Auswahl für dich. Drück dazu die Taste so, wie du sie später nutzen möchtest. Unter **Ein Druck** wählst du **hakt den Schritt ab** oder **verschiebt den Schritt**. Eine Taste kann beides. Drück zum Beispiel einmal zum Abhaken und zweimal zum Verschieben.

Gemeint ist immer der Schritt, für den Boopli dich gerade stupst. Sind es mehrere, der neueste. Stupst Boopli noch nicht, der neueste Schritt, der gerade dran ist. Ist nichts dran, passiert beim Drücken nichts. Hat ein Schritt dieselbe Taste unter **Erledigt sich von selbst, wenn…**, gilt die Einstellung des Schritts.

## Noch einmal anfangen

Unten in den Einstellungen öffnet **Einrichtung wiederholen** den Assistenten für die erste Einrichtung erneut. Am Ende jedes Assistenten siehst du eine Liste mit genau den Änderungen, die du gemacht hast.
