import { useState } from 'react';

import type { LabelResponse } from '@/apis/labelType';
import type { SectionData } from '@/components/Option/OptionType';
import type { EventFormValues } from '@/features/EventForm/EventFormType';

import { toLabelGroups } from '@/features/Label/toLabelGroups';
import { EVENT_BLOCK_COLOR_BY_KEY } from '@/features/Calendar/utils/eventColors';

// # 타입 영역
export type ActiveModal =
  | 'label'
  | 'repeat'
  | 'notification'
  | null;

type RecurrenceValues = Pick<
  EventFormValues,
  'isRecurring' | 'recurrenceType' | 'recurrenceInterval'
>;

type OptionValues = Pick<
  EventFormValues,
  | 'labelId'
  | 'isRecurring'
  | 'recurrenceType'
  | 'recurrenceInterval'
  | 'notification'
>;

type UseEventOptionProps = {
  initialValues?: Partial<OptionValues>;
  labels?: LabelResponse[];
};

type RepeatOption = RecurrenceValues & {
  label: string;
};

// # 상수 영역
const REPEAT_OPTIONS: RepeatOption[] = [
  {
    label: '없음',
    isRecurring: false,
    recurrenceType: 'NONE',
    recurrenceInterval: null,
  },
  {
    label: '매일',
    isRecurring: true,
    recurrenceType: 'DAILY',
    recurrenceInterval: 1,
  },
  {
    label: '매주',
    isRecurring: true,
    recurrenceType: 'WEEKLY',
    recurrenceInterval: 1,
  },
  {
    label: '2주마다',
    isRecurring: true,
    recurrenceType: 'WEEKLY',
    recurrenceInterval: 2,
  },
  {
    label: '매월',
    isRecurring: true,
    recurrenceType: 'MONTHLY',
    recurrenceInterval: 1,
  },
  {
    label: '매년',
    isRecurring: true,
    recurrenceType: 'YEARLY',
    recurrenceInterval: 1,
  },
];

const NOTIFICATION_OPTIONS = [
  '없음',
  '이벤트 시간',
  '5분 전',
  '10분 전',
  '15분 전',
  '30분 전',
  '1시간 전',
  '2시간 전',
  '1일 전',
  '1주 전',
];

// TODO: 일정 생성 폼에 실제 라벨 목록 연결 후 제거
const LABEL_GROUPS = [
  {
    title: 'Gmail',
    items: [
      { id: 'gmail', name: 'Gmail Cal', color: '#E89A35' },
    ],
  },
  {
    title: 'iCloud',
    items: [
      { id: 'icloud', name: 'iCloud Cal', color: '#608BEA' },
      { id: 'tryna', name: 'tryna', color: '#70C98B' },
      { id: 'school', name: 'School', color: '#B58AF1' },
    ],
  },
];

// TODO: 임시 라벨 목록 제거 시 함께 제거
const LABEL_ICON_COLORS: Record<string, string> = {
  gmail: '#F8DEB7',
  icloud: '#DDE8FF',
  tryna: '#DDF4E4',
  school: '#EBDDFF',
};

// # 함수 영역

// ## 반복 데이터 → 화면 표시 문자열
function toRepeatLabel(values: RecurrenceValues): string {
  if (
    !values.isRecurring ||
    values.recurrenceType === 'NONE'
  ) {
    return '없음';
  }

  const interval = values.recurrenceInterval ?? 1;

  const option = REPEAT_OPTIONS.find(
    (item) =>
      item.recurrenceType === values.recurrenceType &&
      item.recurrenceInterval === interval,
  );

  if (option) {
    return option.label;
  }

  switch (values.recurrenceType) {
    case 'DAILY':
      return `${interval}일마다`;

    case 'WEEKLY':
      return `${interval}주마다`;

    case 'MONTHLY':
      return `${interval}개월마다`;

    case 'YEARLY':
      return `${interval}년마다`;

    default:
      return '사용자 지정 반복';
  }
}

