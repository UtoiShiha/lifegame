import { useState, useEffect } from 'react';
import { loadFromStorage, saveToStorage } from '@/utils/helpers';

const TOUR_KEY = 'lifegame-tour-done';

const STEPS = [
  {
    title: 'Welcome to Game of Life',
    body: 'A cellular automaton where cells live, die, and evolve based on simple rules. Tap anywhere on the grid to toggle cells.',
  },
  {
    title: 'Controls',
    body: 'Use the play button to start the simulation. Step through one generation at a time, randomize, or clear the grid.',
  },
  {
    title: 'Patterns & Settings',
    body: 'Expand the bottom panel to access patterns, speed control, grid size, custom rules, and more.',
  },
  {
    title: 'Keyboard Shortcuts',
    body: 'Press Space to play/pause, N to step, C to clear, R to randomize. Press ? anytime to see all shortcuts.',
  },
];

interface OnboardingTourProps {
  onComplete: () => void;
}

export function OnboardingTour({ onComplete }: OnboardingTourProps) {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const done = loadFromStorage<boolean>(TOUR_KEY, false);
    if (!done) {
      setVisible(true);
    } else {
      onComplete();
    }
  }, [onComplete]);

  if (!visible) return null;

  const isLast = step === STEPS.length - 1;
  const current = STEPS[step]!;

  const handleNext = () => {
    if (isLast) {
      saveToStorage(TOUR_KEY, true);
      setVisible(false);
      onComplete();
    } else {
      setStep(step + 1);
    }
  };

  const handleSkip = () => {
    saveToStorage(TOUR_KEY, true);
    setVisible(false);
    onComplete();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
      {/* Spotlight backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleSkip} />

      {/* Card */}
      <div className="relative w-full max-w-xs rounded-2xl p-6
                      backdrop-blur-2xl bg-[var(--surface)] border border-[var(--surface-border)]
                      shadow-2xl">
        {/* Step indicator */}
        <div className="flex gap-1.5 mb-4">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-all duration-300
                         ${i <= step ? 'bg-[var(--accent)]' : 'bg-[var(--surface-border)]'}`}
            />
          ))}
        </div>

        <h3 className="text-[var(--text)] text-base font-semibold mb-2">
          {current.title}
        </h3>
        <p className="text-[var(--text-secondary)] text-sm leading-relaxed mb-5">
          {current.body}
        </p>

        <div className="flex items-center justify-between">
          <button
            onClick={handleSkip}
            className="text-[var(--text-secondary)] text-xs hover:text-[var(--text)]
                       transition-colors"
          >
            Skip
          </button>
          <button
            onClick={handleNext}
            className="px-5 py-2 rounded-xl text-sm font-medium
                       bg-[var(--accent)] text-white
                       active:scale-[0.97] transition-all duration-150"
          >
            {isLast ? 'Get Started' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Reset the tour flag so it shows again.
 */
export function resetTour(): void {
  saveToStorage(TOUR_KEY, false);
}
