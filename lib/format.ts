const POST_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

const POST_MONTH_SHORT_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});

const POST_DAY_TWO_DIGIT_FORMATTER = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  timeZone: "UTC",
});

const NUMBER_FORMATTER = new Intl.NumberFormat("en-US");

export function formatPostDate(date: Date | string): string {
  return POST_DATE_FORMATTER.format(new Date(date));
}

export function formatPostMonthShort(date: Date | string): string {
  return POST_MONTH_SHORT_FORMATTER.format(new Date(date));
}

export function formatPostDayTwoDigit(date: Date | string): string {
  return POST_DAY_TWO_DIGIT_FORMATTER.format(new Date(date));
}

export function formatNumber(value: number): string {
  return NUMBER_FORMATTER.format(value);
}
