/**
 * Ammo Pickup Entity
 * 
 * Floating ammo icons that move across the screen.
 * Player shoots them to refill ammo.
 * 
 * Movement pattern:
 * - Horizontal: moves side to side across screen
 * - Vertical: bobs up and down (sine wave)
 * - Rotation: spins continuously
 */

import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/game.config.js';

export class AmmoPickup {
  /**
   * Create a new ammo pickup
   * 
   * @param {Phaser.Scene} scene - The game scene
   * @param {Object} config - Pickup configuration
   */
  constructor(scene, config = {}) {
    this.scene = scene;
    
    /** How much ammo this pickup gives */
    this.ammoAmount = config.ammoAmount || 3;
    
    /** Movement speed (pixels per second) */
    this.speedX = config.speedX || (100 + Math.random() * 50);
    
    /** Direction: 1 = left to right, -1 = right to left */
    this.direction = config.direction || (Math.random() > 0.5 ? 1 : -1);
    
    /** Vertical bob amplitude */
    this.bobAmplitude = config.bobAmplitude || (20 + Math.random() * 15);
    
    /** Vertical bob speed */
    this.bobSpeed = config.bobSpeed || (2 + Math.random() * 1.5);
    
    /** Spin speed (radians per second) */
    this.spinSpeed = config.spinSpeed || (3 + Math.random() * 2);
    
    /** Starting Y position */
    this.baseY = config.y || (200 + Math.random() * 200);
    
    /** Time offset for bob animation */
    this.timeOffset = Math.random() * Math.PI * 2;
    
    /** Is this pickup active? */
    this.isActive = true;
    
    /** Size of the pickup */
    this.size = config.size || 30;
    
    // Create the visual
    this.createSprite();
  }
  
  /**
   * Create the ammo pickup sprite
   */
  createSprite() {
    // Starting X position (off screen)
    const startX = this.direction === 1 ? -50 : GAME_CONFIG.WIDTH + 50;
    
    // Create container for the pickup (allows rotation of whole unit)
    this.container = this.scene.add.container(startX, this.baseY);
    this.container.setDepth(150); // Above zombies, below UI
    
    // Create ammo icon graphic
    const graphics = this.scene.add.graphics();
    
    // Bullet shape
    const bulletWidth = this.size * 0.4;
    const bulletHeight = this.size;
    
    // Bullet casing (brass/gold)
    graphics.fillStyle(0xd4a84b);
    graphics.fillRoundedRect(-bulletWidth / 2, -bulletHeight / 2, bulletWidth, bulletHeight * 0.6, 3);
    
    // Bullet tip (copper)
    graphics.fillStyle(0xb87333);
    graphics.beginPath();
    graphics.moveTo(-bulletWidth / 2, -bulletHeight / 2 + bulletHeight * 0.6);
    graphics.lineTo(bulletWidth / 2, -bulletHeight / 2 + bulletHeight * 0.6);
    graphics.lineTo(0, bulletHeight / 2);
    graphics.closePath();
    graphics.fill();
    
    // Highlight
    graphics.fillStyle(0xffd700, 0.3);
    graphics.fillRect(-bulletWidth / 2 + 2, -bulletHeight / 2 + 2, bulletWidth / 3, bulletHeight * 0.4);
    
    // Add glow effect
    const glow = this.scene.add.ellipse(0, 0, this.size * 1.5, this.size * 1.5, 0xffff00, 0.2);
    
    this.container.add([glow, graphics]);
    
    // Store graphics reference
    this.graphics = graphics;
    this.glow = glow;
    
    // Pulsing glow animation
    this.scene.tweens.add({
      targets: glow,
      alpha: 0.4,
      scale: 1.2,
      duration: 500,
      yoyo: true,
      repeat: -1,
    });
  }
  
  /**
   * Update the pickup each frame
   * 
   * @param {number} time - Total elapsed time
   * @param {number} delta - Time since last frame (ms)
   */
  update(time, delta) {
    if (!this.isActive || !this.container) return;
    
    const deltaSeconds = delta / 1000;
    
    // Horizontal movement
    this.container.x += this.speedX * this.direction * deltaSeconds;
    
    // Vertical bob (sine wave)
    const bobOffset = Math.sin((time / 1000) * this.bobSpeed + this.timeOffset) * this.bobAmplitude;
    this.container.y = this.baseY + bobOffset;
    
    // Spin
    this.container.rotation += this.spinSpeed * deltaSeconds;
    
    // Check if off screen
    if (this.direction === 1 && this.container.x > GAME_CONFIG.WIDTH + 50) {
      this.destroy();
    } else if (this.direction === -1 && this.container.x < -50) {
      this.destroy();
    }
  }
  
  /**
   * Check if a point is within this pickup's hitbox
   * 
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @returns {boolean}
   */
  containsPoint(x, y) {
    if (!this.isActive || !this.container) return false;
    
    const dx = x - this.container.x;
    const dy = y - this.container.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    return distance < this.size;
  }
  
  /**
   * Called when the pickup is shot/collected
   */
  collect() {
    if (!this.isActive) return;
    
    this.isActive = false;
    
    // Play collect animation
    this.scene.tweens.add({
      targets: this.container,
      scale: 1.5,
      alpha: 0,
      duration: 150,
      ease: 'Power2',
      onComplete: () => {
        this.destroy();
      },
    });
    
    // Play sound
    if (this.scene.audio) {
      this.scene.audio.playAmmoPickup();
    }
    
    return this.ammoAmount;
  }
  
  /**
   * Clean up the pickup
   */
  destroy() {
    this.isActive = false;
    
    if (this.container) {
      this.container.destroy();
      this.container = null;
    }
  }
}

export default AmmoPickup;
