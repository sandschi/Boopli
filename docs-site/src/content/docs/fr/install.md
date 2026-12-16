---
title: Installer Boopli
description: Installe Boopli depuis le Marketplace ou à la main, puis ajoute-le à Home Assistant.
---

Boopli est une intégration personnalisée pour Home Assistant. Tu peux utiliser ses tâches et ses rappels avec ton installation actuelle de Home Assistant.

## Depuis le Marketplace

1. À partir de Home Assistant 2026.11, ouvre **Paramètres → Marketplace**. Ajoute `https://github.com/sandschi/Boopli` comme dépôt personnalisé. Tu peux aussi saisir `sandschi/Boopli`.
2. Télécharge Boopli, puis redémarre Home Assistant.

### Versions à tester

En plus des versions stables, il y a des versions à tester, comme `0.1.0-alpha.3`. Active « Include pre-releases » pour Boopli dans le Marketplace pour les voir. Pour chercher une nouvelle version, sélectionne « Refresh information ».

Avant la mise à jour, garde une copie de ta configuration dans Boopli avec **Paramètres → Sauvegarde → Exporter**. Fais aussi une sauvegarde de Home Assistant. Si tu veux revenir à une version précédente, [Home Assistant conseille de restaurer une sauvegarde](https://www.home-assistant.io/integrations/marketplace/#installing-another-version).

## À la main

Copie le dossier `custom_components/boopli` du dépôt dans le dossier `custom_components` de ta configuration Home Assistant, puis redémarre Home Assistant.

## Ajouter Boopli à Home Assistant

Va dans **Paramètres → Appareils et services → Ajouter une intégration** et sélectionne **Boopli**, ou utilise ce bouton :

[![Ouvre ton instance Home Assistant et lance la configuration de Boopli.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=boopli)

Le panneau Boopli apparaît dans la barre latérale de Home Assistant. L’assistant de configuration se lance à la première ouverture. Le panneau, la fenêtre de configuration et les descriptions des actions sont disponibles en anglais (en), en allemand (de), en néerlandais (nl), en français (fr) et en espagnol (es). Continue avec [Configurer Boopli](/Boopli/fr/setup/).
