# Adding New Zombie Types

This guide explains how to add new zombie types to ZombieBlaster.

## Quick Start

1. **Add your image** to `assets/images/zombies/`
2. **Add a config entry** in `src/config/zombies.config.js`
3. **Restart the dev server** - that's it!

---

## Step 1: Create the Sprite

### Image Requirements
- **Format:** PNG with transparency (recommended)
- **Size:** Height should be 100-150px at "full size" (scale 1.0)
- **Style:** Cardboard cutout / shooting gallery target look
- **Orientation:** Facing forward, standing upright

### Naming Convention
- `zombie_[type].png`
- Examples: `zombie_basic.png`, `zombie_runner.png`, `zombie_clown.png`

### Tips
- Keep the design simple and readable at small sizes
- Make sure it's clear what's a "hittable" area
- Consider how it will look scaled down to 30% (far away)

---

## Step 2: Add the Configuration

Open `src/config/zombies.config.js` and add a new entry to `ZOMBIE_TYPES`:

```javascript
export const ZOMBIE_TYPES = {
  // ... existing zombies ...

  /**
   * Your New Zombie
   * Description of what makes this zombie unique
   */
  myNewZombie: {
    // REQUIRED: Unique identifier (must match the key)
    id: 'myNewZombie',

    // REQUIRED: Display name (shown in UI)
    name: 'New Zombie',

    // REQUIRED: Sprite filename in assets/images/zombies/
    sprite: 'zombie_mynewzombie.png',

    // Fallback color if sprite fails to load
    // Use a hex color that represents this zombie type
    fallbackColor: 0x8b0000,  // Dark red

    // REQUIRED: Hit points - how many shots to kill
    // 1 = one-shot kill, 3 = tank, etc.
    health: 1,

    // REQUIRED: Movement speed (depth units per second)
    // 0.1 = slow, 0.2 = medium, 0.3 = fast
    speed: 0.2,

    // REQUIRED: Points awarded on kill
    // More points for harder zombies
    points: 25,

    // REQUIRED: Hitbox dimensions (pixels at scale 1.0)
    // This affects click detection
    hitboxWidth: 80,
    hitboxHeight: 120,

    // REQUIRED: Spawn weight (relative frequency)
    // Higher = more common (10 = very common, 1 = rare)
    spawnWeight: 5,

    // REQUIRED: First wave this zombie appears
    // Introduces variety as game progresses
    minWave: 2,
  },
};
```

---

## Configuration Reference

| Property | Type | Description |
|----------|------|-------------|
| `id` | string | Unique identifier (must match object key) |
| `name` | string | Display name for UI |
| `sprite` | string | Filename in `assets/images/zombies/` |
| `fallbackColor` | hex number | Color for placeholder if image missing |
| `health` | number | HP (1+ for multi-hit zombies) |
| `speed` | number | Depth/second (0.1-0.4 typical) |
| `points` | number | Score value on kill |
| `hitboxWidth` | number | Width for click detection (px) |
| `hitboxHeight` | number | Height for click detection (px) |
| `spawnWeight` | number | Relative spawn frequency |
| `minWave` | number | First wave this can appear |

---

## Balancing Tips

### Speed Guidelines
- `0.10` - Very slow (tank zombies)
- `0.15` - Slow (basic walker)
- `0.20` - Medium
- `0.25` - Fast
- `0.30+` - Very fast (use sparingly!)

### Point Values
- Base the points on difficulty to kill:
  - Easy (1 HP, slow): 10-20 pts
  - Medium (1 HP, fast OR 2 HP): 25-40 pts
  - Hard (3+ HP or tricky): 50+ pts

### Spawn Weights
- Common zombie: 8-10
- Uncommon: 4-6
- Rare: 1-3

---

## Testing Your Zombie

1. Run `npm run dev`
2. Play to the wave where your zombie appears (`minWave`)
3. Check:
   - Does it display correctly at all scales?
   - Is the hitbox accurate?
   - Is the difficulty balanced?
   - Does the fallback placeholder work? (rename sprite temporarily)

---

## Example: Adding a Clown Zombie

```javascript
clown: {
  id: 'clown',
  name: 'Zombie Clown',
  sprite: 'zombie_clown.png',
  fallbackColor: 0xff69b4,  // Hot pink
  health: 2,
  speed: 0.25,
  points: 40,
  hitboxWidth: 90,
  hitboxHeight: 130,
  spawnWeight: 3,
  minWave: 5,
},
```

Sprite: `assets/images/zombies/zombie_clown.png`

---

## Troubleshooting

**Zombie doesn't appear:**
- Check `minWave` - play until that wave
- Check `spawnWeight` - if too low, may be rare
- Check browser console for errors

**Sprite shows as colored rectangle:**
- Image file not found
- Check filename matches `sprite` property exactly
- Check file is in `assets/images/zombies/`

**Hitbox feels wrong:**
- Adjust `hitboxWidth` and `hitboxHeight`
- These are the *clickable* area at full scale
- Test at various depths (small/far vs large/close)

---

Questions? Check the main GDD.md or ask the team!
