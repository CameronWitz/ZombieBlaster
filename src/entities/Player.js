/**
 * Player Entity
 * 
 * PURPOSE:
 * Manages the player's state: health, weapons, ammo, upgrades.
 * Note: The player has no position/sprite - they're "behind the camera"
 * in this fixed shooting gallery style game.
 * 
 * RESPONSIBILITIES:
 * - Track health and handle damage
 * - Manage current weapon and ammo
 * - Handle shooting mechanics (fire rate, reload)
 * - Track upgrade levels
 */

import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/game.config.js';
import { WEAPONS, getUpgradedWeapon } from '../config/weapons.config.js';

export class Player {
  /**
   * Create a new player
   * 
   * @param {Phaser.Scene} scene - The game scene
   */
  constructor(scene) {
    /** Reference to the game scene */
    this.scene = scene;
    
    /** Current health */
    this.health = GAME_CONFIG.STARTING_HEALTH;
    
    /** Maximum health */
    this.maxHealth = GAME_CONFIG.STARTING_HEALTH;
    
    /** Currently equipped weapon ID */
    this.currentWeaponId = 'pistol';
    
    /** Current ammo in magazine */
    this.currentAmmo = WEAPONS.pistol.magazineSize;
    
    /** Is the player currently reloading? */
    this.isReloading = false;
    
    /** Timestamp of last shot (for fire rate) */
    this.lastShotTime = 0;
    
    /** Upgrade levels for each stat */
    this.upgrades = {
      damage: 0,
      fireRate: 0,
      magazineSize: 0,
      reloadSpeed: 0,
    };
    
    /** Points/currency for buying upgrades */
    this.currency = 0;
    
    /** Timestamp when damage cooldown started (invincibility frames) */
    this.lastDamageTime = 0;
  }
  
  /**
   * Get the current weapon with upgrades applied
   * 
   * @returns {Object} Weapon configuration with upgraded stats
   */
  getCurrentWeapon() {
    return getUpgradedWeapon(this.currentWeaponId, this.upgrades);
  }
  
  /**
   * Check if the player can currently fire
   * 
   * @returns {boolean}
   */
  canShoot() {
    // Can't shoot while reloading
    if (this.isReloading) return false;
    
    // Can't shoot without ammo
    if (this.currentAmmo <= 0) {
      // Auto-reload when empty
      this.reload();
      return false;
    }
    
    // Check fire rate (time since last shot)
    const weapon = this.getCurrentWeapon();
    const fireInterval = 1000 / weapon.fireRate; // ms between shots
    const now = this.scene.time.now;
    
    if (now - this.lastShotTime < fireInterval) {
      return false;
    }
    
    return true;
  }
  
  /**
   * Fire the weapon
   * Call this after canShoot() returns true
   */
  shoot() {
    // Consume ammo
    this.currentAmmo--;
    
    // Record shot time
    this.lastShotTime = this.scene.time.now;
    
    // Play sound (if audio is set up)
    // const weapon = this.getCurrentWeapon();
    // this.scene.sound.play(weapon.fireSound);
  }
  
  /**
   * Start reloading
   */
  reload() {
    // Don't reload if already reloading
    if (this.isReloading) return;
    
    // Don't reload if magazine is full
    const weapon = this.getCurrentWeapon();
    if (this.currentAmmo >= weapon.magazineSize) return;
    
    this.isReloading = true;
    
    // Play reload sound
    if (this.scene.audio) {
      this.scene.audio.playReload();
    }
    
    // Update UI to show "RELOADING..."
    this.scene.updateUI();
    
    // Wait for reload time, then refill ammo
    this.scene.time.delayedCall(weapon.reloadTimeMs, () => {
      this.currentAmmo = weapon.magazineSize;
      this.isReloading = false;
      
      // Update UI
      this.scene.updateUI();
    });
  }
  
  /**
   * Take damage from a zombie
   * 
   * @param {number} damage - Amount of damage to take
   */
  takeDamage(damage) {
    const now = this.scene.time.now;
    
    // Check for invincibility frames
    if (now - this.lastDamageTime < GAME_CONFIG.DAMAGE_COOLDOWN_MS) {
      return;
    }
    
    // Take the damage
    this.health -= damage;
    this.lastDamageTime = now;
    
    // Clamp to 0
    this.health = Math.max(0, this.health);
    
    // Visual feedback: screen flash red
    this.scene.cameras.main.flash(200, 255, 0, 0, false, (camera, progress) => {
      // Callback during flash
    });
  }
  
  /**
   * Heal the player
   * 
   * @param {number} amount - Amount to heal
   */
  heal(amount) {
    this.health = Math.min(this.health + amount, this.maxHealth);
    this.scene.updateUI();
  }
  
  /**
   * Add currency (from killing zombies)
   * 
   * @param {number} amount - Amount to add
   */
  addCurrency(amount) {
    this.currency += amount;
  }
  
  /**
   * Switch to a different weapon
   * 
   * @param {string} weaponId - ID of the weapon to switch to
   */
  switchWeapon(weaponId) {
    if (!WEAPONS[weaponId]) {
      console.warn(`Unknown weapon: ${weaponId}`);
      return;
    }
    
    this.currentWeaponId = weaponId;
    const weapon = this.getCurrentWeapon();
    this.currentAmmo = weapon.magazineSize;
    this.isReloading = false;
  }
  
  /**
   * Purchase an upgrade
   * 
   * @param {string} stat - Which stat to upgrade (damage, fireRate, etc.)
   * @returns {boolean} Whether the upgrade was successful
   */
  purchaseUpgrade(stat) {
    // TODO: Implement upgrade purchasing with currency
    // Check cost, deduct currency, increment upgrade level
    return false;
  }
}

export default Player;
