/**
 * Game Over Scene
 * 
 * PURPOSE:
 * Displayed when the player's health reaches zero.
 * Shows final score and wave reached.
 * Allows returning to the menu or restarting.
 */

import Phaser from 'phaser';
import { GAME_CONFIG } from '../config/game.config.js';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }
  
  /**
   * Initialize with data from GameScene
   * 
   * @param {Object} data - Data passed from GameScene
   * @param {number} data.score - Final score
   * @param {number} data.wave - Wave reached
   */
  init(data) {
    this.finalScore = data.score || 0;
    this.finalWave = data.wave || 1;
  }
  
  /**
   * Create the game over screen
   */
  create() {
    const { WIDTH, HEIGHT, UI_FONT } = GAME_CONFIG;
    
    // Semi-transparent overlay
    const overlay = this.add.rectangle(
      WIDTH / 2,
      HEIGHT / 2,
      WIDTH,
      HEIGHT,
      0x000000,
      0.7
    );
    
    // Game Over text
    const gameOverText = this.add.text(WIDTH / 2, HEIGHT * 0.25, 'GAME OVER', {
      fontFamily: UI_FONT,
      fontSize: '72px',
      color: '#ff0000',
      stroke: '#000000',
      strokeThickness: 8,
    });
    gameOverText.setOrigin(0.5);
    
    // Score display
    const scoreText = this.add.text(WIDTH / 2, HEIGHT * 0.45, `Final Score: ${this.finalScore}`, {
      fontFamily: UI_FONT,
      fontSize: '36px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
    });
    scoreText.setOrigin(0.5);
    
    // Wave display
    const waveText = this.add.text(WIDTH / 2, HEIGHT * 0.52, `Wave Reached: ${this.finalWave}`, {
      fontFamily: UI_FONT,
      fontSize: '28px',
      color: '#aaaaaa',
      stroke: '#000000',
      strokeThickness: 3,
    });
    waveText.setOrigin(0.5);
    
    // Play Again button
    this.createButton(WIDTH / 2, HEIGHT * 0.68, 'PLAY AGAIN', () => {
      this.scene.start('GameScene');
    });
    
    // Menu button
    this.createButton(WIDTH / 2, HEIGHT * 0.8, 'MENU', () => {
      this.scene.start('MenuScene');
    });
    
    // Animate score counting up
    this.animateScore(scoreText);
  }
  
  /**
   * Animate the score counting up from 0
   * 
   * @param {Phaser.GameObjects.Text} scoreText - The score text object
   */
  animateScore(scoreText) {
    let displayScore = 0;
    const increment = Math.ceil(this.finalScore / 60); // Complete in ~1 second at 60fps
    
    const timer = this.time.addEvent({
      delay: 16, // ~60fps
      repeat: -1,
      callback: () => {
        displayScore = Math.min(displayScore + increment, this.finalScore);
        scoreText.setText(`Final Score: ${displayScore}`);
        
        if (displayScore >= this.finalScore) {
          timer.remove();
        }
      },
    });
  }
  
  /**
   * Create a clickable button (same as MenuScene)
   */
  createButton(x, y, label, callback) {
    const button = this.add.image(x, y, 'button');
    button.setScale(1.3);
    
    const buttonText = this.add.text(x, y, label, {
      fontFamily: GAME_CONFIG.UI_FONT,
      fontSize: '24px',
      color: '#ffffff',
    });
    buttonText.setOrigin(0.5);
    
    button.setInteractive({ useHandCursor: true });
    
    button.on('pointerover', () => {
      button.setTint(0xcccccc);
      buttonText.setScale(1.1);
    });
    
    button.on('pointerout', () => {
      button.clearTint();
      buttonText.setScale(1);
    });
    
    button.on('pointerdown', () => button.setTint(0x888888));
    button.on('pointerup', () => {
      button.clearTint();
      callback();
    });
    
    return button;
  }
}

export default GameOverScene;
