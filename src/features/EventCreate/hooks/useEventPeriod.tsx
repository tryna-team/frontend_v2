import { useState } from 'react';

import type { EventFormValues } from '@/features/EventForm/EventFormType';
import { parseDateKey, toDateKey } from '@/utils/date';

import type { SelectedPeriod } from '../Period/Period';
import type { TimePickerValue } from '../Picker/TimePicker';
import { formatTime } from '../utils/date';

// # 상수 영역
const TIME_INTERVAL = 5;

// # 타입 영역
type PeriodValues = Pick<
  EventFormValues,
  'startDate' | 'startTime' | 'endDate' | 'endTime' | 'isAllDay'
>;

type UseEventPeriodProps = Omit<PeriodValues, 'isAllDay'> & {
  isAllDay?: boolean;
};

type PeriodTarget = Exclude<SelectedPeriod, null>;

type PeriodChangeType = 'date' | 'time';

// # 유틸 함수

// ## 5분 단위 올림
function roundUpToFiveMinutes(date: Date): Date {
  const next = new Date(date);

  const minutes = next.getMinutes();
  const roundedMinutes =
    Math.ceil(minutes / TIME_INTERVAL) * TIME_INTERVAL;

  next.setMinutes(roundedMinutes, 0, 0);

  return next;
}

// ## Picker에서 사용할 Date 객체 생성
function toPickerDate(
  date: string | null,
  time: string | null,
  fallback: Date,
): Date {
  const result = date
    ? parseDateKey(date)
    : new Date(fallback);

  if (time !== null) {
    const [hour, minute] = time.split(':').map(Number);

    result.setHours(hour, minute, 0, 0);
  }

  return result;
}

// ## 시작·종료 순서 검증
function isInvalidPeriod(values: PeriodValues): boolean {
  const {
    startDate,
    startTime,
    endDate,
    endTime,
  } = values;

  if (startDate === null || endDate === null) {
    return false;
  }

  if (startDate !== endDate) {
    return startDate > endDate;
  }

  if (startTime === null || endTime === null) {
    return false;
  }

  return startTime > endTime;
}

// # Main Hook
export default function useEventPeriod({
  startDate,
  startTime,
  endDate,
  endTime,
  isAllDay = false,
}: UseEventPeriodProps) {
  // # Period 상태
  const [period, setPeriod] = useState<PeriodValues>(() => ({
    startDate,
    startTime,
    endDate,
    endTime,
    isAllDay,
  }));

  // 실제 폼 값이 없는 경우 Picker에서만 사용하는 기준 날짜
  const [defaultPickerDate] = useState(() =>
    roundUpToFiveMinutes(new Date()),
  );

  const [selectedPeriod, setSelectedPeriod] =
    useState<SelectedPeriod>(null);

  // # TimePicker 터치 상태
  const [isTimePickerTouched, setIsTimePickerTouched] =
    useState(false);

  // # Picker용 날짜·시간
  const startDateTime = toPickerDate(
    period.startDate,
    period.startTime,
    defaultPickerDate,
  );

  const endDateTime = toPickerDate(
    period.endDate,
    period.endTime,
    startDateTime,
  );

  const selectedDateTime =
    selectedPeriod === 'end'
      ? endDateTime
      : startDateTime;

  // # 실제 폼 날짜·시간
  const periodValues: PeriodValues = {
    ...period,
    startTime: period.isAllDay ? null : period.startTime,
    endTime: period.isAllDay ? null : period.endTime,
  };

  // # Period 함수
  const handlePeriodPress = (target: PeriodTarget) => {
    setIsTimePickerTouched(false);

    setSelectedPeriod((previous) =>
      previous === target ? null : target,
    );
  };

  const handleAllDayChange = (value: boolean) => {
    setPeriod((previous) => ({
      ...previous,
      isAllDay: value,
    }));

    setIsTimePickerTouched(false);
  };

  // # 시작·종료 시간 순서 보장
  const updatePeriod = (
    target: PeriodTarget,
    next: Date,
    changeType: PeriodChangeType,
  ) => {
    setPeriod((previous) => {
      const nextDate = toDateKey(next);
      const nextTime = formatTime(next);

      const updated: PeriodValues =
        target === 'start'
          ? {
              ...previous,
              startDate: nextDate,
              startTime:
                changeType === 'time' || previous.startTime !== null
                  ? nextTime
                  : null,
            }
          : {
              ...previous,
              endDate: nextDate,
              endTime:
                changeType === 'time' || previous.endTime !== null
                  ? nextTime
                  : null,
            };

      if (!isInvalidPeriod(updated)) {
        return updated;
      }

      // 시작 시간이 종료 시간보다 늦어진 경우
      if (target === 'start') {
        return {
          ...updated,
          endDate: updated.startDate,
          endTime:
            updated.endTime !== null
              ? updated.startTime ?? updated.endTime
              : null,
        };
      }

      // 종료 시간이 시작 시간보다 빨라진 경우
      return {
        ...updated,
        startDate: updated.endDate,
        startTime:
          updated.startTime !== null
            ? updated.endTime ?? updated.startTime
            : null,
      };
    });
  };

  // # Picker 함수

  // ## 날짜 변경
  const handlePickerDateChange = (date: Date) => {
    if (!selectedPeriod) return;

    const next = new Date(selectedDateTime);

    next.setFullYear(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );

    updatePeriod(selectedPeriod, next, 'date');
  };

  // ## 시간 변경
  const handlePickerTimeChange = (time: TimePickerValue) => {
    if (!selectedPeriod) return;

    const next = new Date(selectedDateTime);

    next.setHours(time.hour, time.minute, 0, 0);

    updatePeriod(
      selectedPeriod,
      roundUpToFiveMinutes(next),
      'time',
    );
  };

  return {
    // 상태
    periodValues,
    startDateTime,
    endDateTime,
    selectedDateTime,
    selectedPeriod,
    isAllDay: period.isAllDay,
    isTimePickerTouched,

    // 상태 변경
    setSelectedPeriod,
    setIsTimePickerTouched,

    // 이벤트 함수
    handlePeriodPress,
    handleAllDayChange,
    handlePickerDateChange,
    handlePickerTimeChange,
  };
}