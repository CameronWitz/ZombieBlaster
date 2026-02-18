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
    
    /** The post/stand that holds the zombie target */
    this.post = null;
    
    /** Whether spawn animation is complete */
    this.isSpawning = true;
    
    /** Timer for ambient sounds */
    this.nextMoanTime = 0;
    
    try {
      // Create the post first (behind the zombie)
      this.post = this.createPost();
      
      // Create the visual sprite
      this.sprite = this.createSprite();
      
      // Create health bar for multi-hit zombies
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
   * Create the post/stand that holds the zombie target
   */
  createPost() {
    // Create a simple post graphic
    const postGraphics = this.scene.add.graphics();
    
    // Post dimensions (will be scaled with zombie)
    const postWidth = 8;
    const postHeight = 60;
    
    // Draw the post
    postGraphics.fillStyle(0x4a3728); // Dark wood color
    postGraphics.fillRect(-postWidth / 2, 0, postWidth, postHeight);
    
    // Add some wood grain detail
    postGraphics.fillStyle(0x3d2d1f);
    postGraphics.fillRect(-postWidth / 2 + 1, 5, 2, postHeight - 10);
    
    // Generate texture
    const textureKey = `post_${Date.now()}_${Math.random()}`;
    postGraphics.generateTexture(textureKey, postWidth, postHeight);
    postGraphics.destroy();
    
    // Create sprite from texture
    const post = this.scene.add.sprite(this.x, 0, textureKey);
    post.setOrigin(0.5, 0); // Top center origin
    
    return post;
  }
  
  /**
   * Play the spawn animation - target flips up from horizontal like a carnival target
   * Simulates 3D rotation by combining scaleY with vertical movement
   */
  playSpawnAnimation() {
    const baseScale = this.sprite.scaleX;
    const baseY = this.sprite.y;
    const spriteHeight = this.config.hitboxHeight * baseScale;
    
    // Start with zombie "flat" (lying on ground, facing up at sky)
    this.sprite.setScale(baseScale, 0.05); // Nearly flat
    this.sprite.setY(baseY + spriteHeight * 0.3); // Offset down since it's "lying flat"
    this.sprite.setAlpha(0.7);
    
    // Flatten post too
    if (this.post) {
      this.post.setScale(baseScale, 0.05);
    }
    
    // Hide health bar during spawn
    if (this.healthBar) {
      this.healthBar.setAlpha(0);
      this.healthBarBg.setAlpha(0);
    }
    
    // Phase 1: Quick flip up with arc motion (like spring-loaded target)
    this.scene.tweens.add({
      targets: this.sprite,
      scaleY: baseScale * 1.1, // Slight overshoot
      y: baseY - spriteHeight * 0.1, // Arc up slightly
      alpha: 1,
      duration: 180,
      ease: 'Power2.easeOut',
      onComplete: () => {
        // Phase 2: Settle back with bounce
        this.scene.tweens.add({
          targets: this.sprite,
          scaleY: baseScale,
          y: baseY,
          duration: 120,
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
    
    // Animate post separately (flips up with zombie)
    if (this.post) {
      this.scene.tweens.add({
        targets: this.post,
        scaleY: baseScale * 1.1,
        duration: 180,
        ease: 'Power2.easeOut',
        onComplete: () => {
          this.scene.tweens.add({
            targets: this.post,
            scaleY: baseScale,
            duration: 120,
            ease: 'Bounce.easeOut',
          });
        },
      });
    }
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
    if (!this.sprite || !this.sprite.active) return;
    
    // Calculate scale based on depth
    // Lerp between MIN_SCALE and MAX_SCALE
    const scale = Phaser.Math.Linear(
      GAME_CONFIG.MIN_SCALE,
      GAME_CONFIG.MAX_SCALE,
      this.currentDepth
    );
    
    // Only update scaleX during normal play (scaleY is handled by spawn/death anims)
    if (!this.isSpawning) {
      this.sprite.setScale(scale);
    } else {
      this.sprite.setScale(scale, this.sprite.scaleY);
    }
    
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
    
    // Update post position and scale (behind zombie)
    if (this.post) {
      this.post.setPosition(this.x, y);
      this.post.setScale(scale);
      this.post.setDepth(renderDepth - 1); // Behind the zombie
    }
    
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
   * Play the death animation (flip back like a carnival target getting knocked down)
   */
  playDeathAnimation() {
    const baseScale = this.sprite.scaleX;
    const baseY = this.sprite.y;
    const spriteHeight = this.config.hitboxHeight * baseScale;
    
    // Hide health bar immediately
    if (this.healthBar) {
      this.healthBar.setAlpha(0);
      this.healthBarBg.setAlpha(0);
    }
    
    // Phase 1: Quick hit reaction - target rocks backward slightly
    this.scene.tweens.add({
      targets: this.sprite,
      scaleY: baseScale * 1.15, // Stretch slightly (impact)
      scaleX: baseScale * 0.9,  // Compress width
      y: baseY - 5,             // Pop up slightly from impact
      duration: 60,
      ease: 'Power1.easeOut',
      onComplete: () => {
        // Phase 2: Fall backward with arc
        this.scene.tweens.add({
          targets: this.sprite,
          scaleY: 0.05,                    // Flatten (flip backward)
          scaleX: baseScale * 0.95,        // Slight compression
          y: baseY + spriteHeight * 0.4,   // Drop down as it flattens
          alpha: 0.6,
          duration: 200,
          ease: 'Power2.easeIn', // Accelerate like falling
          onComplete: () => {
            this.destroy();
          },
        });
      },
    });
    
    // Animate post falling with the target
    if (this.post) {
      this.scene.tweens.add({
        targets: this.post,
        scaleY: 0.05,
        duration: 260,
        ease: 'Power2.easeIn',
      });
    }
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
    
    // Destroy sprite
    if (this.sprite) {
      this.sprite.destroy();
      this.sprite = null;
    }
    
    // Destroy post
    if (this.post) {
      this.post.destroy();
      this.post = null;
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
