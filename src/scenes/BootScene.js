/**
 * Boot Scene
 * 
 * PURPOSE:
 * This scene runs first and handles loading all game assets (images, sounds, etc.)
 * While assets load, we display a loading bar to show progress.
 * Once loading completes, we transition to the Menu scene.
 * 
 * PHASER SCENE LIFECYCLE:
 * -----------------------
 * 1. init()     - Called first, receives data passed from previous scene
 * 2. preload()  - Load assets here (images, audio, etc.)
 * 3. create()   - Called after preload, set up game objects
 * 4. update()   - Called every frame (game loop) - optional
 * 
 * ADDING NEW ASSETS:
 * - Images: this.load.image('key', 'path/to/image.png')
 * - Spritesheets: this.load.spritesheet('key', 'path', { frameWidth, frameHeight })
 * - Audio: this.load.audio('key', 'path/to/sound.mp3')
 */

import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/game.config.js';
import { getAllZombieTypes } from '../config/zombies.config.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    // 'BootScene' is the unique key used to reference this scene
    super('BootScene');
  }
  
  /**
   * Preload - Load all game assets
   * 
   * Phaser handles loading asynchronously. Assets aren't available
   * until create() is called.
   */
  preload() {
    // Display loading progress
    this.createLoadingBar();
    
    // Load zombie sprites dynamically from config
    this.loadZombieSprites();
    
    // Load UI elements
    this.loadUIAssets();
    
    // Load audio (placeholder - uncomment when audio files exist)
    // this.loadAudio();
  }
  
  /**
   * Create a loading bar to show asset loading progress
   */
  createLoadingBar() {
    const width = GAME_CONFIG.WIDTH;
    const height = GAME_CONFIG.HEIGHT;
    
    // "Loading..." text
    const loadingText = this.add.text(width / 2, height / 2 - 50, 'Loading...', {
      fontFamily: GAME_CONFIG.UI_FONT,
      fontSize: '32px',
      color: GAME_CONFIG.UI_COLOR,
    });
    loadingText.setOrigin(0.5); // Center the text on its position
    
    // Progress bar background
    const progressBarBg = this.add.rectangle(
      width / 2,      // x position (center)
      height / 2,     // y position (center)
      400,            // width
      30,             // height
      0x333333        // color (dark gray)
    );
    
    // Progress bar fill (starts empty, will grow)
    const progressBar = this.add.rectangle(
      width / 2 - 200 + 2,  // Start at left edge (with 2px padding)
      height / 2,
      0,                     // Width starts at 0
      26,                    // Height (slightly smaller than bg)
      0x00ff00               // Color (green)
    );
    progressBar.setOrigin(0, 0.5); // Anchor to left side so it grows right
    
    // Update progress bar as assets load
    this.load.on('progress', (value) => {
      // value is 0-1, multiply by max width (396 = 400 - 4 for padding)
      progressBar.width = 396 * value;
    });
    
    // When loading completes
    this.load.on('complete', () => {
      loadingText.setText('Ready!');
    });
  }
  
  /**
   * Load all zombie sprites defined in the config
   */
  loadZombieSprites() {
    const zombieTypes = getAllZombieTypes();
    
    for (const zombie of zombieTypes) {
      // Check if sprite file exists by attempting to load it
      // If it fails, we'll use the fallback color (handled in Zombie entity)
      this.load.image(
        `zombie_${zombie.id}`,                    // Key to reference this asset
        `assets/images/zombies/${zombie.sprite}`  // File path
      );
    }
    
    // Also load a placeholder texture we can generate if images don't exist
    // (We'll create this in create() if needed)
  }
  
  /**
   * Load UI assets (crosshair, buttons, etc.)
   */
  loadUIAssets() {
    // Crosshair
    this.load.image('crosshair', 'assets/images/ui/crosshair.png');
    
    // Background
    this.load.image('background', 'assets/images/backgrounds/gallery.png');
    
    // Buttons (for menu)
    this.load.image('button', 'assets/images/ui/button.png');
  }
  
  /**
   * Load audio files
   * Uncomment when you have audio files ready
   */
  loadAudio() {
    // Gunshots
    this.load.audio('pistol_fire', 'assets/audio/sfx/pistol_fire.mp3');
    this.load.audio('reload', 'assets/audio/sfx/reload.mp3');
    
    // Zombie sounds
    this.load.audio('zombie_hit', 'assets/audio/sfx/zombie_hit.mp3');
    this.load.audio('zombie_death', 'assets/audio/sfx/zombie_death.mp3');
    
    // Music
    this.load.audio('music_gameplay', 'assets/audio/music/gameplay.mp3');
  }
  
  /**
   * Create - Called after all assets are loaded
   */
  create() {
    // Generate fallback textures for any missing assets
    this.createFallbackTextures();
    
    // Short delay then transition to menu
    this.time.delayedCall(500, () => {
      this.scene.start('MenuScene');
    });
  }
  
  /**
   * Create simple colored rectangles as fallback textures
   * These are used when image files don't exist yet
   */
  createFallbackTextures() {
    const graphics = this.add.graphics();
    
    // Check if crosshair loaded, if not create a simple one
    if (!this.textures.exists('crosshair')) {
      graphics.lineStyle(3, 0xff0000);
      graphics.strokeCircle(16, 16, 12);
      graphics.lineBetween(16, 0, 16, 32);
      graphics.lineBetween(0, 16, 32, 16);
      graphics.generateTexture('crosshair', 32, 32);
      graphics.clear();
    }
    
    // Check if background loaded, if not create gradient
    if (!this.textures.exists('background')) {
      // Create a simple gradient background
      graphics.fillGradientStyle(0x2d1b4e, 0x2d1b4e, 0x1a1a2e, 0x1a1a2e);
      graphics.fillRect(0, 0, GAME_CONFIG.WIDTH, GAME_CONFIG.HEIGHT);
      graphics.generateTexture('background', GAME_CONFIG.WIDTH, GAME_CONFIG.HEIGHT);
      graphics.clear();
    }
    
    // Create fallback zombie textures (colored rectangles)
    const zombieTypes = getAllZombieTypes();
    for (const zombie of zombieTypes) {
      const key = `zombie_${zombie.id}`;
      if (!this.textures.exists(key)) {
        // Draw a cardboard cutout shape
        graphics.fillStyle(zombie.fallbackColor);
        graphics.fillRoundedRect(0, 0, zombie.hitboxWidth, zombie.hitboxHeight, 8);
        
        // Add a simple face
        graphics.fillStyle(0x000000);
        graphics.fillCircle(zombie.hitboxWidth * 0.35, zombie.hitboxHeight * 0.25, 8);
        graphics.fillCircle(zombie.hitboxWidth * 0.65, zombie.hitboxHeight * 0.25, 8);
        graphics.fillRect(zombie.hitboxWidth * 0.3, zombie.hitboxHeight * 0.45, zombie.hitboxWidth * 0.4, 10);
        
        graphics.generateTexture(key, zombie.hitboxWidth, zombie.hitboxHeight);
        graphics.clear();
      }
    }
    
    // Create button fallback
    if (!this.textures.exists('button')) {
      graphics.fillStyle(0x4a4a4a);
      graphics.fillRoundedRect(0, 0, 200, 50, 10);
      graphics.generateTexture('button', 200, 50);
      graphics.clear();
    }
    
    // Clean up the graphics object
    graphics.destroy();
  }
}

export default BootScene;
