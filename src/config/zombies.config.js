/**
 * Zombie Configuration
 * 
 * Define all zombie types here. To add a new zombie:
 * 1. Add the sprite image to assets/images/zombies/
 * 2. Add a new entry to ZOMBIE_TYPES below
 * 3. The game will automatically load and use it
 * 
 * See docs/ADDING_ZOMBIES.md for detailed instructions.
 */

export const ZOMBIE_TYPES = {
  /**
   * Basic Walker
   * The standard zombie - slow, easy to kill, good for learning
   */
  basic: {
    /** Unique identifier (must match the key) */
    id: 'basic',
    
    /** Display name shown in UI */
    name: 'Walker',
    
    /** Sprite file in assets/images/zombies/ (without path) */
    sprite: 'zombie_basic.png',
    
    /** Fallback color if sprite not found (for placeholder) */
    fallbackColor: 0x4a7c4e,
    
    /** Health points - how many hits to kill */
    health: 1,
    
    /** Movement speed - depth units per second (higher = faster) */
    speed: 0.15,
    
    /** Points awarded on kill */
    points: 10,
    
    /** Width of the hitbox in pixels (at scale 1.0) */
    hitboxWidth: 80,
    
    /** Height of the hitbox in pixels (at scale 1.0) */
    hitboxHeight: 120,
    
    /** Spawn weight - higher = more common (relative to other types) */
    spawnWeight: 10,
    
    /** Minimum wave number before this zombie can appear */
    minWave: 1,
  },
  
  /**
   * Runner
   * Fast but fragile - creates urgency
   */
  runner: {
    id: 'runner',
    name: 'Runner',
    sprite: 'zombie_runner.png',
    fallbackColor: 0x8b4513,
    health: 1,
    speed: 0.3,
    points: 25,
    hitboxWidth: 60,
    hitboxHeight: 110,
    spawnWeight: 5,
    minWave: 2,
  },
  
  /**
   * Tank
   * Slow but tough - requires multiple hits
   */
  tank: {
    id: 'tank',
    name: 'Tank',
    sprite: 'zombie_tank.png',
    fallbackColor: 0x5c3d2e,
    health: 3,
    speed: 0.1,
    points: 50,
    hitboxWidth: 100,
    hitboxHeight: 140,
    spawnWeight: 3,
    minWave: 3,
  },
  
  /**
   * Crawler
   * Low profile, harder to hit
   */
  crawler: {
    id: 'crawler',
    name: 'Crawler',
    sprite: 'zombie_crawler.png',
    fallbackColor: 0x3d5c3d,
    health: 1,
    speed: 0.2,
    points: 30,
    hitboxWidth: 90,
    hitboxHeight: 60,
    spawnWeight: 4,
    minWave: 4,
  },
};

/**
 * Get an array of all zombie types (useful for iteration)
 */
export function getAllZombieTypes() {
  return Object.values(ZOMBIE_TYPES);
}

/**
 * Get zombie types available for a specific wave
 * @param {number} waveNumber - Current wave number
 * @returns {Array} Array of zombie type configs available this wave
 */
export function getZombieTypesForWave(waveNumber) {
  return getAllZombieTypes().filter(zombie => zombie.minWave <= waveNumber);
}

/**
 * Select a random zombie type based on spawn weights
 * @param {Array} availableTypes - Array of zombie configs to choose from
 * @returns {Object} Selected zombie type config
 */
export function selectWeightedZombieType(availableTypes) {
  const totalWeight = availableTypes.reduce((sum, z) => sum + z.spawnWeight, 0);
  let random = Math.random() * totalWeight;
  
  for (const zombieType of availableTypes) {
    random -= zombieType.spawnWeight;
    if (random <= 0) {
      return zombieType;
    }
  }
  
  // Fallback to last type (shouldn't happen)
  return availableTypes[availableTypes.length - 1];
}

export default ZOMBIE_TYPES;
