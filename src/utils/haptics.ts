const canVibrate = typeof navigator !== 'undefined' && 'vibrate' in navigator;

export function vibrateCell(): void {
  if (canVibrate) navigator.vibrate(10);
}

export function vibratePattern(): void {
  if (canVibrate) navigator.vibrate(20);
}

export function vibrateToggle(): void {
  if (canVibrate) navigator.vibrate(15);
}
