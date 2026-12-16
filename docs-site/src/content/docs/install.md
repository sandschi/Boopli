---
title: Install Boopli
description: Install Boopli from the Marketplace or by hand, then add it to Home Assistant.
---

Boopli is a custom integration for Home Assistant. You can use its chores and nudges with your existing Home Assistant setup.

## From the Marketplace

1. Open **Settings → Marketplace** in Home Assistant 2026.11 or later. Add `https://github.com/sandschi/Boopli` as a custom repository. You can also enter `sandschi/Boopli`.
2. Download Boopli and restart Home Assistant.

### Early versions

Alongside stable releases, there are early versions to test, such as `0.1.0-alpha.3`. Turn on “Include pre-releases” for Boopli in the Marketplace to see them. To check for a new version, select “Refresh information”.

Before updating, save a copy of your Boopli setup under **Settings → Backup → Export** in Boopli. Save a Home Assistant backup too. [Home Assistant recommends restoring a backup](https://www.home-assistant.io/integrations/marketplace/#installing-another-version) if you need to go back to an older version.

## By hand

Copy the folder `custom_components/boopli` from the repository into the `custom_components` folder of your Home Assistant configuration, then restart Home Assistant.

## Add it to Home Assistant

Go to **Settings, Devices & services, Add integration** and select **Boopli**, or use this button:

[![Open your Home Assistant instance and start setting up Boopli.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=boopli)

Boopli then shows up as a panel in the Home Assistant sidebar, and its setup wizard opens the first time you open it. The panel, setup dialog and action descriptions are available in English (en), German (de), Dutch (nl), French (fr) and Spanish (es). Go on with [Set up Boopli](/Boopli/setup/).
