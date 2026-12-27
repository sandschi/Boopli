---
title: Boopli instellen
description: Stap voor stap instellen, de begeleide instellingen en wat er gebeurt met niet-opgeslagen wijzigingen.
---

## Eerste keer instellen

Als je Boopli voor het eerst opent, begint de begeleide instelling vanzelf. Links zie je alle stappen. Je krijgt één vraag per scherm, met een voortgangsbalk en een knop **Terug**. Overal is een veilige standaardkeuze. Je kunt elke stap overslaan. Met **Nu overslaan** sluit je de hele begeleide instelling. Boopli slaat je antwoorden meteen op. Sluit je het tabblad halverwege, dan raak je niets kwijt. Boopli vraagt naar de naam van je huisdier, je telefoon, stille uren, de uitstelduur en het standaardtype seintjes, en lampen voor seintjes. Voor seintjes via luidsprekers krijg je één vraag met twee keuzes: **Luidsprekers instellen** of **Overslaan**. Boopli vraagt ook waar je bent. Via een persoonsentiteit weet Boopli wanneer je weg bent. Tot slot kun je kiezen uit een paar taken om mee te beginnen: Vaatwasser, Was, Vuilnis en Pillen. Die zijn standaard geselecteerd en krijgen geen planning. Je krijgt dus pas seintjes als je een tijd instelt of zelf een taak start. Kies **Testen** om een seintje op een apparaat te proberen. Boopli stuurt uit zichzelf niets naar een AI-dienst. Gebruik je [AI-hulp](/Boopli/nl/ai-help/) of [Vraag Claude](/Boopli/nl/ask-claude/)? Dan krijgt de gekozen AI-dienst je taak, je antwoorden en eventuele kamernotities of foto’s die je deelt. Een cloudaanbieder kan die gegevens bewaren.

Sla je het instellen over of stop je halverwege? Dan zie je op Vandaag een balk met **Instellen afmaken**. Daarmee ga je verder waar je was gebleven. Een installatie met taken of instellingen van vóór de begeleide instelling geldt al als ingesteld.

Het paneel is beschikbaar in het Engels (en), Duits (de), Nederlands (nl), Frans (fr) en Spaans (es). Het paneel volgt de taal van Home Assistant. Kies voor deze browser een andere taal via **Instellingen → Taal**, of kies **Zelfde als Home Assistant** om terug te gaan naar de standaardtaal. De optie `?lang=xx` in het webadres heeft voorrang.

## Stille uren per dag

Elke dag van de week heeft eigen tijden of staat op **Geen limiet**. Er is geen aparte groep voor werkdagen en het weekend. Niet iedereen heeft immers op dezelfde dagen weekend. Kies **Zelfde als ma** om de tijden van maandag naar de volgende dag te kopiëren.

![De pagina Instellingen met kaarten voor apparaten, wachttijden en extra’s. Elke kaart heeft Stap voor stap en Geavanceerd.](/Boopli/img/nl/settings.jpg)

## Stap voor stap en geavanceerde instellingen

Op elke kaart onder Instellingen zie je een overzicht van wat je hebt ingesteld. Kies **Stap voor stap** voor hulp bij het instellen, of **Geavanceerd** om de instellingen van die kaart te openen. Bij het instellen van een luidspreker kies je de luidspreker, het korte geluid, de voorgelezen zin, het alarmgeluid en wanneer ze klinken. Alarmapparaten hebben hun eigen begeleide instelling.

Elke begeleide instelling eindigt met **Alles klaar**. Daar zie je wat er is veranderd, bijvoorbeeld “Uitstellen: 15 → 10 min”.

## Niet-opgeslagen wijzigingen blijven zichtbaar

Zodra je iets wijzigt in Instellingen of bij het bewerken van een taak, verschijnt er onderaan een balk die in beeld blijft. In Instellingen zie je in die balk op welke kaarten je wijzigingen hebt. Kies de naam van een kaart om erheen te gaan en de kaart te laten oplichten. Op gewijzigde kaarten staat een oranje label “Niet opgeslagen”. Op de tabbladen Instellingen en Taken verschijnt een stip. Ga je naar een ander tabblad, begin je een begeleide instelling of sluit je de pagina? Dan krijg je bij niet-opgeslagen wijzigingen de keuzes **Opslaan**, **Niet opslaan** en **Blijven**. Bij het bewerken van een taak blijft het scherm met **Opslaan** open. Met **Opslaan en sluiten** sla je je wijzigingen op en sluit je het scherm.

## Alle instellingen op één rustige pagina

De kaarten staan in drie groepen. Onder **Apparaten** vind je **Telefoon**, **Lampen voor seintjes**, **Luidsprekers**, **Alarmapparaten** en **Knoppen**. Onder **Wachttijden** vind je **Stille uren**, **Uitstellen en wachttijden**, **Reeksen seintjes** en **Waar je bent**. Onder **Extra’s** vind je **Je huisdier en accentkleur**, **Wallboard**, **AI-hulp**, **Back-up** en **Taal**. De meeste kaarten hebben twee knoppen: **Stap voor stap** om hulp te krijgen en **Geavanceerd** om de instellingen van die kaart in een venster te openen. Op de kaart **Wallboard** opent **Wallboard bewerken** het Wallboard in de bewerkmodus. In het venster Geavanceerd kun je kiezen voor **Opslaan en sluiten**, **Sluiten zonder opslaan** (je wijzigingen in dat venster vervallen) of **Behouden voor later** (het venster sluit en je wijzigingen blijven als niet-opgeslagen concept bewaard).



## Knoppen voor alle taken

Op de kaart **Knoppen** stel je een knop in voor alle taken, bijvoorbeeld een Zigbee-knop bij de deur. Kies een entiteit van het type `event`, `input_button` of `button`. Als je wilt, kun je één manier van drukken kiezen. Afstandsbedieningen zoals de IKEA RODRET werken via Zigbee2MQTT of ZHA ook zonder entiteit. Boopli toont ze onder de apparaatnaam uit Home Assistant. Staat je afstandsbediening er niet bij? Druk één keer op elke knop en kies dan **Vernieuwen**. Bij een afstandsbediening zonder entiteit kies je altijd één manier van drukken. De afstandsbediening geeft een signaal als je de knop ingedrukt houdt en nog een als je loslaat. Kies **Herkennen door te drukken** en druk op de knop zoals je dat straks wilt doen. Boopli vult je keuze dan in. Bij **Een druk** kies je **vinkt de stap af** of **stelt de stap uit**. Eén knop kan allebei. Druk bijvoorbeeld één keer om af te vinken en twee keer om uit te stellen.

Het gaat altijd om de stap waarvoor Boopli je nu een seintje geeft. Zijn het er meer, dan de nieuwste. Geeft Boopli nog geen seintje, dan de nieuwste stap die aan de beurt is. Is er niets aan de beurt, dan doet een druk niets. Heeft een stap dezelfde knop bij zijn eigen **Vanzelf klaar als…**, dan telt de instelling van die stap.

## Opnieuw beginnen

Onderaan Instellingen kun je met **Opnieuw instellen** opnieuw de eerste begeleide instelling openen. Elke begeleide instelling eindigt met een overzicht van wat er is veranderd. Zo zie je precies wat je hebt gedaan.
