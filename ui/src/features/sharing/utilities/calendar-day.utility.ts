/** The day of a moment where the user is, as date fields write it. */
export function toCalendarDay(moment: Date): string {
  const month = String(moment.getMonth() + 1).padStart(2, '0');
  const day = String(moment.getDate()).padStart(2, '0');

  return `${String(moment.getFullYear())}-${month}-${day}`;
}

/** The last moment of a day where the user is. */
export function getEndOfDay(calendarDay: string): Date {
  return new Date(`${calendarDay}T23:59:59`);
}
