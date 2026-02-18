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
import { AmmoPickup } from '../entities/AmmoPickup.js';
import { BonusTarget } from '../entities/BonusTarget.js';
import { WaveManager } from '../managers/WaveManager.js';
import { debug } from '../utils/debug.js';
import { AudioGenerator } from '../utils/AudioGenerator.js';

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
    
    // Muzzle flash effect
    this.muzzleFlash = null;
    
    // Slow reload wheel
    this.reloadWheel = null;
    this.reloadWheelBg = null;
    this.reloadProgress = 0;
    
    // Audio generator for sound effects
    this.audio = null;
    
    // Ammo pickups
    this.ammoPickups = [];
    this.lastAmmoSpawnTime = 0;
    
    // Bonus targets
    this.bonusTargets = [];
    this.lastBonusSpawnTime = 0;
    
    // Score display (for tweening)
    this.displayedScore = 0;
    
    // Input state
    this.canShoot = true;
    this.lastShotTime = 0;
  }
  
  /**
   * Create - Set up the game
   */
  create() {
    debug.info('GameScene', 'Creating game scene...');
    
    try {
      // Set up the background
      this.createBackground();
      
      // Array to hold Zombie instances (not just sprites)
      this.zombieInstances = [];
      
      // Create the zombie group (container for sprite management)
      this.zombies = this.add.group();
      
      // Initialize the player
      this.player = new Player(this);
      debug.info('GameScene', 'Player created');
      
      // Initialize wave manager
      this.waveManager = new WaveManager(this);
      debug.info('GameScene', 'WaveManager created');
      
      // Create UI elements
      this.createUI();
      debug.info('GameScene', 'UI created');
      
      // Set up input handlers
      this.setupInput();
      debug.info('GameScene', 'Input setup complete');
      
      // Create crosshair (always on top)
      this.createCrosshair();
      debug.info('GameScene', 'Crosshair created');
      
      // Create muzzle flash effect
      this.createMuzzleFlash();
      debug.info('GameScene', 'Muzzle flash created');
      
      // Create slow reload wheel
      this.createReloadWheel();
      debug.info('GameScene', 'Reload wheel created');
      
      // Initialize audio generator
      this.audio = new AudioGenerator(this);
      debug.info('GameScene', 'Audio generator initialized');
      
      // Start the first wave after a delay
      this.time.delayedCall(WAVE_CONFIG.INITIAL_DELAY_MS, () => {
        debug.info('GameScene', 'Starting first wave...');
        this.waveManager.startNextWave();
      });
      
      debug.info('GameScene', 'Game scene created successfully');
    } catch (error) {
      debug.error('GameScene', 'Error in create():', error);
      console.error(error.stack);
    }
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
    
    // DEBUG: Draw spawn position guides (toggle with DEBUG_MODE in config)
    console.log('DEBUG_MODE:', GAME_CONFIG.DEBUG_MODE);
    if (GAME_CONFIG.DEBUG_MODE) {
      console.log('Drawing debug lines at FAR_Y:', GAME_CONFIG.FAR_Y_POSITION, 'NEAR_Y:', GAME_CONFIG.NEAR_Y_POSITION);
      this.debugLines = this.add.graphics();
      this.debugLines.setDepth(500);
      
      // FAR_Y line (where zombies spawn) - CYAN
      this.debugLines.lineStyle(2, 0x00ffff, 0.8);
      this.debugLines.lineBetween(0, GAME_CONFIG.FAR_Y_POSITION, GAME_CONFIG.WIDTH, GAME_CONFIG.FAR_Y_POSITION);
      
      // NEAR_Y line (where zombies reach player) - RED  
      this.debugLines.lineStyle(2, 0xff0000, 0.8);
      this.debugLines.lineBetween(0, GAME_CONFIG.NEAR_Y_POSITION, GAME_CONFIG.WIDTH, GAME_CONFIG.NEAR_Y_POSITION);
      
      // Labels
      this.add.text(10, GAME_CONFIG.FAR_Y_POSITION - 20, `FAR_Y: ${GAME_CONFIG.FAR_Y_POSITION}`, { fontSize: '14px', color: '#00ffff' }).setDepth(501);
      this.add.text(10, GAME_CONFIG.NEAR_Y_POSITION + 5, `NEAR_Y: ${GAME_CONFIG.NEAR_Y_POSITION}`, { fontSize: '14px', color: '#ff0000' }).setDepth(501);
    }
  }
  
  /**
   * Create all UI elements
   */
  createUI() {
    const { WIDTH, HEIGHT, UI_FONT, UI_COLOR } = GAME_CONFIG;
    
    // Skull icon for score (top left)
    this.ui.skullIcon = this.add.image(25, 28, 'skull_icon');
    this.ui.skullIcon.setScale(1.2);
    this.ui.skullIcon.setDepth(100);
    
    // Score display (next to skull)
    this.ui.scoreText = this.add.text(50, 20, '0', {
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
    
    // Ammo display (bottom center) - icon with count to the right, label below
    this.ui.ammoIcon = this.add.image(WIDTH / 2 - 25, HEIGHT - 45, 'ammo_icon');
    this.ui.ammoIcon.setScale(0.8);
    this.ui.ammoIcon.setDepth(100);
    
    this.ui.ammoText = this.add.text(WIDTH / 2 + 5, HEIGHT - 45, '', {
      fontFamily: UI_FONT,
      fontSize: '28px',
      color: UI_COLOR,
      stroke: '#000000',
      strokeThickness: 3,
    });
    this.ui.ammoText.setOrigin(0, 0.5);
    this.ui.ammoText.setDepth(100);
    
    // "AMMO" label below
    this.ui.ammoLabel = this.add.text(WIDTH / 2, HEIGHT - 15, 'AMMO', {
      fontFamily: UI_FONT,
      fontSize: '14px',
      color: '#888888',
      stroke: '#000000',
      strokeThickness: 2,
    });
    this.ui.ammoLabel.setOrigin(0.5, 1);
    this.ui.ammoLabel.setDepth(100);
    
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
    // Score (displayed score is tweened separately)
    this.ui.scoreText.setText(`${Math.floor(this.displayedScore)}`);
    
    // Wave
    this.ui.waveText.setText(`Wave ${this.currentWave}`);
    
    // Health bar
    const healthPercent = this.player.health / GAME_CONFIG.STARTING_HEALTH;
    this.ui.healthBar.setScale(healthPercent, 1);
    
    // Health bar stays red, but gets darker/more urgent when low
    if (healthPercent > 0.6) {
      this.ui.healthBar.setFillStyle(0xff4444); // Bright red
    } else if (healthPercent > 0.3) {
      this.ui.healthBar.setFillStyle(0xdd2222); // Medium red
    } else {
      this.ui.healthBar.setFillStyle(0xaa0000); // Dark red (critical)
    }
    
    // Ammo - show bullet count and warning if low
    const weapon = this.player.getCurrentWeapon();
    let ammoColor = '#ffffff';
    let iconTint = 0xffffff;
    
    if (this.player.currentAmmo === 0) {
      ammoColor = '#ff4444';
      iconTint = 0xff4444;
    } else if (this.player.currentAmmo <= 3) {
      ammoColor = '#ffff44';
      iconTint = 0xffff44;
    }
    
    this.ui.ammoText.setStyle({ color: ammoColor });
    this.ui.ammoText.setText(`${this.player.currentAmmo}`);
    this.ui.ammoIcon.setTint(iconTint);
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
   * Create the muzzle flash effect (hidden by default)
   */
  createMuzzleFlash() {
    // Create a container for the flash effect
    this.muzzleFlash = this.add.container(0, 0);
    this.muzzleFlash.setDepth(999);
    this.muzzleFlash.setAlpha(0);
    
    // Main flash (bright yellow-white center)
    const flash = this.add.ellipse(0, 0, 40, 20, 0xffff88);
    flash.setAlpha(0.9);
    
    // Outer glow
    const glow = this.add.ellipse(0, 0, 60, 30, 0xff8800);
    glow.setAlpha(0.5);
    
    // Add to container (glow behind flash)
    this.muzzleFlash.add([glow, flash]);
    
    // Randomly rotate for variety
    this.muzzleFlash.setRotation(Math.random() * Math.PI);
  }
  
  /**
   * Show the muzzle flash effect at the crosshair position
   */
  showMuzzleFlash(x, y) {
    // Position slightly behind crosshair (toward bottom of screen - "gun" position)
    this.muzzleFlash.setPosition(x, y + 20);
    this.muzzleFlash.setRotation(Math.random() * Math.PI * 2);
    this.muzzleFlash.setScale(0.8 + Math.random() * 0.4);
    this.muzzleFlash.setAlpha(1);
    
    // Quick fade out
    this.tweens.add({
      targets: this.muzzleFlash,
      alpha: 0,
      scale: 1.5,
      duration: 80,
      ease: 'Power2',
    });
  }
  
  /**
   * Create the slow reload wheel indicator
   */
  createReloadWheel() {
    const cx = GAME_CONFIG.WIDTH / 2;
    const cy = GAME_CONFIG.HEIGHT / 2;
    const radius = 40;
    
    // Background circle (dark, semi-transparent)
    this.reloadWheelBg = this.add.graphics();
    this.reloadWheelBg.setDepth(998);
    this.reloadWheelBg.setAlpha(0);
    
    // Progress arc (will be redrawn each frame)
    this.reloadWheel = this.add.graphics();
    this.reloadWheel.setDepth(999);
    this.reloadWheel.setAlpha(0);
    
    // "SLOW RELOAD" text
    this.reloadText = this.add.text(cx, cy + radius + 20, 'SLOW RELOAD', {
      fontFamily: GAME_CONFIG.UI_FONT,
      fontSize: '16px',
      color: '#ff6644',
      stroke: '#000000',
      strokeThickness: 3,
    });
    this.reloadText.setOrigin(0.5);
    this.reloadText.setDepth(999);
    this.reloadText.setAlpha(0);
  }
  
  /**
   * Show the slow reload wheel and start animating
   * 
   * @param {number} duration - Duration of reload in ms
   */
  startSlowReload(duration) {
    const cx = GAME_CONFIG.WIDTH / 2;
    const cy = GAME_CONFIG.HEIGHT / 2;
    const radius = 40;
    
    // Draw background circle
    this.reloadWheelBg.clear();
    this.reloadWheelBg.fillStyle(0x000000, 0.5);
    this.reloadWheelBg.fillCircle(cx, cy, radius + 5);
    this.reloadWheelBg.lineStyle(4, 0x333333);
    this.reloadWheelBg.strokeCircle(cx, cy, radius);
    
    // Fade in
    this.reloadWheelBg.setAlpha(0);
    this.reloadWheel.setAlpha(0);
    this.reloadText.setAlpha(0);
    
    this.tweens.add({
      targets: [this.reloadWheelBg, this.reloadWheel, this.reloadText],
      alpha: 1,
      duration: 150,
    });
    
    // Animate the progress
    this.reloadProgress = 0;
    this.reloadStartTime = this.time.now;
    this.reloadDuration = duration;
    this.isShowingReloadWheel = true;
  }
  
  /**
   * Update the reload wheel progress
   */
  updateReloadWheel() {
    if (!this.isShowingReloadWheel) return;
    
    const elapsed = this.time.now - this.reloadStartTime;
    this.reloadProgress = Math.min(elapsed / this.reloadDuration, 1);
    
    const cx = GAME_CONFIG.WIDTH / 2;
    const cy = GAME_CONFIG.HEIGHT / 2;
    const radius = 40;
    
    // Redraw progress arc
    this.reloadWheel.clear();
    this.reloadWheel.lineStyle(6, 0xff6644);
    
    // Draw arc from top, clockwise
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (Math.PI * 2 * this.reloadProgress);
    
    this.reloadWheel.beginPath();
    this.reloadWheel.arc(cx, cy, radius, startAngle, endAngle, false);
    this.reloadWheel.strokePath();
    
    // If complete, hide the wheel
    if (this.reloadProgress >= 1) {
      this.hideReloadWheel();
    }
  }
  
  /**
   * Hide the reload wheel
   */
  hideReloadWheel() {
    this.isShowingReloadWheel = false;
    
    this.tweens.add({
      targets: [this.reloadWheelBg, this.reloadWheel, this.reloadText],
      alpha: 0,
      duration: 150,
    });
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
      // Play empty click if out of ammo
      if (this.player.currentAmmo <= 0) {
        this.audio?.playEmptyClick();
        
        // Emergency reload - give 1 bullet after cooldown
        if (!this.player.isEmergencyReloading) {
          this.player.emergencyReload();
          this.startSlowReload(2000); // 2 second reload
        }
      }
      return;
    }
    
    // Fire the weapon
    this.player.shoot();
    
    // Play gunshot sound
    this.audio?.playGunshot();
    
    // Show muzzle flash
    this.showMuzzleFlash(pointer.x, pointer.y);
    
    // First check for ammo pickup hits (priority)
    const hitAmmo = this.checkAmmoHit(pointer.x, pointer.y);
    
    // Check for bonus target hits
    const hitBonus = this.checkBonusHit(pointer.x, pointer.y);
    
    // Then check for zombie hits
    const hitZombie = this.checkHit(pointer.x, pointer.y);
    
    // Play hit sound if we hit a zombie
    if (hitZombie) {
      this.audio?.playZombieHit();
    }
    
    // Update ammo display
    this.updateUI();
    
    // Visual feedback: crosshair pulse
    this.tweens.add({
      targets: this.crosshair,
      scale: 1.3,
      duration: 50,
      yoyo: true,
    });
    
    // Screen shake on shot (subtle)
    this.cameras.main.shake(30, 0.002);
  }
  
  /**
   * Check if shot hit any ammo pickups
   * 
   * @param {number} x - Click X position
   * @param {number} y - Click Y position
   * @returns {boolean} Whether an ammo pickup was hit
   */
  checkAmmoHit(x, y) {
    for (let i = this.ammoPickups.length - 1; i >= 0; i--) {
      const pickup = this.ammoPickups[i];
      
      if (pickup.isActive && pickup.containsPoint(x, y)) {
        // Collect the ammo
        const amount = pickup.collect();
        this.player.addAmmo(amount);
        
        // Remove from array
        this.ammoPickups.splice(i, 1);
        
        // Hide reload wheel since we got ammo
        if (this.isShowingReloadWheel) {
          this.hideReloadWheel();
        }
        
        // Update UI
        this.updateUI();
        
        return true;
      }
    }
    return false;
  }
  
  /**
   * Check if shot hit any bonus targets
   * 
   * @param {number} x - Click X position
   * @param {number} y - Click Y position
   * @returns {boolean} Whether a bonus target was hit
   */
  checkBonusHit(x, y) {
    for (let i = this.bonusTargets.length - 1; i >= 0; i--) {
      const target = this.bonusTargets[i];
      
      if (target.isActive && target.containsPoint(x, y)) {
        // Get position for floater
        const floaterX = target.container.x;
        const floaterY = target.container.y;
        
        // Hit the target and get points
        const points = target.hit();
        
        // Add score with floater
        this.addScore(points, floaterX, floaterY);
        
        // Remove from array
        this.bonusTargets.splice(i, 1);
        
        return true;
      }
    }
    return false;
  }
  
  /**
   * Spawn an ammo pickup
   */
  spawnAmmoPickup() {
    const pickup = new AmmoPickup(this, {
      ammoAmount: 3 + Math.floor(Math.random() * 3), // 3-5 bullets
      y: 150 + Math.random() * 250, // Random height in upper-middle area
    });
    
    this.ammoPickups.push(pickup);
    debug.debug('GameScene', 'Spawned ammo pickup');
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
    
    // Sort zombies by depth (closest/largest first - they're visually in front)
    const sortedZombies = [...this.zombieInstances]
      .filter(z => z && z.isAlive)
      .sort((a, b) => b.currentDepth - a.currentDepth);
    
    // Check each zombie
    for (const zombie of sortedZombies) {
      // Get zombie bounds from sprite (accounting for scale)
      const bounds = zombie.getBounds();
      
      // Check if click is within bounds
      // For shotgun, check within spread radius
      let isHit = false;
      
      if (weapon.spreadRadius) {
        // Shotgun: check if zombie center is within spread radius of click
        const zombieCenter = { x: zombie.sprite.x, y: zombie.sprite.y };
        const distance = Phaser.Math.Distance.Between(x, y, zombieCenter.x, zombieCenter.y);
        isHit = distance <= weapon.spreadRadius;
      } else {
        // Normal weapon: precise click required
        isHit = bounds.contains(x, y);
      }
      
      if (isHit) {
        hitSomething = true;
        debug.debug('GameScene', `Hit ${zombie.config.id}!`);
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
    try {
      // Get the X position for this lane
      const x = GAME_CONFIG.SPAWN_LANES[laneIndex];
      
      debug.debug('GameScene', `Spawning ${config.id} at lane ${laneIndex} (x=${x})`);
      
      // Create the zombie
      const zombie = new Zombie(this, x, config, speedMultiplier);
      
      // Add to our instance array for update calls
      this.zombieInstances.push(zombie);
      
      // Add sprite to the group for Phaser management
      this.zombies.add(zombie.sprite);
      
      return zombie;
    } catch (error) {
      debug.error('GameScene', 'Error spawning zombie:', error);
      console.error(error.stack);
      return null;
    }
  }
  
  /**
   * Called when a zombie is killed
   * 
   * @param {Zombie} zombie - The killed zombie
   */
  onZombieKilled(zombie) {
    // Get position for floater before zombie is destroyed
    const floaterX = zombie.container ? zombie.container.x : zombie.x;
    const floaterY = zombie.container ? zombie.container.y - 50 : GAME_CONFIG.HEIGHT / 2;
    
    // Add points with floater
    this.addScore(zombie.config.points, floaterX, floaterY);
    
    // Remove from our tracking array
    this.removeZombie(zombie);
    
    // Notify wave manager
    this.waveManager.onZombieKilled();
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
   * Add points to the score with arcade flair
   * 
   * @param {number} points - Points to add
   * @param {number} x - X position for floater (optional)
   * @param {number} y - Y position for floater (optional)
   */
  addScore(points, x = null, y = null) {
    this.score += points;
    
    // Play arcade kill sound
    this.audio?.playArcadeKill();
    
    // Show point floater if position provided
    if (x !== null && y !== null) {
      this.showPointFloater(points, x, y);
    }
    
    // Tween the displayed score up
    this.tweens.add({
      targets: this,
      displayedScore: this.score,
      duration: 300,
      ease: 'Power2',
      onUpdate: () => {
        this.ui.scoreText.setText(`${Math.floor(this.displayedScore)}`);
      },
    });
    
    // Pulse the skull icon
    this.tweens.add({
      targets: this.ui.skullIcon,
      scale: 1.6,
      duration: 100,
      yoyo: true,
      ease: 'Power2',
    });
    
    // Flash the score text
    this.ui.scoreText.setStyle({ color: '#ffff00' });
    this.time.delayedCall(150, () => {
      this.ui.scoreText.setStyle({ color: GAME_CONFIG.UI_COLOR });
    });
  }
  
  /**
   * Show a floating point indicator
   * 
   * @param {number} points - Points to display
   * @param {number} x - X position
   * @param {number} y - Y position
   */
  showPointFloater(points, x, y) {
    // Scale based on point value (bigger points = bigger text)
    const baseSize = 24;
    const scale = Math.min(1 + (points / 100) * 0.5, 2.5); // Max 2.5x size
    const fontSize = Math.floor(baseSize * scale);
    
    // Color based on point value
    let color = '#ffffff';
    if (points >= 100) {
      color = '#ffff00'; // Gold for big points
    } else if (points >= 50) {
      color = '#88ff88'; // Green for medium
    }
    
    // Create the text
    const floater = this.add.text(x, y, `+${points}`, {
      fontFamily: GAME_CONFIG.UI_FONT,
      fontSize: `${fontSize}px`,
      color: color,
      stroke: '#000000',
      strokeThickness: 4,
    });
    floater.setOrigin(0.5);
    floater.setDepth(500);
    
    // Animate: float up and fade out
    this.tweens.add({
      targets: floater,
      y: y - 60 - (scale * 20),
      alpha: 0,
      scale: scale * 1.2,
      duration: 800,
      ease: 'Power2.easeOut',
      onComplete: () => {
        floater.destroy();
      },
    });
  }
  
  /**
   * Spawn a bonus target (zombie bird)
   */
  spawnBonusTarget() {
    const points = 75 + Math.floor(Math.random() * 75); // 75-150 points
    
    const target = new BonusTarget(this, {
      points: points,
      y: 80 + Math.random() * 100, // Upper area of screen
    });
    
    this.bonusTargets.push(target);
    debug.debug('GameScene', `Spawned bonus target worth ${points} points`);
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
    debug.info('GameScene', `Game Over! Score: ${this.score}, Wave: ${this.currentWave}`);
    this.isGameOver = true;
    
    // Zombies will stop updating because isGameOver is true
    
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
    
    try {
      // Update wave manager (handles spawning)
      this.waveManager.update(time, delta);
      
      // Update all zombie instances and check for player contact
      // Iterate backwards so we can safely remove items
      for (let i = this.zombieInstances.length - 1; i >= 0; i--) {
        const zombie = this.zombieInstances[i];
        
        // Skip dead/destroyed zombies
        if (!zombie || !zombie.isAlive) {
          this.zombieInstances.splice(i, 1);
          continue;
        }
        
        // Update zombie movement
        zombie.update(time, delta);
        
        // Check if zombie reached player
        if (zombie.hasReachedPlayer()) {
          this.onZombieReachedPlayer(zombie);
          zombie.destroy();
          this.zombieInstances.splice(i, 1);
        }
      }
      
      // Update ammo pickups
      for (let i = this.ammoPickups.length - 1; i >= 0; i--) {
        const pickup = this.ammoPickups[i];
        
        if (!pickup || !pickup.isActive) {
          this.ammoPickups.splice(i, 1);
          continue;
        }
        
        pickup.update(time, delta);
      }
      
      // Spawn ammo pickups randomly (every 4-8 seconds)
      if (time - this.lastAmmoSpawnTime > 4000 + Math.random() * 4000) {
        this.spawnAmmoPickup();
        this.lastAmmoSpawnTime = time;
      }
      
      // Update bonus targets
      for (let i = this.bonusTargets.length - 1; i >= 0; i--) {
        const target = this.bonusTargets[i];
        
        if (!target || !target.isActive) {
          this.bonusTargets.splice(i, 1);
          continue;
        }
        
        target.update(time, delta);
      }
      
      // Spawn bonus targets randomly (every 8-15 seconds)
      if (time - this.lastBonusSpawnTime > 8000 + Math.random() * 7000) {
        this.spawnBonusTarget();
        this.lastBonusSpawnTime = time;
      }
      
      // Update reload wheel if showing
      this.updateReloadWheel();
      
    } catch (error) {
      debug.error('GameScene', 'Error in update():', error);
      console.error(error.stack);
    }
  }
  
  /**
   * Remove a zombie from tracking (called when zombie dies)
   * @param {Zombie} zombie - The zombie to remove
   */
  removeZombie(zombie) {
    const index = this.zombieInstances.indexOf(zombie);
    if (index > -1) {
      this.zombieInstances.splice(index, 1);
    }
  }
}

export default GameScene;
