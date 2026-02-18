# ZombieBlaster - Game Design Document

**Version:** 0.2  
**Last Updated:** 2026-02-18  
**Platform:** Web (Browser)

---

## 1. Game Overview

### 1.1 Concept
A zombie-themed arcade shooting gallery. Players face a fixed first-person view as cardboard cutout-style zombies pop up from various distances and roll toward them on tracks. Shoot them to flip them down and score points. Survive as long as possible while managing ammo and upgrading your arsenal.

Think: **Duck Hunt meets House of the Dead meets carnival shooting gallery**

### 1.2 Genre
First-person arcade shooter / Shooting gallery

### 1.3 Target Audience
- Casual gamers looking for quick, satisfying gameplay
- Fans of retro arcade aesthetics
- Players who enjoy score-chasing and upgrade loops

### 1.4 Unique Selling Points
- Nostalgic shooting gallery aesthetic with zombie theme
- Satisfying "flip-back" target mechanics
- Simple to learn, challenging to master
- Upgrade system adds depth to arcade simplicity

---

## 2. Gameplay

### 2.1 Core Loop
1. Zombies pop up at various depths/lanes
2. Zombies roll toward the player on tracks
3. Player clicks to shoot zombies before they reach the front
4. Killed zombies flip back down → earn points + resources
5. Zombies that reach the player deal damage
6. Spend points/resources between waves on upgrades
7. Survive as long as possible, chase high scores

### 2.2 Controls
- **Mouse:** Aim (cursor position)
- **Left Click:** Shoot
- **R / Right Click:** Reload (if ammo system)
- *Future: Touch support for mobile*

### 2.3 Player Mechanics
- Fixed position (no movement)
- Crosshair follows mouse cursor
- Health bar (damage when zombies reach you)
- Ammo counter (reload mechanic)

### 2.4 Progression System
**Within a run:**
- Earn points per kill
- Earn currency/resources for upgrades
- Difficulty escalates over time (more zombies, faster, tougher types)

**Upgrades (bought between waves or in real-time?):**
- Gun damage
- Fire rate
- Magazine size
- Reload speed
- Different weapon types (shotgun spread, piercing rounds, etc.)

---

## 3. Enemies

### 3.1 Zombie Types
| Type | Description | Behavior | HP | Points |
|------|-------------|----------|-----|--------|
| Basic Walker | Standard cardboard zombie | Slow roll toward player | 1 | 10 |
| Runner | Tattered, leaning forward | Faster movement | 1 | 25 |
| Tank | Big, bulky cutout | Slow but takes multiple hits | 3 | 50 |
| Crawler | Low to ground | Harder to hit (smaller target) | 1 | 30 |
| *More TBD* | | | | |

### 3.2 Boss Enemies
*TBD - Maybe a giant cutout that takes many hits and has attack patterns?*

---

## 4. Weapons & Items

### 4.1 Starting Loadout
- Basic Pistol (moderate damage, moderate fire rate, 12-round magazine)

### 4.2 Weapon Upgrades / Variants
- **Revolver:** Higher damage, slower fire rate, 6 rounds
- **SMG:** Low damage, high fire rate, 30 rounds
- **Shotgun:** Spread shot, can hit multiple targets, slow reload
- **Rifle:** High damage, slow fire rate, piercing (hits multiple depths?)

### 4.3 Upgrade Categories
- **Damage:** Increase bullet damage
- **Fire Rate:** Decrease time between shots
- **Mag Size:** More bullets before reload
- **Reload Speed:** Faster reloads
- **Crit Chance:** Chance for instant kill
- *Maybe: Special ammo types (explosive, incendiary)*

### 4.4 Consumables / Power-ups (spawn on field?)
- **Ammo Box:** Instant reload
- **Health Pack:** Restore HP
- **Nuke:** Clear all current zombies
- **Slow-Mo:** Temporary bullet time

---

## 5. Levels / Environment

### 5.1 Setting
Shooting gallery / arcade aesthetic. Think:
- Painted backdrop (graveyard? ruined city? spooky carnival?)
- Visible "tracks" or lanes that zombies roll along
- Depth layers (foreground, midground, background targets)

