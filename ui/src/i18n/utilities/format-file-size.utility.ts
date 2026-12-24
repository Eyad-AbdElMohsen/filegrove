const UNITS = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const;

const UNIT_FACTOR = 1024;

export function formatFileSize(sizeBytes: number, locale: string): string {
  const unitIndex = findUnitIndex(sizeBytes);
  // The short Arabic units mix whole words with single letters.
  const isLong = unitIndex === 0 || locale.startsWith('ar');

  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: UNITS[unitIndex],
    unitDisplay: isLong ? 'long' : 'short',
    maximumFractionDigits: 1,
  }).format(sizeBytes / UNIT_FACTOR ** unitIndex);
}

function findUnitIndex(sizeBytes: number): number {
  const index = UNITS.findIndex(
    // The first unit whose rounded number stays below 1,024.
    (_, power) =>
      Math.round((sizeBytes / UNIT_FACTOR ** power) * 10) / 10 < UNIT_FACTOR,
  );

  return index === -1 ? UNITS.length - 1 : index;
}
