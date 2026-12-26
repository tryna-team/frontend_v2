import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Button,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type {
  ActionItemCreatedBy,
  ActionItemFeedback,
  ActionItemSaveItem,
  EventCreateRequest,
} from '@/apis/eventType';

import { useCreateEvent } from '@/hooks/useEventMutations';
import { useLabels } from '@/hooks/useLabelQueries';

import EventForm from '@/features/EventForm/EventForm';

import type {
  EventFormTodo,
  EventFormValues,
} from '@/features/EventForm/EventFormType';

import { colors } from '@/theme/colors';

// # 상수 영역
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

// # 타입 영역
type EventCreateProps = {
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  onCreated?: () => void;
};

// # 함수 영역

// ## 부모 일정 시작일과 Todo 실행일의 날짜 차이 계산
function getOffsetDays(
  startDate: string,
  targetDate: string,
): number {
  // YYYY-MM-DD 문자열은 UTC 기준으로 계산해
  // 시간대에 따른 날짜 차이 오차를 방지한다.
  const start = Date.parse(startDate);
  const target = Date.parse(targetDate);

  return (target - start) / MILLISECONDS_PER_DAY;
}

// ## Todo 생성 주체 확인
function getActionItemCreatedBy(
  todo: EventFormTodo,
): ActionItemCreatedBy {
  if (!todo.recommendation) {
    return 'USER';
  }

  if (todo.recommendation.isEdited) {
    return 'USER_EDITED';
  }

  return 'SYSTEM';
}

// ## 추천 피드백 로그 구성
function buildFeedbackLogs(
  values: EventFormValues,
): ActionItemFeedback[] {
  const feedbackLogs: ActionItemFeedback[] = [];

  for (const todo of values.todos) {
    const title = todo.value.trim();
    const recommendation = todo.recommendation;

    // 내용이 없는 Todo는 저장하지 않는다.
    if (!title) {
      // 추천 항목의 내용을 모두 지운 경우
      if (recommendation) {
        feedbackLogs.push({
          actionType: 'REJECTED',
          sourceTemplateId: recommendation.sourceCode,
          originalTitle: recommendation.originalTitle,
        });
      }

      continue;
    }

    // 사용자 직접 추가
    if (!recommendation) {
      feedbackLogs.push({
        actionType: 'USER_ADDED',
        sourceTemplateId: null,
        originalTitle: null,
        editedTitle: title,
      });

      continue;
    }

    // 추천 항목 수정
    if (recommendation.isEdited) {
      feedbackLogs.push({
        actionType: 'EDITED',
        sourceTemplateId: recommendation.sourceCode,
        originalTitle: recommendation.originalTitle,
        editedTitle: title,
      });

      continue;
    }

    // 추천 항목 선택
    feedbackLogs.push({
      actionType: 'SELECTED',
      sourceTemplateId: recommendation.sourceCode,
      originalTitle: recommendation.originalTitle,
    });
  }

  // 사용자가 삭제한 추천 항목
  for (const recommendation of values.rejectedRecommendations ?? []) {
    feedbackLogs.push({
      actionType: 'REJECTED',
      sourceTemplateId: recommendation.sourceCode,
      originalTitle: recommendation.originalTitle,
    });
  }

  return feedbackLogs;
}

// ## 폼 데이터 → 일정 생성 요청 데이터
function buildCreateRequest(
  values: EventFormValues,
): EventCreateRequest {
  const actionItems: ActionItemSaveItem[] = values.todos
    .filter((todo) => todo.value.trim().length > 0)
    .map((todo) => ({
      title: todo.value.trim(),

      itemType: todo.date
        ? 'TIMED_ACTION'
        : 'UNTIMED_PREP',

      createdBy: getActionItemCreatedBy(todo),

      sourceTemplateId:
        todo.recommendation?.sourceCode ?? null,

      occurrenceDate: values.startDate,
      displayDate: todo.date,
      displayTime: null,

      offsetDays:
        values.isRecurring &&
        values.startDate &&
        todo.date
          ? getOffsetDays(values.startDate, todo.date)
          : null,
    }));

  const feedbackLogs = buildFeedbackLogs(values);

  return {
    eventTitle: values.title.trim(),
    description: values.memo.trim() || null,

    startDate: values.startDate,
    startTime: values.isAllDay ? null : values.startTime,
    endDate: values.endDate,
    endTime: values.isAllDay ? null : values.endTime,
    isAllDay: values.isAllDay,

    location: values.location.trim() || null,

    isRecurring: values.isRecurring,
    recurrenceType: values.recurrenceType,
    recurrenceInterval: values.recurrenceInterval ?? 1,

    labelId: values.labelId,

    actionItems:
      actionItems.length > 0 || feedbackLogs.length > 0
        ? {
            items: actionItems,
            feedbackLogs,
          }
        : null,
  };
}