// # Main Hook
export default function useEventOption({
  initialValues = {},
  labels,
}: UseEventOptionProps = {}) {
  // # Option 상태

  // TODO: 실제 라벨 목록 연결 후 임시 라벨 상태 제거
  const [temporaryLabel, setTemporaryLabel] =
    useState('gmail');

  const [selectedLabelId, setSelectedLabelId] =
    useState<number | null | undefined>(
      initialValues.labelId,
    );

  const [recurrence, setRecurrence] =
    useState<RecurrenceValues>(() => ({
      isRecurring: initialValues.isRecurring ?? false,
      recurrenceType: initialValues.recurrenceType ?? 'NONE',
      recurrenceInterval:
        initialValues.recurrenceInterval ?? null,
    }));

  const [notificationValue, setNotificationValue] =
    useState<string | null>(
      initialValues.notification ?? null,
    );

  // # Modal 상태
  const [activeModal, setActiveModal] =
    useState<ActiveModal>(null);

  // # 선택된 Option 데이터
  const labelId =
    selectedLabelId === undefined
      ? labels?.find((label) => label.isDefault)?.labelId ?? null
      : selectedLabelId;

  const selectedLabel =
    labels === undefined
      ? temporaryLabel
      : labelId !== null
        ? String(labelId)
        : null;

  const currentLabel = labels?.find(
    (label) => label.labelId === labelId,
  );

  const repeat = toRepeatLabel(recurrence);
  const notification = notificationValue ?? '없음';

  const iconBackgroundColor =
    labels === undefined
      ? LABEL_ICON_COLORS[temporaryLabel]
      : currentLabel
        ? EVENT_BLOCK_COLOR_BY_KEY[currentLabel.color].background
        : undefined;

  // # Modal 함수
  const handleOpenModal = (
    modal: Exclude<ActiveModal, null>,
  ) => {
    setActiveModal(modal);
  };

  const handleCloseModal = () => {
    setActiveModal(null);
  };

  // # Option 선택 함수
  const handleSelectLabel = (id: number) => {
    setSelectedLabelId(id);
    setActiveModal(null);
  };

  // TODO: 실제 라벨 목록 연결 후 제거
  const handleSelectTemporaryLabel = (id: string) => {
    setTemporaryLabel(id);
    setActiveModal(null);
  };

  const handleSelectRepeat = (option: RepeatOption) => {
    setRecurrence({
      isRecurring: option.isRecurring,
      recurrenceType: option.recurrenceType,
      recurrenceInterval: option.recurrenceInterval,
    });

    setActiveModal(null);
  };

  const handleSelectNotification = (value: string) => {
    setNotificationValue(value);
    setActiveModal(null);
  };

  // # Option 데이터
  const labelSections: SectionData[] =
    labels === undefined
      ? LABEL_GROUPS.map((group) => ({
          title: group.title,
          items: group.items.map((item) => ({
            id: item.id,
            content: item.name,
            selection: temporaryLabel === item.id,
            icon: true,
            iconColor: item.color,
            onPress: () =>
              handleSelectTemporaryLabel(item.id),
          })),
        }))
      : toLabelGroups(labels).map((group) => ({
          title: group.title,
          items: group.labels.map((item) => ({
            id: item.id,
            content: item.name,
            selection: selectedLabel === item.id,
            icon: true,
            iconColor: item.color,
            onPress: () =>
              handleSelectLabel(Number(item.id)),
          })),
        }));

  const repeatSections: SectionData[] = [
    {
      items: REPEAT_OPTIONS.map((option) => ({
        id: option.label,
        content: option.label,
        selection: repeat === option.label,
        onPress: () => handleSelectRepeat(option),
      })),
    },
  ];

  const notificationSections: SectionData[] = [
    {
      items: [
        {
          id: 'none',
          content: '없음',
          selection: notification === '없음',
          onPress: () =>
            handleSelectNotification('없음'),
        },
      ],
    },
    {
      items: NOTIFICATION_OPTIONS.slice(1).map((value) => ({
        id: value,
        content: value,
        selection: notification === value,
        onPress: () =>
          handleSelectNotification(value),
      })),
    },
  ];

  // # 현재 선택된 Option 데이터
  const currentSections =
    activeModal === 'label'
      ? labelSections
      : activeModal === 'repeat'
        ? repeatSections
        : notificationSections;

  // # 실제 폼 데이터
  const optionValues: OptionValues = {
    labelId,
    ...recurrence,
    notification: notificationValue,
  };

  return {
    // 상태
    selectedLabel,
    repeat,
    notification,
    activeModal,
    optionValues,

    // 표시 데이터
    iconBackgroundColor,
    currentSections,

    // 상태 변경
    setActiveModal,

    // 이벤트 함수
    handleOpenModal,
    handleCloseModal,
  };
}