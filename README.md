<p align="center">
  <img src="docs-site/public/img/readme-banner.png" alt="Boopli. Chores in tiny steps. A pet that cheers you on. A smiling bear, cat, slime, dog and fox." width="100%">
</p>

<p align="center">
  <a href="https://github.com/sandschi/Boopli/releases/latest"><img src="https://img.shields.io/github/v/release/sandschi/Boopli?style=for-the-badge&label=version&color=4caf50" alt="Latest version"></a>
  <img src="https://img.shields.io/badge/Home%20Assistant-2026.11%2B-18bcf2?style=for-the-badge&logo=homeassistant&logoColor=white" alt="Home Assistant 2026.11 or later">
  <img src="https://img.shields.io/badge/status-beta-f2a03d?style=for-the-badge" alt="Status: beta">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/sandschi/Boopli?style=for-the-badge&color=a46bf0" alt="MIT license"></a>
</p>

<p align="center">
  <b><a href="https://sandschi.github.io/Boopli/">Documentation</a></b> ·
  <b><a href="#install">Install</a></b> ·
  <b><a href="https://sandschi.github.io/Boopli/roadmap/">Roadmap</a></b> ·
  <b><a href="https://github.com/sandschi/Boopli/issues">Report a problem</a></b>
</p>

**Boopli is an ADHD-friendly chore companion for [Home Assistant](https://www.home-assistant.io/).** It helps you break chores into tiny steps and shows you what to do next. Your lights, speakers and phone can give you a gentle nudge. And while you work, your little pet does chores alongside you.

![The Today screen with your current step, a big Done button and your pet in its room](docs-site/public/img/readme-today.jpg)

## What it does

| | |
|---|---|
| 🧩 **One tiny step at a time** | Your current step takes center stage. Select **On it** to pause nudges while you work, or **Done** when you finish. |
| 💡 **Nudges at your pace** | A light blinks. A speaker dings. A little later, it tells you what’s next. Build your own nudge sequence, set quiet hours or take a break with away mode. |
| 🐱 **A pet to keep you company** | Pick a slime, bear, cat, dog or fox. Finish steps to earn Blubs for food, hats, scarves and a cozy room. Your pet never nags, and you keep what you earn. |
| 🪄 **A little help from your home** | Started the washing machine? Boopli can start your laundry chore for you. A sensor, an NFC tag or a button can mark a step as done, too. |
| 🖼️ **A wall board for your tablet** | Put your current step, your pet, a clock and the weather wherever you like. You can add Home Assistant cards, too. |
| 🤖 **AI help, if you want it** | Type “clean the bathroom” and your Home Assistant AI agent can suggest small steps. You can change them before you start. AI help is off by default. |

![A wall board showing the current step, your pet, the time and what’s coming up](docs-site/public/img/readme-wall.jpg)

## Install

1. In Home Assistant 2026.11 or later, open **Settings → Marketplace**.
2. Search for **Boopli**. If you can’t find it, add `sandschi/Boopli` as a custom repository.
3. Download Boopli and restart Home Assistant.
4. Use this button to add the **Boopli** integration.

   [![Open your Home Assistant instance and start setting up Boopli.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=boopli)

5. Open **Boopli** in the sidebar. The setup wizard asks one question at a time. You can skip any step and come back later.

> [!NOTE]
> **Boopli is in beta.** Things may still change. Before you update, save a copy of your setup in Boopli under **Settings → Backup → Export**. Make a Home Assistant backup, too.

<details>
<summary><b>Try early versions</b></summary>

Turn on “Include pre-releases” for Boopli in the Marketplace to see alpha versions. Select “Refresh information” to check for a new one. Make a Home Assistant backup before you install one. If you need to go back to an older version, [Home Assistant recommends restoring a backup](https://www.home-assistant.io/integrations/marketplace/#installing-another-version).

</details>

## Where your data goes

Boopli stores your data in Home Assistant. You don’t need a Boopli account.

Boopli only sends data to an AI service when you ask it to. If you use AI help or Ask Claude, the service you choose receives your chore, your answers and any room notes or photos you share. A cloud provider may keep that data.

## Languages

Boopli speaks English, German, Dutch, French and Spanish. It follows your Home Assistant language by default. To choose another language for this browser, open **Settings → Language** in Boopli.

## Learn more

- 🚀 [Set up Boopli](https://sandschi.github.io/Boopli/setup/)
- ✅ [Chores and schedules](https://sandschi.github.io/Boopli/chores/)
- 🔔 [Nudges](https://sandschi.github.io/Boopli/nudges/)
- 🐾 [Your pet](https://sandschi.github.io/Boopli/pet/)
- 🖥️ [Wall board](https://sandschi.github.io/Boopli/wall-board/)
- ✨ [AI help](https://sandschi.github.io/Boopli/ai-help/)
- 💾 [Your data and backups](https://sandschi.github.io/Boopli/data-and-backups/)
- 🛠️ [Development](https://sandschi.github.io/Boopli/development/)

Found a bug or have an idea? [Open an issue](https://github.com/sandschi/Boopli/issues).

## License

[MIT](LICENSE). Boopli includes the Itim font under the SIL Open Font License 1.1. You’ll find `OFL.txt` alongside the font files in `custom_components/boopli/frontend/fonts`.
