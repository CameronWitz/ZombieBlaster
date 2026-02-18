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
    
    /** Container holding the entire target (post + zombie as one unit) */
    this.container = null;
    
    /** The post/stand graphic within the container */
    this.post = null;
    
    /** Whether spawn animation is complete */
    this.isSpawning = true;
    
    /** Whether death animation is playing */
    this.isDying = false;
    
    /** Current scale (cached for animations) */
    this.currentScale = GAME_CONFIG.MIN_SCALE;
    
    /** Timer for ambient sounds */
    this.nextMoanTime = 0;
    
    try {
      // Create the target as a single container unit
      this.createTarget();
      
      // Create health bar for multi-hit zombies (outside container, updates separately)
      if (config.health > 1) {
        this.createHealthBar();
      }
      
      // Initial position and scale
      this.updateVisuals();
      
      // Play spawn animation (flip up from flat)
      this.playSpawnAnimation();
      
      // Schedule random ambient moans
      this.scheduleNextMoan();
      
      debug.debug('Zombie', `Created ${config.id} at x=${x}, depth=${this.currentDepth}`);
    } catch (error) {
      debug.error('Zombie', `Error creating zombie ${config.id}:`, error);
      console.error(error.stack);
      throw error;
    }
  }
  
  /**
   * Create the entire target unit (post + zombie) in a container
   * This allows them to flip as one piece
   */
  createTarget() {
    // Create container at zombie's X position
    // Origin at bottom center so it rotates/flips from the base
    this.container = this.scene.add.container(this.x, 0);
    
    // Post dimensions
    const postWidth = 10;
    const postHeight = 50;
    
    // Create post graphic
    const postGraphics = this.scene.add.graphics();
    postGraphics.fillStyle(0x4a3728); // Dark wood color
    postGraphics.fillRect(-postWidth / 2, 0, postWidth, postHeight);
    postGraphics.fillStyle(0x3d2d1f); // Darker grain
    postGraphics.fillRect(-postWidth / 2 + 2, 5, 3, postHeight - 10);
    postGraphics.fillStyle(0x5a4738); // Lighter highlight
    postGraphics.fillRect(postWidth / 2 - 3, 8, 2, postHeight - 16);
    
    // Position post at bottom of container (post goes DOWN from origin)
    // Post top is at y=0, extends down to y=postHeight
    
    // Create zombie sprite
    const textureKey = `zombie_${this.config.id}`;
    this.sprite = this.scene.add.sprite(0, 0, textureKey);
    this.sprite.setOrigin(0.5, 1); // Bottom center
    
    // Store reference on sprite for hit detection
    this.sprite.setData('zombie', this);
    
    // Add to container: post behind, zombie in front
    // Post positioned so its top meets zombie's feet
    postGraphics.setPosition(0, 0);
    this.container.add(postGraphics);
    this.container.add(this.sprite);
    
    // Store post reference
    this.post = postGraphics;
    
    // Set container origin to bottom (pivot point for flipping)
    // Items in container are positioned relative to container origin
    // Zombie at y=0 with origin bottom = zombie feet at container origin
    // Post from y=0 going down = post below zombie
  }
  
  /**
   * Play the spawn animation - entire target flips up as one unit
   */
  playSpawnAnimation() {
    const baseScale = this.currentScale || GAME_CONFIG.MIN_SCALE;
    
    // Start with entire container "flat" (lying down, facing sky)
    this.container.setScale(baseScale, 0.05);
    this.container.setAlpha(0.8);
    
    // Hide health bar during spawn
    if (this.healthBar) {
      this.healthBar.setAlpha(0);
      this.healthBarBg.setAlpha(0);
    }
    
    // Flip up the entire container as one unit
    this.scene.tweens.add({
      targets: this.container,
      scaleY: baseScale * 1.08, // Slight overshoot
      alpha: 1,
      duration: 200,
      ease: 'Back.easeOut',
      onComplete: () => {
        // Settle with a small bounce
        this.scene.tweens.add({
          targets: this.container,
          scaleY: baseScale,
          duration: 150,
          ease: 'Bounce.easeOut',
          onComplete: () => {
            this.isSpawning = false;
            
            // Fade in health bar
            if (this.healthBar) {
              this.scene.tweens.add({
                targets: [this.healthBar, this.healthBarBg],
                alpha: 1,
                duration: 100,
              });
            }
          },
        });
      },
    });
  }
  
  /**
   * Schedule the next ambient moan sound
   */
  scheduleNextMoan() {
    // Random delay between 2-6 seconds
    const delay = 2000 + Math.random() * 4000;
    this.nextMoanTime = this.scene.time.now + delay;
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
    if (!this.container) return;
    
    // Calculate scale based on depth
    const scale = Phaser.Math.Linear(
      GAME_CONFIG.MIN_SCALE,
      GAME_CONFIG.MAX_SCALE,
      this.currentDepth
    );
    
    // Store current scale for animations to reference
    this.currentScale = scale;
    
    // Calculate Y position based on depth
    const y = Phaser.Math.Linear(
      GAME_CONFIG.FAR_Y_POSITION,
      GAME_CONFIG.NEAR_Y_POSITION,
      this.currentDepth
    );
    
    // Update container position (X stays fixed, Y changes with depth)
    this.container.setPosition(this.x, y);
    
    // Scale the container (scaleX always matches depth, scaleY controlled by animations)
    if (!this.isSpawning && !this.isDying) {
      this.container.setScale(scale);
    } else {
      // During animations, only update scaleX, let animation handle scaleY
      this.container.setScale(scale, this.container.scaleY);
    }
    
    // Set render depth (Phaser's z-order)
    const renderDepth = Math.floor(this.currentDepth * 100);
    this.container.setDepth(renderDepth);
    
    // Update health bar position and scale if it exists
    if (this.healthBar && this.healthBarBg) {
      const spriteHeight = this.config.hitboxHeight * scale;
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
   * Play the death animation - entire target flips back down as one unit
   */
  playDeathAnimation() {
    this.isDying = true;
    const baseScale = this.currentScale || this.container.scaleX;
    
    // Hide health bar immediately
    if (this.healthBar) {
      this.healthBar.setAlpha(0);
      this.healthBarBg.setAlpha(0);
    }
    
    // Phase 1: Hit impact - target wobbles/rocks back
    this.scene.tweens.add({
      targets: this.container,
      scaleY: baseScale * 1.12, // Stretch from impact
      scaleX: baseScale * 0.92, // Compress width
      duration: 70,
      ease: 'Power2.easeOut',
      onComplete: () => {
        // Phase 2: Fall backward - flip down
        this.scene.tweens.add({
          targets: this.container,
          scaleY: 0.02,            // Flatten completely
          scaleX: baseScale,       // Return to normal width
          alpha: 0.5,
          duration: 180,
          ease: 'Power3.easeIn',   // Accelerate like gravity
          onComplete: () => {
            this.destroy();
          },
        });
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
    
    // Don't move while spawning
    if (this.isSpawning) return;
    
    // Convert delta to seconds
    const deltaSeconds = delta / 1000;
    
    // Move toward player (increase depth)
    this.currentDepth += this.speed * deltaSeconds;
    
    // Clamp to max depth
    this.currentDepth = Math.min(this.currentDepth, GAME_CONFIG.NEAR_DEPTH);
    
    // Update visual representation
    this.updateVisuals();
    
    // Check for ambient moan
    if (time >= this.nextMoanTime) {
      this.playAmbientMoan();
      this.scheduleNextMoan();
    }
  }
  
  /**
   * Play an ambient zombie moan/groan
   */
  playAmbientMoan() {
    // Only play if zombie is close enough to be "heard" (depth > 0.4)
    if (this.currentDepth > 0.4 && this.scene.audio) {
      this.scene.audio.playZombieMoan();
    }
  }
  
  /**
   * Clean up and remove this zombie
   */
  destroy() {
    this.isAlive = false;
    
    // Destroy the container (this also destroys all children including sprite and post)
    if (this.container) {
      this.container.destroy();
      this.container = null;
      this.sprite = null;
      this.post = null;
    }
    
    // Destroy health bar (not in container)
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
   * Get the zombie's bounding box for hit detection
   * Accounts for container position and scale
   * 
   * @returns {Phaser.Geom.Rectangle}
   */
  getBounds() {
    if (!this.container || !this.sprite) {
      return new Phaser.Geom.Rectangle(0, 0, 0, 0);
    }
    
    // Calculate bounds based on container position and scale
    const scale = this.container.scaleX; // Use scaleX as the "true" scale
    const width = this.config.hitboxWidth * scale;
    const height = this.config.hitboxHeight * scale;
    
    // Container position is at the zombie's feet (bottom center)
    const x = this.container.x - width / 2;
    const y = this.container.y - height;
    
    return new Phaser.Geom.Rectangle(x, y, width, height);
  }
}

export default Zombie;
