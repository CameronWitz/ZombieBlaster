/**
 * Wave Configuration
 * 
 * Controls how zombie waves spawn and scale in difficulty.
 * Tweak these values to adjust game pacing and difficulty curve.
 */

export const WAVE_CONFIG = {
  // ===================
  // TIMING
  // ===================
  
  /** Delay before first wave starts (milliseconds) */
  INITIAL_DELAY_MS: 2000,
  
  /** Delay between waves (milliseconds) */
  WAVE_BREAK_MS: 3000,
  
  /** Base time between zombie spawns (milliseconds) */
  BASE_SPAWN_INTERVAL_MS: 1500,
  
  /** Minimum spawn interval (never faster than this) */
  MIN_SPAWN_INTERVAL_MS: 400,
  
  
  // ===================
  // WAVE SCALING
  // ===================
  
  /** Base number of zombies in wave 1 */
  BASE_ZOMBIE_COUNT: 5,
  
  /** Additional zombies per wave */
  ZOMBIES_PER_WAVE: 3,
  
  /** Maximum zombies in a single wave */
  MAX_ZOMBIES_PER_WAVE: 50,
  
  /** Spawn interval reduction per wave (milliseconds) */
  SPAWN_INTERVAL_REDUCTION_PER_WAVE: 50,
  
  /** Speed multiplier increase per wave (compounds) */
  SPEED_MULTIPLIER_PER_WAVE: 1.05,
  
  /** Maximum speed multiplier */
  MAX_SPEED_MULTIPLIER: 2.5,
  
  
  // ===================
  // SIMULTANEOUS SPAWNS
  // ===================
  
  /** Wave number when double spawns can start */
  DOUBLE_SPAWN_WAVE: 5,
  
  /** Wave number when triple spawns can start */
  TRIPLE_SPAWN_WAVE: 10,
  
  /** Chance of double spawn (0-1) when eligible */
  DOUBLE_SPAWN_CHANCE: 0.2,
  
  /** Chance of triple spawn (0-1) when eligible */
  TRIPLE_SPAWN_CHANCE: 0.1,
};

/**
 * Calculate wave parameters for a given wave number
 * @param {number} waveNumber - Current wave (1-indexed)
 * @returns {Object} Wave configuration
 */
export function getWaveParams(waveNumber) {
  const zombieCount = Math.min(
    WAVE_CONFIG.BASE_ZOMBIE_COUNT + (waveNumber - 1) * WAVE_CONFIG.ZOMBIES_PER_WAVE,
    WAVE_CONFIG.MAX_ZOMBIES_PER_WAVE
  );
  
  const spawnInterval = Math.max(
    WAVE_CONFIG.BASE_SPAWN_INTERVAL_MS - (waveNumber - 1) * WAVE_CONFIG.SPAWN_INTERVAL_REDUCTION_PER_WAVE,
    WAVE_CONFIG.MIN_SPAWN_INTERVAL_MS
  );
  
  const speedMultiplier = Math.min(
    Math.pow(WAVE_CONFIG.SPEED_MULTIPLIER_PER_WAVE, waveNumber - 1),
    WAVE_CONFIG.MAX_SPEED_MULTIPLIER
  );
  
  return {
    waveNumber,
    zombieCount,
    spawnInterval,
    speedMultiplier,
    canDoubleSpawn: waveNumber >= WAVE_CONFIG.DOUBLE_SPAWN_WAVE,
    canTripleSpawn: waveNumber >= WAVE_CONFIG.TRIPLE_SPAWN_WAVE,
  };
}

export default WAVE_CONFIG;
