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
export function getStartDate60DaysAgo(): string {
    const date = new Date();
    date.setDate(date.getDate() - 60);
    date.setHours(0, 0, 0, 0);
    return date.toISOString();
}