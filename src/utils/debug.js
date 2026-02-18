/**
 * Debug Utilities
 * 
 * Logging and debugging helpers.
 * Set DEBUG_ENABLED to false for production.
 */

/** Master toggle for debug output */
export const DEBUG_ENABLED = true;

/** Log levels */
export const LogLevel = {
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR',
  DEBUG: 'DEBUG',
};

/**
 * Log a message with context
 * 
 * @param {string} level - Log level (INFO, WARN, ERROR, DEBUG)
 * @param {string} context - Where the log is coming from (e.g., 'GameScene', 'Zombie')
 * @param {string} message - The message to log
 * @param {*} data - Optional data to include
 */
export function log(level, context, message, data = null) {
  if (!DEBUG_ENABLED && level !== LogLevel.ERROR) return;
  
  const timestamp = new Date().toISOString().split('T')[1].slice(0, -1);
  const prefix = `[${timestamp}] [${level}] [${context}]`;
  
  if (data !== null) {
    console.log(prefix, message, data);
  } else {
    console.log(prefix, message);
  }
}

/**
 * Shorthand loggers
 */
export const debug = {
  info: (context, message, data) => log(LogLevel.INFO, context, message, data),
  warn: (context, message, data) => log(LogLevel.WARN, context, message, data),
  error: (context, message, data) => log(LogLevel.ERROR, context, message, data),
  debug: (context, message, data) => log(LogLevel.DEBUG, context, message, data),
};

/**
 * Wrap a function with try-catch and logging
 * 
 * @param {string} context - Context for error logging
 * @param {Function} fn - Function to wrap
 * @returns {Function} Wrapped function
 */
export function safeCall(context, fn) {
  return function(...args) {
    try {
      return fn.apply(this, args);
    } catch (error) {
      debug.error(context, `Error in ${fn.name || 'anonymous'}:`, error);
      console.error(error.stack);
      throw error; // Re-throw so Phaser can handle it
    }
  };
}

export default debug;