// ## 일정 기간 검증
function isValidPeriod(values: EventFormValues): boolean {
  const {
    startDate,
    startTime,
    endDate,
    endTime,
    isAllDay,
  } = values;

  if (!startDate || !endDate) {
    return false;
  }

  if (!isAllDay && (!startTime || !endTime)) {
    return false;
  }

  if (endDate < startDate) {
    return false;
  }

  if (
    startDate === endDate &&
    startTime &&
    endTime &&
    endTime < startTime
  ) {
    return false;
  }

  return true;
}

// # Main component
export default function EventCreate({
  startDate,
  startTime,
  endDate,
  endTime,
  onCreated,
}: EventCreateProps) {
  // # 일정 생성 초기값
  // labelId는 라벨 목록 조회 후 기본 라벨로 설정한다
  const [initialValues] = useState<
    Omit<EventFormValues, 'labelId'>
  >(() => ({
    title: '',

    startDate,
    startTime,
    endDate,
    endTime,
    isAllDay: false,

    isRecurring: false,
    recurrenceType: 'NONE',
    recurrenceInterval: null,

    notification: null,
    todos: [],

    rejectedRecommendations: [],

    location: '',
    url: '',
    memo: '',
  }));

  // # 중복 저장 방지
  const isSubmittingRef = useRef(false);
  const isCompletedRef = useRef(false);

  // # API Hook
  const createEventMutation = useCreateEvent();
  const labelQuery = useLabels();

  // # 일정 생성 이벤트
  const handleCreateEvent = async (
    values: EventFormValues,
  ) => {
    if (
      isCompletedRef.current ||
      isSubmittingRef.current ||
      createEventMutation.isPending
    ) {
      return;
    }

    if (!values.title.trim()) {
      Alert.alert(
        '일정 생성',
        '제목을 입력해 주세요.',
      );

      return;
    }

    if (!isValidPeriod(values)) {
      Alert.alert(
        '일정 생성',
        '시작 및 종료 날짜와 시간을 확인해 주세요.',
      );

      return;
    }

    isSubmittingRef.current = true;

    try {
      const request = buildCreateRequest(values);

      const response =
        await createEventMutation.mutateAsync(request);

      console.log(
        '[C104] 일정 생성 성공:',
        response.eventId,
      );

      // 생성 완료 후 시트가 닫힐 때까지 중복 저장 방지
      isCompletedRef.current = true;

      onCreated?.();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : '일정 생성에 실패했습니다.';

      Alert.alert('일정 생성 실패', message);
    } finally {
      isSubmittingRef.current = false;
    }
  };

  // # 라벨 조회 실패
  if (labelQuery.isError && !labelQuery.data) {
    return (
      <View style={styles.status}>
        <Text style={styles.message}>
          라벨 정보를 불러오지 못했습니다.
        </Text>

        <Button
          title="다시 시도"
          onPress={() => {
            void labelQuery.refetch();
          }}
          disabled={labelQuery.isFetching}
        />
      </View>
    );
  }

  // # 라벨 조회 중
  if (!labelQuery.data) {
    return (
      <View style={styles.status}>
        <ActivityIndicator size="small" />
      </View>
    );
  }

  // # 실제 라벨 목록 및 기본 라벨
  const labels = labelQuery.data.labels;

  const defaultLabelId =
    labels.find(
      (label) =>
        label.isDefault &&
        label.labelType !== 'SYSTEM',
    )?.labelId ?? null;

  // # Main UI
  return (
    <EventForm
      initialValues={{
        ...initialValues,
        labelId: defaultLabelId,
      }}
      labels={labels}
      isSubmitting={createEventMutation.isPending}
      enableRecommendation
      onSubmit={handleCreateEvent}
    />
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  status: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },

  message: {
    color: colors.text.default,
  },
});