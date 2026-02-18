/**
 * Bonus Target Entity
 * 
 * Special targets that drop from the ceiling on a pole.
 * They don't damage the player but are worth bonus points.
 * Move horizontally across screen while bobbing up/down.
 */

import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/game.config.js';

export class BonusTarget {
  /**
   * Create a new bonus target
   * 
   * @param {Phaser.Scene} scene - The game scene
   * @param {Object} config - Configuration options
   */
  constructor(scene, config = {}) {
    this.scene = scene;
    
    /** Points awarded for hitting this target */
    this.points = config.points || 100;
    
    /** Movement speed (pixels per second) */
    this.speedX = config.speedX || (80 + Math.random() * 40);
    
    /** Direction: 1 = left to right, -1 = right to left */
    this.direction = config.direction || (Math.random() > 0.5 ? 1 : -1);
    
    /** Vertical bob amplitude */
    this.bobAmplitude = config.bobAmplitude || (15 + Math.random() * 10);
    
    /** Vertical bob speed */
    this.bobSpeed = config.bobSpeed || (2 + Math.random() * 1);
    
    /** Base Y position (hangs from ceiling) */
    this.baseY = config.y || (100 + Math.random() * 80);
    
    /** Time offset for bob animation */
    this.timeOffset = Math.random() * Math.PI * 2;
    
    /** Is this target active? */
    this.isActive = true;
    
    /** Size of the target */
    this.size = config.size || 50;
    
    /** Pole length (hangs from ceiling) */
    this.poleLength = this.baseY - 20;
    
    // Create the visual
    this.createSprite();
    
    // Play drop-in animation
    this.playSpawnAnimation();
  }
  
  /**
   * Create the bonus target sprite (zombie bird on a pole)
   */
  createSprite() {
    // Starting X position (off screen)
    const startX = this.direction === 1 ? -80 : GAME_CONFIG.WIDTH + 80;
    
    // Create container
    this.container = this.scene.add.container(startX, this.baseY);
    this.container.setDepth(120); // Above background, below close zombies
    
    // Create the pole (hangs from top)
    this.pole = this.scene.add.graphics();
    this.pole.lineStyle(4, 0x666666);
    this.pole.lineBetween(0, -this.poleLength, 0, 0);
    
    // Pole attachment at top
    this.pole.fillStyle(0x888888);
    this.pole.fillCircle(0, -this.poleLength, 6);
    
    // Create the zombie bird
    this.bird = this.scene.add.graphics();
    this.drawZombieBird();
    
    // Add to container
    this.container.add([this.pole, this.bird]);
  }
  
  /**
   * Draw the zombie bird graphic
   */
  drawZombieBird() {
    const g = this.bird;
    const s = this.size;
    
    // Body (sickly green)
    g.fillStyle(0x5a8a4a);
    g.fillEllipse(0, 0, s * 0.8, s * 0.5);
    
    // Darker underbelly
    g.fillStyle(0x4a7a3a);
    g.fillEllipse(0, 5, s * 0.6, s * 0.3);
    
    // Head
    g.fillStyle(0x6a9a5a);
    g.fillCircle(-s * 0.3, -s * 0.15, s * 0.25);
    
    // Evil eye
    g.fillStyle(0xff0000);
    g.fillCircle(-s * 0.35, -s * 0.18, 4);
    g.fillStyle(0x000000);
    g.fillCircle(-s * 0.36, -s * 0.19, 2);
    
    // Beak
    g.fillStyle(0x8b4513);
    g.beginPath();
    g.moveTo(-s * 0.45, -s * 0.1);
    g.lineTo(-s * 0.65, -s * 0.05);
    g.lineTo(-s * 0.45, 0);
    g.closePath();
    g.fill();
    
    // Wings (tattered)
    g.fillStyle(0x4a7a3a);
    g.beginPath();
    g.moveTo(s * 0.1, -s * 0.1);
    g.lineTo(s * 0.5, -s * 0.3);
    g.lineTo(s * 0.4, -s * 0.1);
    g.lineTo(s * 0.55, -s * 0.2);
    g.lineTo(s * 0.35, 0);
    g.closePath();
    g.fill();
    
    // Tail feathers (ragged)
    g.fillStyle(0x3a6a2a);
    g.beginPath();
    g.moveTo(s * 0.3, 0);
    g.lineTo(s * 0.6, s * 0.1);
    g.lineTo(s * 0.5, 0);
    g.lineTo(s * 0.65, 0.05);
    g.lineTo(s * 0.35, -s * 0.05);
    g.closePath();
    g.fill();
    
    // Hanging attachment point
    g.fillStyle(0x888888);
    g.fillCircle(0, -s * 0.25, 5);
    g.lineStyle(2, 0x666666);
    g.lineBetween(0, -s * 0.25, 0, -s * 0.4);
  }
  
  /**
   * Play the spawn animation (drops down from ceiling)
   */
  playSpawnAnimation() {
    // Start with container higher up (pole retracted)
    this.container.y = -50;
    this.container.setAlpha(0.5);
    
    // Drop down animation
    this.scene.tweens.add({
      targets: this.container,
      y: this.baseY,
      alpha: 1,
      duration: 400,
      ease: 'Bounce.easeOut',
    });
  }
  
  /**
   * Update the target each frame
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
    
    // Slight rotation based on movement
    this.bird.rotation = Math.sin((time / 1000) * this.bobSpeed * 2 + this.timeOffset) * 0.1;
    
    // Check if off screen
    if (this.direction === 1 && this.container.x > GAME_CONFIG.WIDTH + 100) {
      this.destroy();
    } else if (this.direction === -1 && this.container.x < -100) {
      this.destroy();
    }
  }
  
  /**
   * Check if a point is within this target's hitbox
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
    
    return distance < this.size * 0.6;
  }
  
  /**
   * Called when the target is shot
   */
  hit() {
    if (!this.isActive) return 0;
    
    this.isActive = false;
    
    // Play hit animation (bird explodes/flies apart)
    this.scene.tweens.add({
      targets: this.bird,
      scaleX: 1.5,
      scaleY: 0.2,
      alpha: 0,
      rotation: this.direction * 0.5,
      duration: 200,
      ease: 'Power2',
    });
    
    // Pole retracts up
    this.scene.tweens.add({
      targets: this.container,
      y: -100,
      duration: 300,
      ease: 'Power2.easeIn',
      onComplete: () => {
        this.destroy();
      },
    });
    
    return this.points;
  }
  
  /**
   * Clean up the target
   */
  destroy() {
    this.isActive = false;
    
    if (this.container) {
      this.container.destroy();
      this.container = null;
    }
  }
}

export default BonusTarget;
