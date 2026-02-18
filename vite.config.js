/**
 * Vite Configuration
 * 
 * Vite is our development server and build tool.
 * It provides hot module reloading during development
 * and optimized builds for production.
 */

import { defineConfig } from 'vite';

export default defineConfig({
  // Base path for GitHub Pages (change 'ZombieBlaster' to your repo name)
  base: '/ZombieBlaster/',
  
  // Development server options
  server: {
    port: 3000,
    open: true  // Automatically open browser on start
  },
  
  // Build options
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // Ensure assets are copied correctly
    copyPublicDir: true
  }
});
