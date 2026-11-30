---
title: Boopli installeren
description: Installeer Boopli via de Marketplace of met de hand en voeg de integratie daarna toe aan Home Assistant.
---

Boopli is een aangepaste integratie voor Home Assistant. Je kunt taken en seintjes gebruiken met je bestaande Home Assistant-installatie.

## Via de Marketplace

1. Open vanaf Home Assistant 2026.11 **Instellingen → Marketplace**. Voeg `https://github.com/sandschi/Boopli` toe als aangepaste repository. Je kunt ook `sandschi/Boopli` invullen.
2. Download Boopli en start Home Assistant opnieuw op.

### Vroege versies

Naast stabiele versies zijn er vroege testversies, zoals `0.1.0-alpha.3`. Zet “Include pre-releases” aan voor Boopli in de Marketplace om ze te zien. Kies “Refresh information” om te kijken of er een nieuwe versie is.

Bewaar vóór het bijwerken een kopie van je Boopli-instellingen via **Instellingen → Back-up → Exporteren** in Boopli. Maak ook een back-up van Home Assistant. Wil je terug naar een oudere versie? Dan [raadt Home Assistant aan om een back-up terug te zetten](https://www.home-assistant.io/integrations/marketplace/#installing-another-version).

## Met de hand

Kopieer de map `custom_components/boopli` uit de repository naar de map `custom_components` van je Home Assistant-configuratie. Start daarna Home Assistant opnieuw op.

## Voeg Boopli toe aan Home Assistant

Ga naar **Instellingen, Apparaten en diensten, Integratie toevoegen** en kies **Boopli**, of gebruik deze knop:

[![Open je Home Assistant-installatie en begin met het instellen van Boopli.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=boopli)

Boopli verschijnt daarna als paneel in de zijbalk van Home Assistant. Als je het voor het eerst opent, helpt Boopli je stap voor stap op weg. Het paneel, het instelvenster en de beschrijvingen van acties zijn beschikbaar in het Engels (en), Duits (de), Nederlands (nl), Frans (fr) en Spaans (es). Ga verder met [Boopli instellen](/Boopli/nl/setup/).
