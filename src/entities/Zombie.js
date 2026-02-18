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
    
    try {
      // Create the visual sprite
      this.sprite = this.createSprite();
      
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
    this.sprite.setDepth(Math.floor(this.currentDepth * 100));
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
    
    // Check for death
    if (this.health <= 0) {
      this.die();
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
    // Tween: rotate back (like a target flipping down)
    // and fade out
    this.scene.tweens.add({
      targets: this.sprite,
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
    
    if (this.sprite) {
      this.sprite.destroy();
      this.sprite = null;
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
