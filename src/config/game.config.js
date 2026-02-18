/**
 * Game Configuration
 * 
 * Central configuration for game-wide settings.
 * Modify these values to change core game behavior without touching code.
 */

export const GAME_CONFIG = {
  // ===================
  // DEBUG SETTINGS
  // ===================
  
  /** Show debug visualizations (spawn lines, hitboxes, etc.) */
  DEBUG_MODE: false,
  
  
  // ===================
  // DISPLAY SETTINGS
  // ===================
  
  /** Game width in pixels */
  WIDTH: 1280,
  
  /** Game height in pixels */
  HEIGHT: 720,
  
  /** Background color (hex) */
  BACKGROUND_COLOR: 0x1a1a2e,
  
  
  // ===================
  // PLAYER SETTINGS
  // ===================
  
  /** Starting health points */
  STARTING_HEALTH: 100,
  
  /** Maximum health (for upgrades) */
  MAX_HEALTH: 150,
  
  /** Damage taken when a zombie reaches the player */
  ZOMBIE_CONTACT_DAMAGE: 10,
  
  /** Invincibility frames after taking damage (milliseconds) */
  DAMAGE_COOLDOWN_MS: 500,
  
  
  // ===================
  // SCORING
  // ===================
  
  /** Points multiplier for combo kills */
  COMBO_MULTIPLIER: 1.5,
  
  /** Time window to maintain combo (milliseconds) */
  COMBO_TIMEOUT_MS: 2000,
  
  
  // ===================
  // DEPTH SYSTEM
  // ===================
  // Zombies start at FAR_DEPTH and move toward NEAR_DEPTH
  // When they reach NEAR_DEPTH, they damage the player
  
  /** Depth value for newly spawned zombies (far away, appear small) */
  FAR_DEPTH: 0.2,
  
  /** Depth value when zombie reaches the player (full size) */
  NEAR_DEPTH: 1.0,
  
  /** Minimum sprite scale at far depth */
  MIN_SCALE: 0.25,
  
  /** Maximum sprite scale at near depth */
  MAX_SCALE: 1.1,
  
  /** Y position at far depth (higher on screen = further away) */
  // Should align with where dark foreground meets hills (~height * 0.72)
  FAR_Y_POSITION: 520,
  
  /** Y position at near depth (lower on screen = closer) */
  // Foreground position, zombies "reach" the player here
  NEAR_Y_POSITION: 650,
  
  
  // ===================
  // SPAWN LANES
  // ===================
  // X positions where zombies can spawn (left to right)
  
  SPAWN_LANES: [200, 400, 640, 880, 1080],
  
  
  // ===================
  // UI SETTINGS
  // ===================
  
  /** Font family for UI text */
  UI_FONT: 'Arial',
  
  /** Primary UI color */
  UI_COLOR: '#ffffff',
  
  /** Health bar color */
  HEALTH_BAR_COLOR: 0xff4444,
  
  /** Health bar background color */
  HEALTH_BAR_BG_COLOR: 0x333333,
};

export default GAME_CONFIG;
