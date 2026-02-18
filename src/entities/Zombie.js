/**
 * Zombie Entity
 * 
 * PURPOSE:
 * Represents a single zombie target in the shooting gallery.
 * Handles movement (approaching the player), taking damage, and death.
 * 
 * DEPTH SYSTEM:
 * - Zombies have a 'currentDepth' from 0 (far) to 1 (near)
 * - As depth increases, the sprite scales up and moves down
 * - When depth reaches 1.0, the zombie has reached the player
 * 
 * VISUALS:
 * - Sprite scales based on depth (small → large)
 * - Y position changes based on depth (high → low)
 * - Render order follows depth (closer = rendered on top)
 */

import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/game.config.js';
import { debug } from '../utils/debug.js';

export class Zombie {
  /**
   * Create a new zombie
   * 
   * @param {Phaser.Scene} scene - The scene this zombie belongs to
   * @param {number} x - X position (lane position)
   * @param {Object} config - Zombie type config from zombies.config.js
   * @param {number} speedMultiplier - Wave-based speed multiplier
   */
  constructor(scene, x, config, speedMultiplier = 1) {
    /** Reference to the game scene */
    this.scene = scene;
    
    /** Zombie type configuration */
    this.config = config;
    
    /** Current health */
    this.health = config.health;
    
    /** Movement speed (depth units per second) */
    this.speed = config.speed * speedMultiplier;
    
    /** 
     * Current depth value
     * 0 = far away (small sprite at top)
     * 1 = reached player (full size at bottom)
     */
    this.currentDepth = GAME_CONFIG.FAR_DEPTH;
    
    /** X position (stays constant - zombies move on tracks toward player) */
    this.x = x;
    
    /** Whether this zombie is active/alive */
    this.isAlive = true;
    
    /** Health bar graphics (only for zombies with HP > 1) */
    this.healthBar = null;
    this.healthBarBg = null;
    
    try {
      // Create the visual sprite
      this.sprite = this.createSprite();
      
      // Create health bar for multi-hit zombies
      if (config.health > 1) {
        this.createHealthBar();
      }
      
      // Initial position and scale
      this.updateVisuals();
      
      debug.debug('Zombie', `Created ${config.id} at x=${x}, depth=${this.currentDepth}`);
    } catch (error) {
      debug.error('Zombie', `Error creating zombie ${config.id}:`, error);
      console.error(error.stack);
      throw error;
    }
  }
  
  /**
   * Create a health bar above the zombie
   * Only called for zombies with more than 1 HP
   */
  createHealthBar() {
    const barWidth = 50;
    const barHeight = 6;
    
    // Background (dark, shows missing health)
    this.healthBarBg = this.scene.add.rectangle(
      this.x,
      0,  // Y will be set in updateVisuals
      barWidth,
      barHeight,
      0x333333
    );
    this.healthBarBg.setOrigin(0.5, 0.5);
    
    // Foreground (green/yellow/red based on health)
    this.healthBar = this.scene.add.rectangle(
      this.x,
      0,
      barWidth - 2,
      barHeight - 2,
      0x00ff00
    );
    this.healthBar.setOrigin(0.5, 0.5);
  }
  
  /**
   * Create the Phaser sprite for this zombie
   * 
   * @returns {Phaser.GameObjects.Sprite}
   */
  createSprite() {
    // Get the texture key for this zombie type
    const textureKey = `zombie_${this.config.id}`;
    
    // Create the sprite at the zombie's X position
    // Y position will be set by updateVisuals()
    const sprite = this.scene.add.sprite(this.x, 0, textureKey);
    
    // Make the sprite interactive (for click detection)
    sprite.setInteractive();
    
    // Store reference to this Zombie instance on the sprite
    // This lets us access the Zombie from the sprite in the scene
    sprite.setData('zombie', this);
    
    // Set origin to bottom center (feet position)
    // This makes scaling look better (grows from feet up)
    sprite.setOrigin(0.5, 1);
    
    return sprite;
  }
  
