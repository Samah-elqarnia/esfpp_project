export function getWeekMondays(academicYearStart, weekCount = 17) {
  const startDate = new Date(academicYearStart);
  if (Number.isNaN(startDate.getTime())) {
    throw new Error('Invalid academic year start date');
  }

  const year = startDate.getFullYear();
  const septemberFirst = new Date(year, 8, 1);
  const firstMondayOffset = (8 - septemberFirst.getDay()) % 7;
  const firstMonday = new Date(septemberFirst);
  firstMonday.setDate(septemberFirst.getDate() + firstMondayOffset);
  const secondWeekMonday = new Date(firstMonday);
  secondWeekMonday.setDate(firstMonday.getDate() + 7);

  const weekMondays = [];
  for (let index = 0; index < weekCount; index += 1) {
    const monday = new Date(secondWeekMonday);
    monday.setDate(secondWeekMonday.getDate() + index * 7);
    weekMondays.push(`${monday.getDate().toString().padStart(2, '0')}/${(monday.getMonth() + 1).toString().padStart(2, '0')}`);
  }

  return weekMondays;
}
