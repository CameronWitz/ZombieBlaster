/**
 * Wave Manager
 * 
 * PURPOSE:
 * Controls the spawning of zombies across waves.
 * Handles wave progression, spawn timing, and difficulty scaling.
 * 
 * HOW IT WORKS:
 * 1. When a wave starts, it calculates how many zombies to spawn
 * 2. Zombies spawn one at a time with intervals
 * 3. When all zombies are spawned AND killed/reached player, wave ends
 * 4. After a break, the next wave starts
 */

import { WAVE_CONFIG, getWaveParams } from '../config/waves.config.js';
import { getZombieTypesForWave, selectWeightedZombieType } from '../config/zombies.config.js';
import { GAME_CONFIG } from '../config/game.config.js';
import { debug } from '../utils/debug.js';

export class WaveManager {
  /**
   * Create a new wave manager
   * 
   * @param {Phaser.Scene} scene - The game scene
   */
  constructor(scene) {
    /** Reference to the game scene */
    this.scene = scene;
    
    /** Current wave number */
    this.currentWave = 0;
    
    /** Current wave parameters */
    this.waveParams = null;
    
    /** Zombies remaining to spawn in this wave */
    this.zombiesToSpawn = 0;
    
    /** Zombies currently alive (spawned but not dead/reached player) */
    this.activeZombies = 0;
    
    /** Whether a wave is currently in progress */
    this.waveInProgress = false;
    
    /** Time since last spawn */
    this.timeSinceLastSpawn = 0;
    
    /** Currently available lanes (to avoid spawning on top of each other) */
    this.availableLanes = [];
    this.resetLanes();
  }
  
  /**
   * Reset the available spawn lanes
   */
  resetLanes() {
    // All lanes available, shuffled for variety
    this.availableLanes = [...Array(GAME_CONFIG.SPAWN_LANES.length).keys()];
    this.shuffleLanes();
  }
  
  /**
   * Shuffle the available lanes array
   */
  shuffleLanes() {
    // Fisher-Yates shuffle
    for (let i = this.availableLanes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.availableLanes[i], this.availableLanes[j]] = 
        [this.availableLanes[j], this.availableLanes[i]];
    }
  }
  
  /**
   * Get a random lane index for spawning
   * 
   * @returns {number} Lane index
   */
  getRandomLane() {
    // If no lanes available, reset
    if (this.availableLanes.length === 0) {
      this.resetLanes();
    }
    
    // Pop a lane from the available list
    return this.availableLanes.pop();
  }
  
  /**
   * Start the next wave
   */
  startNextWave() {
    try {
      this.currentWave++;
      this.scene.currentWave = this.currentWave;
      
      // Calculate wave parameters
      this.waveParams = getWaveParams(this.currentWave);
      
      // Set up spawning
      this.zombiesToSpawn = this.waveParams.zombieCount;
      this.activeZombies = 0;
      this.waveInProgress = true;
      this.timeSinceLastSpawn = 0;
      
      // Update UI
      this.scene.updateUI();
      
      debug.info('WaveManager', `Wave ${this.currentWave} starting`, this.waveParams);
      
      // Show wave announcement
      this.showWaveAnnouncement();
    } catch (error) {
      debug.error('WaveManager', 'Error starting wave:', error);
      console.error(error.stack);
    }
  }
  
  /**
   * Show wave start announcement
   */
  showWaveAnnouncement() {
    const text = this.scene.add.text(
      GAME_CONFIG.WIDTH / 2,
      GAME_CONFIG.HEIGHT / 2,
      `WAVE ${this.currentWave}`,
      {
        fontFamily: GAME_CONFIG.UI_FONT,
        fontSize: '64px',
        color: '#ffff00',
        stroke: '#000000',
        strokeThickness: 8,
      }
    );
    text.setOrigin(0.5);
    text.setDepth(200);
    text.setAlpha(0);
    
    // Animate: fade in, pause, fade out
    // Using tweens.chain (Phaser 3.60+) instead of deprecated timeline
    this.scene.tweens.chain({
      targets: text,
      tweens: [
        { alpha: 1, scale: 1.2, duration: 300 },
        { alpha: 1, scale: 1.0, duration: 500 },
        { alpha: 0, y: text.y - 30, duration: 400 },
      ],
      onComplete: () => text.destroy(),
    });
  }
  
  /**
   * Update - called every frame
   * Handles spawn timing
   * 
   * @param {number} time - Total elapsed time
   * @param {number} delta - Time since last frame (ms)
   */
  update(time, delta) {
    if (!this.waveInProgress) return;
    
    // No more zombies to spawn?
    if (this.zombiesToSpawn <= 0) return;
    
    // Update spawn timer
    this.timeSinceLastSpawn += delta;
    
    // Time to spawn?
    if (this.timeSinceLastSpawn >= this.waveParams.spawnInterval) {
      this.spawnZombie();
      this.timeSinceLastSpawn = 0;
    }
  }
  
  /**
   * Spawn a zombie (or multiple for later waves)
   */
  spawnZombie() {
    try {
      // Determine how many to spawn at once
      let spawnCount = 1;
      
      if (this.waveParams.canTripleSpawn && Math.random() < WAVE_CONFIG.TRIPLE_SPAWN_CHANCE) {
        spawnCount = 3;
      } else if (this.waveParams.canDoubleSpawn && Math.random() < WAVE_CONFIG.DOUBLE_SPAWN_CHANCE) {
        spawnCount = 2;
      }
      
      // Don't spawn more than remaining
      spawnCount = Math.min(spawnCount, this.zombiesToSpawn);
      
      // Get available zombie types for this wave
      const availableTypes = getZombieTypesForWave(this.currentWave);
      
      if (availableTypes.length === 0) {
        debug.error('WaveManager', 'No zombie types available for wave ' + this.currentWave);
        return;
      }
      
      // Spawn each zombie
      for (let i = 0; i < spawnCount; i++) {
        // Select zombie type based on spawn weights
        const zombieType = selectWeightedZombieType(availableTypes);
        
        // Get a lane
        const laneIndex = this.getRandomLane();
        
        // Spawn via the scene
        const zombie = this.scene.spawnZombie(
          zombieType,
          laneIndex,
          this.waveParams.speedMultiplier
        );
        
        if (zombie) {
          this.zombiesToSpawn--;
          this.activeZombies++;
        }
      }
    } catch (error) {
      debug.error('WaveManager', 'Error spawning zombie:', error);
      console.error(error.stack);
    }
  }
  
  /**
   * Called when a zombie is killed or reaches the player
   */
  onZombieKilled() {
    this.activeZombies--;
    
    // Check if wave is complete
    if (this.zombiesToSpawn <= 0 && this.activeZombies <= 0) {
      this.waveInProgress = false;
      this.scene.onWaveComplete();
    }
  }
  
  /**
   * Check if the current wave is complete
   * 
   * @returns {boolean}
   */
  isWaveComplete() {
    return !this.waveInProgress && this.zombiesToSpawn <= 0 && this.activeZombies <= 0;
  }
}

export default WaveManager;
