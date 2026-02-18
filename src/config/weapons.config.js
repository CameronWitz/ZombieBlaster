/**
 * Weapon Configuration
 * 
 * Define all weapons and their stats here.
 * Players start with the 'pistol' and can upgrade or unlock others.
 */

export const WEAPONS = {
  /**
   * Pistol - Starting weapon
   * Balanced all-around choice
   */
  pistol: {
    /** Unique identifier */
    id: 'pistol',
    
    /** Display name */
    name: 'Pistol',
    
    /** Damage per bullet */
    damage: 1,
    
    /** Shots per second */
    fireRate: 3,
    
    /** Bullets per magazine */
    magazineSize: 12,
    
    /** Time to reload in milliseconds */
    reloadTimeMs: 1000,
    
    /** Sprite for the weapon (optional, for UI) */
    sprite: 'weapon_pistol.png',
    
    /** Sound effect key for firing */
    fireSound: 'pistol_fire',
    
    /** Sound effect key for reloading */
    reloadSound: 'reload',
    
    /** Cost to unlock (0 = starting weapon) */
    unlockCost: 0,
  },
  
  /**
   * Revolver - High power, low capacity
   */
  revolver: {
    id: 'revolver',
    name: 'Revolver',
    damage: 2,
    fireRate: 1.5,
    magazineSize: 6,
    reloadTimeMs: 1500,
    sprite: 'weapon_revolver.png',
    fireSound: 'revolver_fire',
    reloadSound: 'reload',
    unlockCost: 500,
  },
  
  /**
   * SMG - Spray and pray
   */
  smg: {
    id: 'smg',
    name: 'SMG',
    damage: 1,
    fireRate: 8,
    magazineSize: 30,
    reloadTimeMs: 1800,
    sprite: 'weapon_smg.png',
    fireSound: 'smg_fire',
    reloadSound: 'reload',
    unlockCost: 750,
  },
  
  /**
   * Shotgun - Spread damage (hits area)
   */
  shotgun: {
    id: 'shotgun',
    name: 'Shotgun',
    damage: 1,
    fireRate: 1,
    magazineSize: 8,
    reloadTimeMs: 2000,
    sprite: 'weapon_shotgun.png',
    fireSound: 'shotgun_fire',
    reloadSound: 'reload',
    unlockCost: 1000,
    
    /** Special property: spread radius in pixels */
    spreadRadius: 100,
  },
};

/**
 * Upgrade multipliers per level
 * Each upgrade level multiplies the base stat
 */
export const UPGRADE_LEVELS = {
  damage: {
    name: 'Damage',
    description: 'Increase bullet damage',
    maxLevel: 5,
    costPerLevel: [100, 200, 400, 800, 1600],
    multiplierPerLevel: [1.0, 1.25, 1.5, 1.75, 2.0, 2.5],
  },
  
  fireRate: {
    name: 'Fire Rate',
    description: 'Shoot faster',
    maxLevel: 5,
    costPerLevel: [100, 200, 400, 800, 1600],
    multiplierPerLevel: [1.0, 1.2, 1.4, 1.6, 1.8, 2.0],
  },
  
  magazineSize: {
    name: 'Magazine',
    description: 'More bullets before reloading',
    maxLevel: 5,
    costPerLevel: [75, 150, 300, 600, 1200],
    multiplierPerLevel: [1.0, 1.25, 1.5, 1.75, 2.0, 2.5],
  },
  
  reloadSpeed: {
    name: 'Reload Speed',
    description: 'Reload faster',
    maxLevel: 5,
    costPerLevel: [75, 150, 300, 600, 1200],
    // Note: This DIVIDES reload time, so higher = faster reload
    multiplierPerLevel: [1.0, 1.2, 1.4, 1.6, 1.8, 2.0],
  },
};

/**
 * Get weapon with upgrades applied
 * @param {string} weaponId - Weapon identifier
 * @param {Object} upgrades - Current upgrade levels { damage: 2, fireRate: 1, ... }
 * @returns {Object} Weapon config with upgraded stats
 */
export function getUpgradedWeapon(weaponId, upgrades = {}) {
  const baseWeapon = WEAPONS[weaponId];
  if (!baseWeapon) return null;
  
  return {
    ...baseWeapon,
    damage: baseWeapon.damage * (UPGRADE_LEVELS.damage.multiplierPerLevel[upgrades.damage || 0]),
    fireRate: baseWeapon.fireRate * (UPGRADE_LEVELS.fireRate.multiplierPerLevel[upgrades.fireRate || 0]),
    magazineSize: Math.floor(baseWeapon.magazineSize * (UPGRADE_LEVELS.magazineSize.multiplierPerLevel[upgrades.magazineSize || 0])),
    reloadTimeMs: Math.floor(baseWeapon.reloadTimeMs / (UPGRADE_LEVELS.reloadSpeed.multiplierPerLevel[upgrades.reloadSpeed || 0])),
  };
}

export default WEAPONS;
