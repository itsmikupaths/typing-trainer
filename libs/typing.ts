export function calculateWPM(
  characters: number,
  startTime: number,
  endTime: number
) {
  const minutes = (endTime - startTime) / 60000;
  return Math.round(characters / 5 / minutes);
}
