import confetti from 'canvas-confetti';

/**
 * Multi-stage celebration confetti triggered upon synthesizing the 2048 tile.
 * Includes dual corner cannons, golden fountain, and floating glitter.
 * Respects user's reduced motion preference.
 */
export function triggerVictoryConfetti(reducedMotion: boolean = false) {
  if (reducedMotion) {
    try {
      confetti({
        particleCount: 15,
        spread: 40,
        origin: { y: 0.6 },
        disableForReducedMotion: true,
      });
    } catch {
      // safe fallback
    }
    return;
  }

  try {
    // Stage 1: Left & right angled corner cannons
    confetti({
      particleCount: 55,
      angle: 60,
      spread: 60,
      origin: { x: 0.05, y: 0.75 },
      colors: ['#DFAF00', '#6C4AB6', '#F59E0B', '#10B981', '#EC4899'],
      zIndex: 9999,
    });

    confetti({
      particleCount: 55,
      angle: 120,
      spread: 60,
      origin: { x: 0.95, y: 0.75 },
      colors: ['#DFAF00', '#6C4AB6', '#F59E0B', '#10B981', '#EC4899'],
      zIndex: 9999,
    });

    // Stage 2: Central golden celebratory burst
    setTimeout(() => {
      try {
        confetti({
          particleCount: 80,
          spread: 100,
          origin: { x: 0.5, y: 0.5 },
          colors: ['#DFAF00', '#FCD34D', '#F59E0B', '#6C4AB6', '#FFFFFF'],
          zIndex: 9999,
          scalar: 1.2,
        });
      } catch {}
    }, 220);

    // Stage 3: Fluttering star & ribbon shower
    setTimeout(() => {
      try {
        confetti({
          particleCount: 60,
          angle: 90,
          spread: 120,
          origin: { x: 0.5, y: 0.25 },
          colors: ['#DFAF00', '#6C4AB6', '#8B5CF6', '#38BDF8', '#F59E0B'],
          zIndex: 9999,
          gravity: 0.75,
          ticks: 250,
        });
      } catch {}
    }, 500);
  } catch {
    // Safe fallback if canvas-confetti is unsupported
  }
}