### 5.2 Level Structure
**V1: Single endless level**
- Waves of increasing difficulty
- Short break between waves for upgrades
- Game ends when HP reaches 0

**Future:**
- Multiple themed environments
- Level-specific zombie types
- Boss waves

### 5.3 Depth/Lane System
- 3-5 depth layers (far to near)
- Zombies spawn in back layers, roll forward
- Farther zombies = smaller on screen, harder to click
- Zombies reaching the front (player) = damage taken

---

## 6. Art & Audio

### 6.1 Visual Style
- 2D sprites with depth (parallax/scaling to simulate 3D)
- Cardboard cutout aesthetic for zombies
- Hand-painted or stylized backgrounds
- Arcade cabinet UI framing?

### 6.2 Color Palette
- Spooky but fun (purple, green, orange Halloween vibes?)
- Or gritty carnival (faded colors, rust, worn wood)
- *TBD based on art direction*

### 6.3 Audio Direction
- Punchy, satisfying gunshot SFX
- Cartoony "bonk" or mechanical sound when zombies flip down
- Arcade-style music (chiptune? synth-horror?)
- Zombie groans (comical or creepy?)

---

## 7. Technical

### 7.1 Engine / Framework
*TBD - See discussion below*

**Candidates:**
- **Phaser 3** - Popular, mature, great for 2D, big community
- **PixiJS** - Fast 2D renderer, more low-level control
- **Three.js** - Could place 2D sprites in 3D space for real depth
- **Kaboom.js** - Simple, fast prototyping
- **Vanilla Canvas** - Maximum control, no dependencies

### 7.2 Target Performance
- Resolution: 1920x1080 (scale down responsively)
- FPS: 60
- Load time: < 3 seconds

### 7.3 Browser Support
- Chrome, Firefox, Edge, Safari (modern versions)
- Mobile browsers (touch support in future)

---

## 8. Monetization
*V1: Free, no monetization*
*Future options: Ads, cosmetic unlocks, donation link*

---

## 9. Milestones

| Milestone | Description | Target Date |
|-----------|-------------|-------------|
| **Prototype** | Single zombie type, shooting, flip animation, basic scoring | |
| **Core Loop** | Multiple zombie types, waves, damage system, game over | |
| **Upgrades** | Between-wave shop, upgrade system working | |
| **Polish** | Art pass, sound, UI, juice | |
| **Release** | Ship V1! | |

---

## 10. Open Questions
- [ ] Upgrades: Between waves (pause) or real-time (risk/reward)?
- [ ] Ammo: Unlimited with reload, or finite requiring pickups?
- [ ] Art style: Spooky-cute or grungy-horror?
- [ ] Scoring: Just points, or leaderboards?
- [ ] Framework choice (see below)

---

## 11. Framework Discussion

### Requirements:
- 2D rendering with depth/scaling (sprites get bigger as they approach)
- Good click/hit detection
- Sprite animation support
- Audio support
- Fast load times (no heavy engine)
- Easy to deploy to web

### Options:

**Phaser 3**
- ✅ Batteries included (physics, audio, input, scenes)
- ✅ Huge community, tons of examples
- ✅ Built-in scaling/camera systems
- ⚠️ Slightly heavier than pure PixiJS
- Good for: Getting a full game running fast

**PixiJS**
- ✅ Extremely fast 2D rendering
- ✅ Lightweight, flexible
- ⚠️ No built-in game systems (DIY physics, scenes, etc.)
- Good for: Performance-critical, custom architecture

**Three.js (2D sprites in 3D space)**
- ✅ True depth positioning (Z-axis)
- ✅ Could enable cool effects (camera shake, depth of field)
- ⚠️ Overkill? More complex setup
- Good for: If we want real 3D depth effects later

**Kaboom.js**
- ✅ Very simple API, fast to prototype
- ✅ Fun, lightweight
- ⚠️ Less mature, smaller community
- Good for: Quick jams, simple games

---

*This is a living document. We'll flesh it out as we go!*
