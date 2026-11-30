# Boopli

An ADHD-friendly chore companion that lives inside [Home Assistant](https://www.home-assistant.io/).

Boopli turns chores into small steps, nudges you with the lights, speakers and phone you already have, and rewards progress with a pet. Boopli runs in Home Assistant and needs no Boopli account. It sends nothing to an AI service by itself. If you use AI help or Ask Claude, the AI service you choose receives your chore, answers and any room notes or photos you share. A cloud provider may keep that data.

![Boopli: the Today screen](docs-site/public/img/today.jpg)

[![Open your Home Assistant instance and start setting up Boopli.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=boopli)

> **Status: early development.** Boopli is not ready for daily use yet.

The panel and the integration’s Home Assistant texts are available in English (en), German (de), Dutch (nl), French (fr) and Spanish (es). The panel follows Home Assistant’s language. Select another language for this browser in **Settings → Language**. The `?lang=xx` option in the address takes priority.

## Install

1. Open **Settings → Marketplace** in Home Assistant 2026.11 or later. Add `https://github.com/sandschi/Boopli` as a custom repository. You can also enter `sandschi/Boopli`.
2. Download Boopli and restart Home Assistant.
3. Add the **Boopli** integration under **Settings → Devices & services**, or use the button above.
4. Open **Boopli** in the sidebar. A setup wizard guides you through the rest.

### Early versions

Alongside stable releases, there are early versions to test, such as `0.1.0-alpha.3`. Turn on “Include pre-releases” for Boopli in the Marketplace to see them. To check for a new version, select “Refresh information”.

Before updating, save a copy of your Boopli setup under **Settings → Backup → Export** in Boopli. Save a Home Assistant backup too. [Home Assistant recommends restoring a backup](https://www.home-assistant.io/integrations/marketplace/#installing-another-version) if you need to go back to an older version.

## Documentation

Everything else is in the documentation: **https://sandschi.github.io/Boopli/**

- [Install](https://sandschi.github.io/Boopli/install/) and [Set up Boopli](https://sandschi.github.io/Boopli/setup/)
- [Chores and schedules](https://sandschi.github.io/Boopli/chores/), [AI help](https://sandschi.github.io/Boopli/ai-help/), [Nudges](https://sandschi.github.io/Boopli/nudges/)
- [Wall board](https://sandschi.github.io/Boopli/wall-board/), [Your data and backups](https://sandschi.github.io/Boopli/data-and-backups/), [Development](https://sandschi.github.io/Boopli/development/)

## License

[MIT](LICENSE)

The font Itim is included in the integration (`custom_components/boopli/frontend/fonts`) under the SIL Open Font License 1.1, see `OFL.txt` next to it.
