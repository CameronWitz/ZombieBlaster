/**
 * Menu Scene
 * 
 * PURPOSE:
 * The main menu / title screen. Players can start a new game from here.
 * 
 * FUTURE ADDITIONS:
 * - High score display
 * - Settings button
 * - Weapon selection
 */

import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/game.config.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }
  
  /**
   * Create the menu UI
   */
  create() {
    const { WIDTH, HEIGHT } = GAME_CONFIG;
    
    // Add background
    this.add.image(WIDTH / 2, HEIGHT / 2, 'background');
    
    // Game title
    const title = this.add.text(WIDTH / 2, HEIGHT * 0.3, '🧟 ZOMBIE BLASTER 🧟', {
      fontFamily: GAME_CONFIG.UI_FONT,
      fontSize: '64px',
      color: '#ff4444',
      stroke: '#000000',
      strokeThickness: 6,
    });
    title.setOrigin(0.5);
    
    // Subtitle
    const subtitle = this.add.text(WIDTH / 2, HEIGHT * 0.4, 'Arcade Shooting Gallery', {
      fontFamily: GAME_CONFIG.UI_FONT,
      fontSize: '24px',
      color: '#aaaaaa',
    });
    subtitle.setOrigin(0.5);
    
    // Play button
    this.createButton(WIDTH / 2, HEIGHT * 0.6, 'PLAY', () => {
      this.startGame();
    });
    
    // Instructions
    const instructions = this.add.text(WIDTH / 2, HEIGHT * 0.85, 
      'Click to shoot zombies before they reach you!\n' +
      'Press R to reload', {
      fontFamily: GAME_CONFIG.UI_FONT,
      fontSize: '18px',
      color: '#888888',
      align: 'center',
    });
    instructions.setOrigin(0.5);
    
    // Version number (bottom right)
    this.add.text(WIDTH - 10, HEIGHT - 10, 'v0.1.0', {
      fontFamily: GAME_CONFIG.UI_FONT,
      fontSize: '14px',
      color: '#444444',
    }).setOrigin(1, 1);
  }
  
  /**
   * Create a clickable button
   * 
   * @param {number} x - X position
   * @param {number} y - Y position
   * @param {string} label - Button text
   * @param {Function} callback - Function to call on click
   */
  createButton(x, y, label, callback) {
    // Create button background
    const button = this.add.image(x, y, 'button');
    button.setScale(1.5); // Make it bigger
    
    // Create button text
    const buttonText = this.add.text(x, y, label, {
      fontFamily: GAME_CONFIG.UI_FONT,
      fontSize: '28px',
      color: '#ffffff',
    });
    buttonText.setOrigin(0.5);
    
    // Make button interactive
    button.setInteractive({ useHandCursor: true });
    
    // Hover effects
    button.on('pointerover', () => {
      button.setTint(0xcccccc);
      buttonText.setScale(1.1);
    });
    
    button.on('pointerout', () => {
      button.clearTint();
      buttonText.setScale(1);
    });
    
    // Click handler
    button.on('pointerdown', () => {
      button.setTint(0x888888);
    });
    
    button.on('pointerup', () => {
      button.clearTint();
      callback();
    });
    
    return button;
  }
  
  /**
   * Start the game
   */
  startGame() {
    // Transition to the game scene
    // We can pass data to the next scene if needed
    this.scene.start('GameScene', {
      // Initial game data could go here
      // e.g., selectedWeapon: 'pistol'
    });
  }
}

export default MenuScene;
