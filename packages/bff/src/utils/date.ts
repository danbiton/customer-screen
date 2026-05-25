export function getNextBusinessDay(): string {
  const date =
    new Date();


  date.setDate(date.getDate() + 1,);


  while (date.getDay() === 5 || date.getDay() === 6) {

    date.setDate(
      date.getDate() + 1,)
  }


  date.setHours(8, 0, 0, 0,);

  return date.toISOString();
}

export function getDaysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(0, 0, 0, 0);
  return date.toISOString();
}