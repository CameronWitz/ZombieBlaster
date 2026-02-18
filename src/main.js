/**
 * ZombieBlaster - Main Entry Point
 * 
 * This file initializes the Phaser game instance and registers all scenes.
 * 
 * PHASER BASICS FOR NEW DEVELOPERS:
 * ---------------------------------
 * Phaser is a 2D game framework. Key concepts:
 * 
 * - Game: The main Phaser instance that manages everything
 * - Scene: A game state (menu, gameplay, game over, etc.)
 * - Sprite: A visual game object with position, scale, etc.
 * - Physics: Optional system for movement and collisions
 * 
 * The game flows through scenes: Boot → Menu → Game → GameOver → Menu...
 */

import Phaser from 'phaser';
import { GAME_CONFIG } from './config/game.config.js';

// Import all scenes
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { GameScene } from './scenes/GameScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';

/**
 * Phaser Game Configuration
 * 
 * This object tells Phaser how to set up the game.
 * See: https://photonstorm.github.io/phaser3-docs/Phaser.Types.Core.html#.GameConfig
 */
const config = {
  // Rendering type: AUTO will use WebGL if available, fallback to Canvas
  type: Phaser.AUTO,
  
  // DOM element to inject the canvas into
  parent: 'game-container',
  
  // Game dimensions (from our config file)
  width: GAME_CONFIG.WIDTH,
  height: GAME_CONFIG.HEIGHT,
  
  // Background color
  backgroundColor: GAME_CONFIG.BACKGROUND_COLOR,
  
  // Scale manager - handles responsive sizing
  scale: {
    // FIT: Scale the game to fit the container while maintaining aspect ratio
    mode: Phaser.Scale.FIT,
    
    // Center the game horizontally and vertically
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  
  // Register all game scenes
  // The first scene in the array runs first (BootScene)
  scene: [
    BootScene,
    MenuScene,
    GameScene,
    GameOverScene,
  ],
  
  // Disable right-click context menu on the game canvas
  disableContextMenu: true,
  
  // Audio configuration
  audio: {
    // Disable audio for now (we'll add sounds later)
    disableWebAudio: false,
  },
};

// Create the game instance
// This kicks off the entire game - Phaser handles the rest!
const game = new Phaser.Game(config);

// Export for debugging (accessible in browser console as window.game)
window.game = game;
