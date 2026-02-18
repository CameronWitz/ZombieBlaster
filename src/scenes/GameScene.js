/**
 * Game Scene
 * 
 * PURPOSE:
 * The main gameplay scene where all the action happens.
 * 
 * RESPONSIBILITIES:
 * - Render the shooting gallery background
 * - Spawn and manage zombies
 * - Handle player input (shooting, reloading)
 * - Track score, health, ammo
 * - Manage wave progression
 * 
 * KEY CONCEPTS:
 * - Zombies are added to a Group for easy management
 * - Depth system: zombies start small (far) and grow (approach)
 * - Click detection checks if cursor is over a zombie sprite
 */

import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/game.config.js';
import { WEAPONS, getUpgradedWeapon } from '../config/weapons.config.js';
import { getZombieTypesForWave, selectWeightedZombieType } from '../config/zombies.config.js';
import { WAVE_CONFIG, getWaveParams } from '../config/waves.config.js';
import { Zombie } from '../entities/Zombie.js';
import { Player } from '../entities/Player.js';
import { WaveManager } from '../managers/WaveManager.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }
  
  /**
   * Initialize scene variables
   * Called before preload/create, receives data from previous scene
   */
  init(data) {
    // Player state
    this.player = null;
    
    // Game state
    this.score = 0;
    this.currentWave = 0;
    this.isGameOver = false;
    this.isPaused = false;
    
    // Zombie management
    this.zombies = null;  // Phaser Group
    
    // Wave management
    this.waveManager = null;
    
    // UI elements (references for updating)
    this.ui = {
      scoreText: null,
      healthBar: null,
      ammoText: null,
      waveText: null,
    };
    
    // Crosshair
    this.crosshair = null;
    
    // Input state
    this.canShoot = true;
    this.lastShotTime = 0;
  }
  
  /**
   * Create - Set up the game
   */
  create() {
    // Set up the background
    this.createBackground();
    
    // Create the zombie group (container for all zombie sprites)
    this.zombies = this.add.group({
      // Group configuration
      runChildUpdate: true,  // Automatically call update() on each zombie
    });
    
    // Initialize the player
    this.player = new Player(this);
    
    // Initialize wave manager
    this.waveManager = new WaveManager(this);
    
    // Create UI elements
    this.createUI();
    
    // Set up input handlers
    this.setupInput();
    
    // Create crosshair (always on top)
    this.createCrosshair();
    
    // Start the first wave after a delay
    this.time.delayedCall(WAVE_CONFIG.INITIAL_DELAY_MS, () => {
      this.waveManager.startNextWave();
    });
  }
  
  /**
   * Create the background
   */
  createBackground() {
    // Add the background image, centered
    const bg = this.add.image(
      GAME_CONFIG.WIDTH / 2,
      GAME_CONFIG.HEIGHT / 2,
      'background'
    );
    
    // Scale to fit if needed
    bg.setDisplaySize(GAME_CONFIG.WIDTH, GAME_CONFIG.HEIGHT);
    
    // Send to back (lowest depth)
    bg.setDepth(-1);
  }
  
  /**
   * Create all UI elements
   */
  createUI() {
    const { WIDTH, HEIGHT, UI_FONT, UI_COLOR } = GAME_CONFIG;
    
    // Score display (top left)
    this.ui.scoreText = this.add.text(20, 20, 'Score: 0', {
      fontFamily: UI_FONT,
      fontSize: '28px',
      color: UI_COLOR,
      stroke: '#000000',
      strokeThickness: 4,
    });
    this.ui.scoreText.setDepth(100); // Always on top
    
    // Wave display (top center)
    this.ui.waveText = this.add.text(WIDTH / 2, 20, 'Wave 1', {
      fontFamily: UI_FONT,
      fontSize: '28px',
      color: UI_COLOR,
      stroke: '#000000',
      strokeThickness: 4,
    });
    this.ui.waveText.setOrigin(0.5, 0);
    this.ui.waveText.setDepth(100);
    
    // Health bar (top right)
    this.createHealthBar();
    
    // Ammo display (bottom center)
    this.ui.ammoText = this.add.text(WIDTH / 2, HEIGHT - 30, '', {
      fontFamily: UI_FONT,
      fontSize: '24px',
      color: UI_COLOR,
      stroke: '#000000',
      strokeThickness: 3,
    });
    this.ui.ammoText.setOrigin(0.5, 1);
    this.ui.ammoText.setDepth(100);
    
    // Initial UI update
    this.updateUI();
  }
  
  /**
   * Create the health bar
   */
  createHealthBar() {
    const x = GAME_CONFIG.WIDTH - 220;
    const y = 20;
    const width = 200;
    const height = 25;
    
    // Background
    this.ui.healthBarBg = this.add.rectangle(
      x, y, width, height,
      GAME_CONFIG.HEALTH_BAR_BG_COLOR
    );
    this.ui.healthBarBg.setOrigin(0, 0);
    this.ui.healthBarBg.setDepth(100);
    
    // Fill
    this.ui.healthBar = this.add.rectangle(
      x + 2, y + 2, width - 4, height - 4,
      GAME_CONFIG.HEALTH_BAR_COLOR
    );
    this.ui.healthBar.setOrigin(0, 0);
    this.ui.healthBar.setDepth(100);
    
    // Label
    this.ui.healthLabel = this.add.text(x + width / 2, y + height / 2, 'HP', {
      fontFamily: GAME_CONFIG.UI_FONT,
      fontSize: '16px',
      color: '#000000',
    });
    this.ui.healthLabel.setOrigin(0.5);
    this.ui.healthLabel.setDepth(101);
  }
  
  /**
   * Update UI displays
   */
  updateUI() {
    // Score
    this.ui.scoreText.setText(`Score: ${this.score}`);
    
    // Wave
    this.ui.waveText.setText(`Wave ${this.currentWave}`);
    
    // Health bar
    const healthPercent = this.player.health / GAME_CONFIG.STARTING_HEALTH;
    this.ui.healthBar.setScale(healthPercent, 1);
    
    // Change health bar color based on health
    if (healthPercent > 0.6) {
      this.ui.healthBar.setFillStyle(0x00ff00); // Green
    } else if (healthPercent > 0.3) {
      this.ui.healthBar.setFillStyle(0xffff00); // Yellow
    } else {
      this.ui.healthBar.setFillStyle(0xff0000); // Red
    }
    
    // Ammo
    const weapon = this.player.getCurrentWeapon();
    const ammoDisplay = this.player.isReloading
      ? 'RELOADING...'
      : `${this.player.currentAmmo} / ${weapon.magazineSize}`;
    this.ui.ammoText.setText(ammoDisplay);
  }
  
  /**
   * Create the crosshair that follows the mouse
   */
  createCrosshair() {
    // Create crosshair sprite at center (will follow mouse)
    this.crosshair = this.add.image(
      GAME_CONFIG.WIDTH / 2,
      GAME_CONFIG.HEIGHT / 2,
      'crosshair'
    );
    this.crosshair.setDepth(1000); // Always on top of everything
    
    // Hide the default cursor
    this.input.setDefaultCursor('none');
  }
  
  /**
   * Set up input handlers
   */
  setupInput() {
    // Mouse click to shoot
    this.input.on('pointerdown', (pointer) => {
      if (pointer.leftButtonDown()) {
        this.handleShoot(pointer);
      }
    });
    
    // Track mouse movement for crosshair
    this.input.on('pointermove', (pointer) => {
      this.crosshair.setPosition(pointer.x, pointer.y);
    });
    
    // Keyboard: R to reload
    this.input.keyboard.on('keydown-R', () => {
      this.player.reload();
    });
    
    // Keyboard: ESC to pause (future feature)
    this.input.keyboard.on('keydown-ESC', () => {
      // TODO: Implement pause menu
      console.log('Pause not yet implemented');
    });
  }
  
  /**
   * Handle a shot attempt
   * 
   * @param {Phaser.Input.Pointer} pointer - The mouse pointer
   */
  handleShoot(pointer) {
    if (this.isGameOver || this.isPaused) return;
    
    // Check if weapon can fire (fire rate, ammo, reloading)
    if (!this.player.canShoot()) {
      // Click sound for empty/reloading?
      return;
    }
    
    // Fire the weapon
    this.player.shoot();
    
    // Check for zombie hits at the click position
    this.checkHit(pointer.x, pointer.y);
    
    // Update ammo display
    this.updateUI();
    
    // Visual feedback: crosshair pulse
    this.tweens.add({
      targets: this.crosshair,
      scale: 1.3,
      duration: 50,
      yoyo: true,
    });
  }
  
  /**
   * Check if a shot hit any zombies
   * 
   * @param {number} x - Click X position
   * @param {number} y - Click Y position
   */
  checkHit(x, y) {
    const weapon = this.player.getCurrentWeapon();
    let hitSomething = false;
    
    // Get all zombies, sorted by depth (closest first - they're in front)
    const sortedZombies = this.zombies.getChildren()
      .sort((a, b) => b.depth - a.depth);
    
    // Check each zombie
    for (const zombie of sortedZombies) {
      if (!zombie.active) continue;
      
      // Get zombie bounds (accounting for scale)
      const bounds = zombie.getBounds();
      
      // Check if click is within bounds
      // For shotgun, check within spread radius
      let isHit = false;
      
      if (weapon.spreadRadius) {
        // Shotgun: check if zombie center is within spread radius of click
        const zombieCenter = { x: zombie.x, y: zombie.y };
        const distance = Phaser.Math.Distance.Between(x, y, zombieCenter.x, zombieCenter.y);
        isHit = distance <= weapon.spreadRadius;
      } else {
        // Normal weapon: precise click required
        isHit = bounds.contains(x, y);
      }
      
      if (isHit) {
        hitSomething = true;
        zombie.takeDamage(weapon.damage);
        
        // For non-shotgun weapons, only hit one zombie (the front one)
        if (!weapon.spreadRadius) {
          break;
        }
      }
    }
    
    return hitSomething;
  }
  
  /**
   * Spawn a zombie
   * 
   * @param {Object} config - Zombie type configuration from zombies.config.js
   * @param {number} laneIndex - Which lane to spawn in (index into SPAWN_LANES)
   * @param {number} speedMultiplier - Wave speed multiplier
   */
  spawnZombie(config, laneIndex, speedMultiplier = 1) {
    // Get the X position for this lane
    const x = GAME_CONFIG.SPAWN_LANES[laneIndex];
    
    // Create the zombie
    const zombie = new Zombie(this, x, config, speedMultiplier);
    
    // Add to the group
    this.zombies.add(zombie.sprite);
    
    return zombie;
  }
  
  /**
   * Called when a zombie is killed
   * 
   * @param {Zombie} zombie - The killed zombie
   */
  onZombieKilled(zombie) {
    // Add points
    this.addScore(zombie.config.points);
    
    // Notify wave manager
    this.waveManager.onZombieKilled();
    
    // TODO: Spawn pickup/power-up sometimes
  }
  
  /**
   * Called when a zombie reaches the player
   * 
   * @param {Zombie} zombie - The zombie that reached the player
   */
  onZombieReachedPlayer(zombie) {
    // Damage the player
    this.player.takeDamage(GAME_CONFIG.ZOMBIE_CONTACT_DAMAGE);
    
    // Notify wave manager
    this.waveManager.onZombieKilled(); // Still counts as "handled"
    
    // Update UI
    this.updateUI();
    
    // Check for game over
    if (this.player.health <= 0) {
      this.gameOver();
    }
    
    // Screen shake for feedback
    this.cameras.main.shake(200, 0.01);
  }
  
  /**
   * Add points to the score
   * 
   * @param {number} points - Points to add
   */
  addScore(points) {
    this.score += points;
    this.updateUI();
    
    // TODO: Implement combo system
  }
  
  /**
   * Called when a wave is completed
   */
  onWaveComplete() {
    // Show wave complete message
    const text = this.add.text(
      GAME_CONFIG.WIDTH / 2,
      GAME_CONFIG.HEIGHT / 2,
      `Wave ${this.currentWave} Complete!`,
      {
        fontFamily: GAME_CONFIG.UI_FONT,
        fontSize: '48px',
        color: '#00ff00',
        stroke: '#000000',
        strokeThickness: 6,
      }
    );
    text.setOrigin(0.5);
    text.setDepth(200);
    
    // Fade out and destroy
    this.tweens.add({
      targets: text,
      alpha: 0,
      y: text.y - 50,
      duration: 1500,
      onComplete: () => text.destroy(),
    });
    
    // Start next wave after delay
    this.time.delayedCall(WAVE_CONFIG.WAVE_BREAK_MS, () => {
      if (!this.isGameOver) {
        this.waveManager.startNextWave();
      }
    });
  }
  
  /**
   * Game over!
   */
  gameOver() {
    this.isGameOver = true;
    
    // Stop all zombies
    this.zombies.getChildren().forEach(zombie => {
      zombie.body?.setVelocity(0, 0);
    });
    
    // Show cursor again
    this.input.setDefaultCursor('default');
    
    // Transition to game over scene
    this.time.delayedCall(1000, () => {
      this.scene.start('GameOverScene', {
        score: this.score,
        wave: this.currentWave,
      });
    });
  }
  
  /**
   * Update - Called every frame
   * 
   * @param {number} time - Total elapsed time in ms
   * @param {number} delta - Time since last frame in ms
   */
  update(time, delta) {
    if (this.isGameOver || this.isPaused) return;
    
    // Update wave manager (handles spawning)
    this.waveManager.update(time, delta);
    
    // Update all zombies
    // (Movement is handled in Zombie class via the group's runChildUpdate)
    
    // Check for zombies that have reached the player
    this.zombies.getChildren().forEach(sprite => {
      if (sprite.active && sprite.getData('zombie')) {
        const zombie = sprite.getData('zombie');
        if (zombie.hasReachedPlayer()) {
          this.onZombieReachedPlayer(zombie);
          zombie.destroy();
        }
      }
    });
  }
}

export default GameScene;
