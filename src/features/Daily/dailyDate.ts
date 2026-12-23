import { parseDateKey, toDateKey } from '@/utils/date';

// # 함수 영역
// ## 선택 날짜가 속한 주(일~토) 7일의 'YYYY-MM-DD'
export function getWeekDateKeys(dateKey: string): string[] {
  const date = parseDateKey(dateKey);

  return Array.from({ length: 7 }, (_, dayOfWeek) =>
    toDateKey(
      new Date(date.getFullYear(), date.getMonth(), date.getDate() - date.getDay() + dayOfWeek),
    ),
  );
}

// ## 'YYYY-MM-DD' → '9월 1일'
export function formatMonthDay(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}
