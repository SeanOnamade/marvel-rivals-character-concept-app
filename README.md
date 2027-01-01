<div align="center">

# Marvel Rivals Ability Builder

**Create stunning custom hero ability pages that look straight out of the game**

[![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7-646cff?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[Live Demo](#) · [Report Bug](../../issues) · [Request Feature](../../issues)

</div>

---

## Examples

<div align="center">

| Doctor Strange | The Spot (Custom Hero) |
|:--------------:|:----------------------:|
| ![Doctor Strange Example](public/downloads/doctor-strange-ability-page%20(33).png) | ![The Spot Example](public/downloads/the-spot-ability-page%20(5).png) |

*These ability pages were created entirely within the app and exported as PNG*

</div>

---

## Screenshots

In-app views: **editor** on the left, **live preview** on the right (same frame you export as PNG).

### Getting started

<div align="center">

![Blank template with quick-start presets](public/post-screenshots/blank-template-quick-start.png)

_Pick **New Blank Template** or load a built-in preset; adjust **Preview Zoom** and use **Save Template** / **Load Template** for JSON._

</div>

### Full kit (Moveset tab)

<div align="center">

![Doctor Strange preset — Moveset tab](public/post-screenshots/doctor-strange-moveset-editor.png)

_Example preset with attacks, team-ups, ultimate, passives, and **colored text** in ability descriptions._

![The Spot concept — bracket tags in the editor](public/post-screenshots/the-spot-moveset-colored-text.png)

_Custom concept: `[green]` / `[orange]` tags in the form match highlights in the preview._

</div>

### Extra pages (Pages tab)

<div align="center">

![Gambit — additional page “Deck Abilities”](public/post-screenshots/gambit-pages-deck-abilities.png)

_**Pages** tab — add secondary pages (e.g. card-style **Deck Abilities**) with their own icons and layout._

![Cloak & Dagger — block-based page editor](public/post-screenshots/cloak-pages-block-editor.png)

_Block editor: headers, attacks, team-ups, columns, and spacing — built for complex kits._

</div>

### Portrait & banner (Appearance tab)

<div align="center">

![Elsa Bloodstone — Appearance and portrait tools](public/post-screenshots/elsa-bloodstone-appearance-editor.png)

_**Appearance** — portrait upload, **Remove BG**, banner color, fold options, and a full preview of the Elsa preset._

![Dagger concept — portrait and hero fields](public/post-screenshots/dagger-appearance-portrait-tools.png)

_Custom hero: role, difficulty, portrait pipeline (**Change / Remove BG / Crop**), and live card preview._

</div>

---

## Features

### Pixel-Perfect Design
Recreates the authentic Marvel Rivals in-game ability screen with diamond-shaped icons, glowing ultimates, yellow accent lines, and the signature dark brushed-metal aesthetic.

### Live Preview
See your changes instantly as you edit. What you see is exactly what you'll export.

### PC & Console Support
Switch between keyboard/mouse hotkeys (SHIFT, E, F, Q) and controller buttons (L1, R1, Triangle, L3+R3) with one click.

### Full Image Control
Upload hero portraits with precise positioning, scaling, cropping, and edge fade controls. Copy and paste crop values between images. Add hero logos that appear behind your character, from the built-in gallery or your own image.

### AI Background Removal
Remove backgrounds from uploaded hero portraits and logos with one click using built-in AI-powered background removal. No external tools needed.

### Save & Load Templates
- Save your work locally with thumbnail previews
- Export templates as JSON files to share with others
- Import templates from files
- Undo/redo support for all changes
- Autosaves in your browser and restores your last session when you come back

### Mobile Responsive
Full mobile support with a tabbed interface, touch-friendly controls, and native sharing via the Web Share API.

### Complete Customization
- Hero name, role, and difficulty rating
- Unlimited attacks, abilities, and passives
- Team-up abilities with partner hero icons
- Ultimate ability with glow effects
- Custom ability icons with scaling, positioning and cropping, plus a searchable gallery of stored icons
- Colored text highlights (green/blue/orange)
- Additional pages (like Gambit's card forms)
- Banner color and fold styling

### High-Quality Export
Export your creation as a crisp 1280×720 PNG image. On mobile, share directly to any app. On desktop, download as PNG.

---

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or higher

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/marvel-rivals-template.git
cd marvel-rivals-template

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## How to Use

1. **Choose a Starting Point**
   - Start with a blank template, or
   - Load a preset (Doctor Strange, The Spot, Gambit, Cloak & Dagger, Elsa Bloodstone, Taskmaster)
   - Import a template file shared by someone else

2. **Customize Your Hero**
   - Set the hero name, role (Strategist/Duelist/Vanguard), and difficulty
   - Upload a hero portrait and adjust positioning
   - Use "Remove Background" to clean up uploaded images
   - Choose your banner color and background

3. **Add Abilities**
   - Fill in attacks, abilities, passives, and ultimate
   - Click an empty icon to open the gallery, or upload a custom image
   - Click any image in the editor to view it larger and crop it
   - Use color tags like `[green]text[/green]` for highlights

4. **Configure Team-Ups**
   - Add team-up abilities with partner hero icons
   - Set whether your hero is the anchor or secondary

5. **Save & Export**
   - Save your template locally for later editing
   - Export as PNG to share your creation
   - Export as JSON to share the editable template

---

## Tech Stack

| Technology | Purpose |
|------------|---------|
| **React 19** | UI framework |
| **TypeScript** | Type safety |
| **Vite** | Lightning-fast dev server & build |
| **Tailwind CSS 4** | Utility-first styling |
| **modern-screenshot** | High-quality PNG export |
| **@imgly/background-removal** | AI-powered background removal |
| **Lucide React** | Beautiful icons |
| **@vercel/analytics** | Optional usage analytics when deployed on Vercel |

---

## Project Structure

```
marvel-rivals-template/
├── public/
│   ├── backgrounds/      # Gallery background images
│   ├── downloads/        # Sample templates (JSON + PNG)
│   ├── fonts/            # Local fonts (e.g. Matthan Sans)
│   ├── hero-icons/       # All hero avatar icons
│   ├── icons/            # Ability icons by hero, plus gallery index.json
│   ├── logos/            # Hero logo images
│   ├── role-icons/       # Strategist/Duelist/Vanguard badges
│   ├── post-screenshots/ # README / promo in-app screenshots
│   └── ui/               # UI elements (buttons, banners, etc.)
├── src/
│   ├── components/
│   │   ├── AbilityPageRenderer.tsx  # Main preview canvas
│   │   ├── AbilityCard.tsx          # Single ability row in the preview
│   │   ├── FormEditor.tsx           # Editor panel with all controls
│   │   ├── HeroPortrait.tsx         # Hero image with controls
│   │   ├── ImageCropEditor.tsx      # Crop modal
│   │   ├── CollapsibleSection.tsx   # Mobile-friendly collapsible UI
│   │   ├── DifficultyStars.tsx      # Star rating display
│   │   └── ExportButton.tsx         # Export/share button
│   ├── hooks/
│   │   └── useHistory.ts            # Undo/redo state history
│   ├── types.ts          # TypeScript interfaces & presets
│   ├── utils.ts          # Helper functions (export, templates)
│   ├── App.tsx           # Main application
│   ├── main.tsx          # React entry point
│   └── index.css         # Tailwind v4 @theme, global & responsive styles
├── docs/
│   └── USER_TEMPLATES_PLAN.md  # Template system documentation
├── postcss.config.js
├── tailwind.config.js
└── package.json
```

---

## Customization

### Adding New Hero Presets

Edit `src/types.ts` and add to the `HERO_PRESETS` array:

```typescript
export const HERO_PRESETS: HeroPresetConfig[] = [
  // ... existing presets
  {
    name: 'Your Hero',
    getData: () => ({
      name: 'HERO NAME',
      role: 'Duelist',
      difficulty: 3,
      // ... full hero data
    }),
  },
];
```

### Adding Ability Icons to the Gallery

Store ability icons under `public/icons/`, grouped by hero folder:

```
public/icons/doctor-strange/eye-of-agamotto.png
public/icons/gambit/kinetic-cards.png
```

Then rebuild the gallery index:

```bash
npm run icons:index
```

The editor reads `public/icons/index.json`, so new files show up in the ability icon gallery after that command.

Hero ability icons were sourced from [PSYLOCKE.GG](https://psylocke.gg/assets?category=hero-ability-icons), with Deadpool's and Hulk's from [rivalskins.com](https://rivalskins.com/assets/). The list is in `scripts/ability-icon-sources.json`, and `npm run icons:download` fetches any that are missing.

Hero logos were sourced from [rivalskins.com](https://rivalskins.com/assets/hero-logos/), with Gorr's and Dracula's from the [Marvel Rivals Wiki](https://marvelrivals.fandom.com/).

Taskmaster art is by [Jackson Caspersz](https://www.instagram.com/jackson_caspersz/). Credits shown on the site are listed in `src/components/CreditsButton.tsx`.

### Color Scheme

With **Tailwind CSS v4**, the Marvel Rivals palette is defined in `src/index.css` inside the `@theme` block (colors, fonts, and glow shadows). The same color names are also listed in `tailwind.config.js` under `theme.extend.colors` for consistency with tooling.

- `marvel-dark`: #1a1a1a (main background)
- `marvel-metal`: #2a2a2a (card/panel backgrounds)
- `marvel-yellow`: #f4c430 (primary accent)
- `marvel-accent`: #ffd700 (secondary accent)

---

## Contributing

Contributions are welcome! Feel free to:

- Report bugs
- Suggest features
- Add new hero presets
- Submit pull requests

---

## License

MIT License - use this project however you like!

---

## Disclaimer

This is a **fan-made tool** and is not affiliated with, endorsed by, or connected to Marvel, NetEase Games, or any official Marvel Rivals properties. All Marvel characters and related elements are trademarks of Marvel Entertainment, LLC.

---

<div align="center">

**Made with ❤️ for the Marvel Rivals community**

*If you find this useful, consider giving it a ⭐!*

</div>
