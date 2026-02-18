# 🧟 ZombieBlaster

A zombie-themed arcade shooting gallery game built with Phaser 3.

**Think:** Duck Hunt meets House of the Dead meets carnival shooting gallery

## 🎮 Gameplay

- Zombies appear as cardboard cutout targets that roll toward you
- Click to shoot them before they reach you
- Survive as long as possible and chase high scores
- Upgrade your weapons between waves

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm (comes with Node.js)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd ZombieBlaster

# Install dependencies
npm install
```

### Running Locally

```bash
# Start the development server
npm run dev
```

This will:
- Start a local server at `http://localhost:3000`
- Open your browser automatically
- Enable hot reloading (changes appear instantly)

### Building for Production

```bash
# Create optimized build
npm run build

# Preview the production build locally
npm run preview
```

The built files will be in the `dist/` folder, ready to deploy.

---

## 📁 Project Structure

```
ZombieBlaster/
├── index.html              # Entry HTML file
├── package.json            # Dependencies and scripts
├── vite.config.js          # Build tool configuration
│
├── src/                    # Source code
│   ├── main.js             # Game initialization
│   │
│   ├── config/             # ⭐ Game configuration (edit these!)
│   │   ├── game.config.js    # Display, player settings, UI
│   │   ├── zombies.config.js # Zombie types and stats
│   │   ├── weapons.config.js # Weapons and upgrades
│   │   └── waves.config.js   # Wave spawning rules
│   │
│   ├── scenes/             # Phaser scenes (game states)
│   │   ├── BootScene.js      # Asset loading
│   │   ├── MenuScene.js      # Title screen
│   │   ├── GameScene.js      # Main gameplay
│   │   └── GameOverScene.js  # Game over screen
│   │
│   ├── entities/           # Game objects
│   │   ├── Zombie.js         # Zombie class
│   │   └── Player.js         # Player state
│   │
│   ├── managers/           # Game systems
│   │   └── WaveManager.js    # Wave spawning logic
│   │
│   └── utils/              # Helper functions
│       └── helpers.js
│
├── assets/                 # Game assets
│   ├── images/
│   │   ├── zombies/          # Zombie sprites go here
│   │   ├── backgrounds/
│   │   ├── ui/
│   │   └── weapons/
│   └── audio/
│       ├── sfx/
│       └── music/
│
├── docs/                   # Documentation
│   └── ADDING_ZOMBIES.md     # Guide for adding zombies
│
└── GDD.md                  # Game Design Document
```

---

## 🎨 For Designers

### Adding New Zombies

See [docs/ADDING_ZOMBIES.md](docs/ADDING_ZOMBIES.md) for a complete guide.

**Quick version:**
1. Add image to `assets/images/zombies/`
2. Add config entry in `src/config/zombies.config.js`
3. Done!

### Tweaking Balance

All gameplay numbers are in the config files:

| What to change | File |
|----------------|------|
| Zombie stats (HP, speed, points) | `src/config/zombies.config.js` |
| Weapon stats (damage, fire rate) | `src/config/weapons.config.js` |
| Wave pacing, difficulty curve | `src/config/waves.config.js` |
| Player health, game dimensions | `src/config/game.config.js` |

---

## 🔧 For Developers

### Tech Stack

- **[Phaser 3](https://phaser.io/)** - 2D game framework
- **[Vite](https://vitejs.dev/)** - Build tool & dev server
- **Vanilla JavaScript** - ES modules, no framework

### Key Concepts

**Phaser Scenes**: The game flows through scenes:
```
BootScene → MenuScene → GameScene → GameOverScene → MenuScene...
```

**Depth System**: Zombies don't move in 2D space. Instead:
- They have a `depth` value from 0 (far) to 1 (near)
- Sprites scale based on depth (small → large)
- Y position changes with depth (top → bottom)
- This creates the illusion of 3D movement on tracks

**Data-Driven Design**: All zombie types, weapons, and wave parameters are defined in config files. Add content without touching game logic.

### Code Style

- All files use ES modules (`import`/`export`)
- Classes for entities and managers
- Heavy commenting for Phaser newcomers
- No magic numbers - constants in config files

---

## 📝 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |

---

## 🗺️ Roadmap

See [GDD.md](GDD.md) for the full game design document.

**Current Status:** Prototype (basic shooting + zombies)

**Upcoming:**
- [ ] Sound effects and music
- [ ] Upgrade shop between waves
- [ ] More zombie types
- [ ] Power-ups
- [ ] Multiple levels/environments
- [ ] Leaderboards

---

## 📄 License

MIT

---

*Made with 🧟 and ☕*
