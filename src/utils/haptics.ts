/**
 * Tactile Haptic Feedback Utility
 * Uses navigator.vibrate with safe feature-detection and error guards.
 */

export function isHapticsSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    'vibrate' in navigator &&
    typeof navigator.vibrate === 'function'
  );
}

export function vibrate(pattern: number | number[]): boolean {
  try {
    if (isHapticsSupported()) {
      return navigator.vibrate(pattern);
    }
  } catch {
    // navigator.vibrate may be disallowed or restricted in certain sandbox iframes
  }
  return false;
}

export const haptics = {
  /**
   * Tactile feedback for tile merges.
   * Scales intensity subtly with merge value (higher tiles produce multi-pulses).
   */
  merge: (mergedVal: number = 4) => {
    if (mergedVal >= 1024) {
      // Grand synthesis: triple crisp vibration
      vibrate([24, 30, 24, 30, 34]);
    } else if (mergedVal >= 256) {
      // High-tier synthesis: double pulse
      vibrate([20, 35, 24]);
    } else {
      // Standard clean merge: crisp 18ms pulse
      vibrate(18);
    }
  },

  /**
   * Distinct tactile feedback for game over state.
   * Stuttered descending vibration sequence.
   */
  gameOver: () => {
    vibrate([45, 60, 50, 70, 95]);
  },

  /**
   * Celebratory vibration pattern when synthesizing the 2048 crown tile.
   */
  win: () => {
    vibrate([35, 45, 35, 45, 60]);
  },

  /**
   * Light tactile tap for interaction.
   */
  lightTap: () => {
    vibrate(12);
  },
};
