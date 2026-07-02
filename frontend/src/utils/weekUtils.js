/**
 * Returns an array of formatted date labels (DD/MM) for each week (Monday)
 * starting from the academic year start date.
 * @param {string} academicYearStart - ISO date string (e.g. '2025-09-01')
 * @param {number} weekCount - Number of weeks to generate labels for
 */
export function getWeekMondays(academicYearStart, weekCount = 48) {
  const startDate = new Date(academicYearStart);
  if (Number.isNaN(startDate.getTime())) {
    throw new Error('Invalid academic year start date');
  }

  // The academic year starts on the first Monday on or after academicYearStart
  // The planifications in the API use weekly Monday dates starting from academicYearStart
  // We just use academicYearStart as week 1 (it is already a Monday in the data)
  const weekMondays = [];
  for (let index = 0; index < weekCount; index += 1) {
    const monday = new Date(startDate);
    monday.setDate(startDate.getDate() + index * 7);
    weekMondays.push(
      `${monday.getDate().toString().padStart(2, '0')}/${(monday.getMonth() + 1).toString().padStart(2, '0')}`
    );
  }

  return weekMondays;
}

/**
 * Returns the 0-based week index (0 = first week) for a given date relative to academicYearStart.
 * Returns null if the date is before the start.
 * @param {string} dateString - ISO date string
 * @param {string} academicYearStart - ISO date string
 */
export function getWeekIndexFromDate(dateString, academicYearStart) {
  if (!dateString || !academicYearStart) return null;
  const date = new Date(dateString);
  const start = new Date(academicYearStart);
  const diffDays = Math.floor((date.getTime() - start.getTime()) / 86400000);
  const weekIndex = Math.floor(diffDays / 7) + 1; // 1-based
  return weekIndex >= 1 ? weekIndex : null;
}
