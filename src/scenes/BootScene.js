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
    
    // Check if background loaded, if not create spooky graveyard
    if (!this.textures.exists('background')) {
      this.createGraveyardBackground(graphics);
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
    
    // Create skull icon for score display
    if (!this.textures.exists('skull_icon')) {
      this.createSkullIcon(graphics);
    }
    
    // Create ammo/bullet icon
    if (!this.textures.exists('ammo_icon')) {
      this.createAmmoIcon(graphics);
    }
    
    // Clean up the graphics object
    graphics.destroy();
  }
  
  /**
   * Create a spooky graveyard background
   * Procedurally generated: night sky, moon, hills, tombstones, fog
   */
  createGraveyardBackground(graphics) {
    const width = GAME_CONFIG.WIDTH;
    const height = GAME_CONFIG.HEIGHT;
    
    // === NIGHT SKY GRADIENT ===
    // Dark blue at top, purple-ish at horizon
    const skyColors = [
      { y: 0, color: 0x0a0a1a },      // Very dark blue-black
      { y: 0.4, color: 0x1a1a3a },    // Dark blue
      { y: 0.7, color: 0x2d1f4e },    // Purple-blue
      { y: 1.0, color: 0x1a1a2e },    // Dark purple
    ];
    
    // Draw sky gradient (manual since fillGradientStyle is limited)
    for (let y = 0; y < height; y++) {
      const t = y / height;
      let color;
      
      // Find which gradient segment we're in
      for (let i = 0; i < skyColors.length - 1; i++) {
        if (t >= skyColors[i].y && t <= skyColors[i + 1].y) {
          const segmentT = (t - skyColors[i].y) / (skyColors[i + 1].y - skyColors[i].y);
          color = this.lerpColor(skyColors[i].color, skyColors[i + 1].color, segmentT);
          break;
        }
      }
      
      graphics.fillStyle(color || 0x1a1a2e);
      graphics.fillRect(0, y, width, 1);
    }
    
    // === STARS ===
    graphics.fillStyle(0xffffff);
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height * 0.5; // Only in upper half
      const size = Math.random() * 2 + 0.5;
      const alpha = Math.random() * 0.5 + 0.3;
      graphics.fillStyle(0xffffff, alpha);
      graphics.fillCircle(x, y, size);
    }
    
    // === MOON ===
    const moonX = width * 0.8;
    const moonY = height * 0.15;
    const moonRadius = 40;
    
    // Moon glow (outer)
    for (let r = moonRadius + 40; r > moonRadius; r -= 5) {
      const alpha = 0.02 * (1 - (r - moonRadius) / 40);
      graphics.fillStyle(0xffffcc, alpha);
      graphics.fillCircle(moonX, moonY, r);
    }
    
    // Moon body
    graphics.fillStyle(0xf5f5dc);
    graphics.fillCircle(moonX, moonY, moonRadius);
    
    // Moon craters (subtle)
    graphics.fillStyle(0xe0e0c0, 0.3);
    graphics.fillCircle(moonX - 10, moonY - 5, 8);
    graphics.fillCircle(moonX + 15, moonY + 10, 6);
    graphics.fillCircle(moonX - 5, moonY + 15, 5);
    
    // === DISTANT HILLS (silhouette) ===
    graphics.fillStyle(0x15152a);
    graphics.beginPath();
    graphics.moveTo(0, height * 0.55);
    
    // Wavy hill line
    for (let x = 0; x <= width; x += 20) {
      const hillY = height * 0.55 + Math.sin(x * 0.008) * 30 + Math.sin(x * 0.015) * 15;
      graphics.lineTo(x, hillY);
    }
    graphics.lineTo(width, height);
    graphics.lineTo(0, height);
    graphics.closePath();
    graphics.fill();
    
    // === CLOSER HILL WITH DEAD TREES ===
    graphics.fillStyle(0x0d0d1a);
    graphics.beginPath();
    graphics.moveTo(0, height * 0.65);
    
    for (let x = 0; x <= width; x += 15) {
      const hillY = height * 0.65 + Math.sin(x * 0.01 + 2) * 20 + Math.sin(x * 0.02) * 10;
      graphics.lineTo(x, hillY);
    }
    graphics.lineTo(width, height);
    graphics.lineTo(0, height);
    graphics.closePath();
    graphics.fill();
    
    // Dead trees silhouettes
    this.drawDeadTree(graphics, width * 0.1, height * 0.62, 0.8);
    this.drawDeadTree(graphics, width * 0.85, height * 0.63, 0.7);
    this.drawDeadTree(graphics, width * 0.45, height * 0.67, 0.5);
    
    // === FOREGROUND GROUND ===
    graphics.fillStyle(0x0a0a12);
    graphics.fillRect(0, height * 0.75, width, height * 0.25);
    
    // === TOMBSTONES ===
    const tombstonePositions = [
      { x: width * 0.15, y: height * 0.72, scale: 0.6 },
      { x: width * 0.3, y: height * 0.70, scale: 0.7 },
      { x: width * 0.5, y: height * 0.68, scale: 0.8 },
      { x: width * 0.7, y: height * 0.71, scale: 0.65 },
      { x: width * 0.9, y: height * 0.69, scale: 0.75 },
      // Foreground tombstones (larger, darker)
      { x: width * 0.08, y: height * 0.85, scale: 1.2, dark: true },
      { x: width * 0.95, y: height * 0.88, scale: 1.1, dark: true },
    ];
    
    for (const ts of tombstonePositions) {
      this.drawTombstone(graphics, ts.x, ts.y, ts.scale, ts.dark);
    }
    
    // === FOG LAYERS ===
    // Low fog near the ground
    for (let i = 0; i < 5; i++) {
      const fogY = height * 0.8 + i * 15;
      const alpha = 0.05 - i * 0.008;
      graphics.fillStyle(0x445566, alpha);
      
      graphics.beginPath();
      graphics.moveTo(0, fogY);
      for (let x = 0; x <= width; x += 30) {
        const waveY = fogY + Math.sin(x * 0.02 + i) * 10;
        graphics.lineTo(x, waveY);
      }
      graphics.lineTo(width, height);
      graphics.lineTo(0, height);
      graphics.closePath();
      graphics.fill();
    }
    
    // === GENERATE TEXTURE ===
    graphics.generateTexture('background', width, height);
    graphics.clear();
  }
  
  /**
   * Draw a dead tree silhouette
   */
  drawDeadTree(graphics, x, y, scale) {
    graphics.fillStyle(0x050508);
    
    // Trunk
    const trunkWidth = 8 * scale;
    const trunkHeight = 80 * scale;
    graphics.fillRect(x - trunkWidth / 2, y - trunkHeight, trunkWidth, trunkHeight);
    
    // Branches (simple lines made of thin rects)
    const branches = [
      { angle: -0.5, length: 40, yOffset: 20 },
      { angle: 0.4, length: 35, yOffset: 30 },
      { angle: -0.3, length: 30, yOffset: 50 },
      { angle: 0.6, length: 25, yOffset: 45 },
    ];
    
    for (const branch of branches) {
      const startY = y - trunkHeight + branch.yOffset * scale;
      const endX = x + Math.cos(branch.angle) * branch.length * scale;
      const endY = startY - Math.sin(Math.abs(branch.angle)) * branch.length * scale * 0.5;
      
      graphics.lineStyle(3 * scale, 0x050508);
      graphics.lineBetween(x, startY, endX, endY);
    }
  }
  
  /**
   * Draw a tombstone silhouette
   */
  drawTombstone(graphics, x, y, scale, isDark = false) {
    const color = isDark ? 0x030305 : 0x1a1a25;
    graphics.fillStyle(color);
    
    const w = 30 * scale;
    const h = 45 * scale;
    
    // Main body
    graphics.fillRect(x - w / 2, y - h, w, h);
    
    // Rounded top
    graphics.fillCircle(x, y - h, w / 2);
    
    // Cross on some tombstones
    if (Math.random() > 0.5) {
      graphics.fillStyle(isDark ? 0x020203 : 0x151520);
      const crossW = 4 * scale;
      const crossH = 15 * scale;
      graphics.fillRect(x - crossW / 2, y - h - crossH, crossW, crossH);
      graphics.fillRect(x - crossH / 3, y - h - crossH * 0.7, crossH * 0.7, crossW);
    }
  }
  
  /**
   * Create an ammo/bullet icon for the ammo display
   */
  createAmmoIcon(graphics) {
    const width = 24;
    const height = 40;
    
    // Bullet casing (brass/gold)
    graphics.fillStyle(0xd4a84b);
    graphics.fillRoundedRect(4, 0, width - 8, height * 0.55, 3);
    
    // Bullet tip (copper/bronze)
    graphics.fillStyle(0xb87333);
    graphics.beginPath();
    graphics.moveTo(4, height * 0.55);
    graphics.lineTo(width - 4, height * 0.55);
    graphics.lineTo(width / 2, height - 2);
    graphics.closePath();
    graphics.fill();
    
    // Highlight on casing
    graphics.fillStyle(0xffd700, 0.4);
    graphics.fillRect(6, 3, 4, height * 0.4);
    
    // Primer circle at top
    graphics.fillStyle(0x888888);
    graphics.fillCircle(width / 2, 5, 4);
    
    graphics.generateTexture('ammo_icon', width, height);
    graphics.clear();
  }
  
  /**
   * Create a skull icon for the score display
   */
  createSkullIcon(graphics) {
    const size = 32;
    const cx = size / 2;
    const cy = size / 2;
    
    // Skull outline (greenish zombie color)
    graphics.fillStyle(0x7cba5f);
    
    // Main skull shape (rounded)
    graphics.fillCircle(cx, cy - 2, 12);
    graphics.fillRoundedRect(cx - 10, cy, 20, 12, 4);
    
    // Darker shade for depth
    graphics.fillStyle(0x5a8a45);
    graphics.fillCircle(cx - 1, cy, 11);
    
    // Eye sockets (dark)
    graphics.fillStyle(0x1a1a1a);
    graphics.fillCircle(cx - 5, cy - 3, 4);
    graphics.fillCircle(cx + 5, cy - 3, 4);
    
    // Eye glow (red/orange for zombie)
    graphics.fillStyle(0xff4444);
    graphics.fillCircle(cx - 5, cy - 3, 2);
    graphics.fillCircle(cx + 5, cy - 3, 2);
    
    // Nose hole
    graphics.fillStyle(0x1a1a1a);
    graphics.fillTriangle(cx, cy + 1, cx - 2, cy + 5, cx + 2, cy + 5);
    
    // Teeth
    graphics.fillStyle(0xccccaa);
    for (let i = 0; i < 4; i++) {
      graphics.fillRect(cx - 7 + i * 4, cy + 8, 3, 5);
    }
    
    // Cracks for zombie effect
    graphics.lineStyle(1, 0x4a6a35);
    graphics.lineBetween(cx + 3, cy - 10, cx + 6, cy - 2);
    graphics.lineBetween(cx - 8, cy - 5, cx - 5, cy + 2);
    
    graphics.generateTexture('skull_icon', size, size);
    graphics.clear();
  }
  
  /**
   * Linearly interpolate between two colors
   */
  lerpColor(color1, color2, t) {
    const r1 = (color1 >> 16) & 0xff;
    const g1 = (color1 >> 8) & 0xff;
    const b1 = color1 & 0xff;
    
    const r2 = (color2 >> 16) & 0xff;
    const g2 = (color2 >> 8) & 0xff;
    const b2 = color2 & 0xff;
    
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);
    
    return (r << 16) | (g << 8) | b;
  }
}

export default BootScene;