  /**
   * Update the zombie's visual properties based on current depth
   * Called every frame to animate movement
   */
  updateVisuals() {
    if (!this.sprite || !this.sprite.active) return;
    
    // Calculate scale based on depth
    // Lerp between MIN_SCALE and MAX_SCALE
    const scale = Phaser.Math.Linear(
      GAME_CONFIG.MIN_SCALE,
      GAME_CONFIG.MAX_SCALE,
      this.currentDepth
    );
    this.sprite.setScale(scale);
    
    // Calculate Y position based on depth
    // Lerp between FAR_Y and NEAR_Y
    const y = Phaser.Math.Linear(
      GAME_CONFIG.FAR_Y_POSITION,
      GAME_CONFIG.NEAR_Y_POSITION,
      this.currentDepth
    );
    this.sprite.setY(y);
    
    // Set render depth (Phaser's z-order)
    // Higher currentDepth = rendered on top of others
    // Multiply by 100 to give room for other depth layers
    const renderDepth = Math.floor(this.currentDepth * 100);
    this.sprite.setDepth(renderDepth);
    
    // Update health bar position and scale if it exists
    if (this.healthBar && this.healthBarBg) {
      // Get the sprite's actual height after scaling
      const spriteHeight = this.sprite.displayHeight;
      
      // Position health bar above the zombie's head
      const healthBarY = y - spriteHeight - 10 * scale;
      
      this.healthBarBg.setPosition(this.x, healthBarY);
      this.healthBarBg.setScale(scale);
      this.healthBarBg.setDepth(renderDepth + 1);
      
      this.healthBar.setPosition(this.x, healthBarY);
      this.healthBar.setScale(scale);
      this.healthBar.setDepth(renderDepth + 2);
    }
  }
  
  /**
   * Take damage from a player attack
   * 
   * @param {number} damage - Amount of damage to take
   */
  takeDamage(damage) {
    if (!this.isAlive) return;
    
    this.health -= damage;
    
    // Visual feedback: flash white
    this.sprite.setTint(0xffffff);
    this.scene.time.delayedCall(100, () => {
      if (this.sprite && this.sprite.active) {
        this.sprite.clearTint();
      }
    });
    
    // Update health bar
    this.updateHealthBar();
    
    // Check for death
    if (this.health <= 0) {
      this.die();
    }
  }
  
  /**
   * Update the health bar width and color based on current health
   */
  updateHealthBar() {
    if (!this.healthBar) return;
    
    const healthPercent = Math.max(0, this.health / this.config.health);
    
    // Update width (base width is 48 = 50 - 2 for padding)
    const baseWidth = 48;
    this.healthBar.width = baseWidth * healthPercent;
    
    // Update color based on health percentage
    if (healthPercent > 0.6) {
      this.healthBar.setFillStyle(0x00ff00); // Green
    } else if (healthPercent > 0.3) {
      this.healthBar.setFillStyle(0xffff00); // Yellow
    } else {
      this.healthBar.setFillStyle(0xff0000); // Red
    }
  }
  
  /**
   * Handle zombie death
   */
  die() {
    if (!this.isAlive) return;
    
    this.isAlive = false;
    
    // Play death animation: flip back like a shooting gallery target
    this.playDeathAnimation();
    
    // Notify the scene
    this.scene.onZombieKilled(this);
  }
  
  /**
   * Play the death animation (flip back)
   */
  playDeathAnimation() {
    // Build array of targets for the tween
    const targets = [this.sprite];
    if (this.healthBar) targets.push(this.healthBar);
    if (this.healthBarBg) targets.push(this.healthBarBg);
    
    // Tween: rotate back (like a target flipping down)
    // and fade out
    this.scene.tweens.add({
      targets: targets,
      scaleY: 0,          // Flatten vertically (flip effect)
      alpha: 0.5,         // Fade slightly
      duration: 200,
      ease: 'Power2',
      onComplete: () => {
        this.destroy();
      },
    });
  }
  
  /**
   * Check if this zombie has reached the player
   * 
   * @returns {boolean}
   */
  hasReachedPlayer() {
    return this.currentDepth >= GAME_CONFIG.NEAR_DEPTH;
  }
  
  /**
   * Update - Called every frame via the group's runChildUpdate
   * Handles movement toward the player
   * 
   * @param {number} time - Total elapsed time
   * @param {number} delta - Time since last frame (ms)
   */
  update(time, delta) {
    if (!this.isAlive || !this.sprite || !this.sprite.active) return;
    
    // Convert delta to seconds
    const deltaSeconds = delta / 1000;
    
    // Move toward player (increase depth)
    this.currentDepth += this.speed * deltaSeconds;
    
    // Clamp to max depth
    this.currentDepth = Math.min(this.currentDepth, GAME_CONFIG.NEAR_DEPTH);
    
    // Update visual representation
    this.updateVisuals();
  }
  
  /**
   * Clean up and remove this zombie
   */
  destroy() {
    this.isAlive = false;
    
    // Destroy sprite
    if (this.sprite) {
      this.sprite.destroy();
      this.sprite = null;
    }
    
    // Destroy health bar
    if (this.healthBar) {
      this.healthBar.destroy();
      this.healthBar = null;
    }
    if (this.healthBarBg) {
      this.healthBarBg.destroy();
      this.healthBarBg = null;
    }
  }
  
  /**
   * Get the sprite's bounding box (for hit detection)
   * 
   * @returns {Phaser.Geom.Rectangle}
   */
  getBounds() {
    if (!this.sprite) return new Phaser.Geom.Rectangle(0, 0, 0, 0);
    return this.sprite.getBounds();
  }
}

export default Zombie;
