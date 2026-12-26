import {
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from 'react';
import {
  ActivityIndicator,
  Alert,
  Button,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { EventActionItem } from '@/apis/actionItemType';
import type {
  EventDetailResponse,
  EventScope,
  EventUpdateRequest,
} from '@/apis/eventType';
import type { LabelResponse } from '@/apis/labelType';

import EventForm from '@/features/EventForm/EventForm';
import type {
  EventFormHandle,
  EventFormValues,
} from '@/features/EventForm/EventFormType';

import {
  getEventOccurrenceDate,
  toEventFormValues,
} from '@/features/EventForm/utils/toEventFormValues';

import {
  hasEventFormChanges,
  hasRecurrenceChanged,
  toEventUpdateRequest,
} from '@/features/EventForm/utils/toEventUpdateRequest';

import { useEventDetail } from '@/hooks/useEventQueries';
import { useEventActionItems } from '@/hooks/useActionItemQueries';
import { useLabels } from '@/hooks/useLabelQueries';
import { useUpdateEvent } from '@/hooks/useEventMutations';

import { colors } from '@/theme/colors';

// # 상수 영역
const NO_ACTION_ITEM_SOURCE = 'HOLIDAY';

// # 타입 영역
// 시트에서 쓰는 동작. ref로 받는다
export type EventDetailHandle = {
  // 처음 연 값에서 바뀐 내용이 있는지 (서버에 저장하지 않는 URL·알림 포함)
  // 저장을 마쳤거나 아직 폼을 띄우지 않았으면 (조회 중·조회 실패) false
  hasUnsavedChanges: () => boolean;
};

type EventDetailProps = {
  eventId: number | null;
  occurrenceDate: string | null;
  onSaved: () => void;
  ref?: Ref<EventDetailHandle>;
};

type EventDetailContentProps = {
  event: EventDetailResponse;
  occurrenceDate: string | null;
  initialValues: EventFormValues;
  originalItems: EventActionItem[];
  labels: LabelResponse[];
  onSaved: () => void;
  ref?: Ref<EventDetailHandle>;
};

// # 함수 영역

// ## URL·알림 변경 여부 (서버에 아직 저장하지 않는 값)
function hasUrlOrNotificationChanges(
  initialValues: EventFormValues,
  values: EventFormValues,
): boolean {
  return (
    values.url.trim() !== initialValues.url.trim() ||
    (values.notification ?? '없음') !==
      (initialValues.notification ?? '없음')
  );
}

// # 상세 폼
function EventDetailContent({
  event,
  occurrenceDate,
  initialValues,
  originalItems,
  labels,
  onSaved,
  ref,
}: EventDetailContentProps) {
  // 폼을 처음 연 시점의 데이터 및 Todo 메타데이터 유지
  const [snapshot] = useState(() => ({
    event,
    occurrenceDate,
    initialValues,
    originalItems,
  }));

  // 중복 요청 및 저장 성공 후 재요청 방지
  const isSubmittingRef = useRef(false);
  const isCompletedRef = useRef(false);

  const formRef = useRef<EventFormHandle>(null);

  // # 닫기 전 변경 확인
  useImperativeHandle(ref, () => ({
    hasUnsavedChanges: () => {
      const values = formRef.current?.getValues();

      if (isCompletedRef.current || !values) {
        return false;
      }

      try {
        return (
          hasEventFormChanges(
            snapshot.initialValues,
            values,
          ) ||
          hasUrlOrNotificationChanges(
            snapshot.initialValues,
            values,
          )
        );
      } catch {
        // 기존 할 일의 제목을 지운 경우처럼 비교 중 오류가 나면 바뀐 것으로 본다
        return true;
      }
    },
  }));

  // # API Hook
  const updateEventMutation = useUpdateEvent();

  // # 일정 수정 요청
  const saveEvent = async (
    request: EventUpdateRequest,
  ) => {
    try {
      const response =
        await updateEventMutation.mutateAsync({
          eventId: snapshot.event.eventId,
          request,
        });

      isCompletedRef.current = true;

      console.log(
        '[C107] 일정 수정 성공:',
        response.eventId,
      );

      if (response.requiresActionItemReview) {
        Alert.alert(
          '일정 수정 완료',
          '일부 할 일의 날짜를 확인해 주세요.',
          [
            {
              text: '확인',
              onPress: onSaved,
            },
          ],
          { cancelable: false },
        );

        return;
      }

      onSaved();
    } catch (error) {
      Alert.alert(
        '일정 수정 실패',
        error instanceof Error
          ? error.message
          : '일정 수정에 실패했습니다.',
      );
    } finally {
      isSubmittingRef.current = false;
    }
  };

  // # 제출 취소
  const cancelSubmit = () => {
    isSubmittingRef.current = false;
  };

  // # 수정 범위에 따른 요청 생성
  const submitWithScope = (
    values: EventFormValues,
    updateScope: EventScope,
  ) => {
    try {
      const request = toEventUpdateRequest({
        event: snapshot.event,
        initialValues: snapshot.initialValues,
        originalItems: snapshot.originalItems,
        occurrenceDate: snapshot.occurrenceDate,
        values,
        updateScope,
      });

      // 이후 회차 분리 시 별도 회차의 Todo가 영향을 받을 수 있음
      if (
        snapshot.event.isRecurring &&
        updateScope === 'THIS_AND_FUTURE' &&
        snapshot.occurrenceDate !== snapshot.event.startDate &&
        request.actionItems
      ) {
        Alert.alert(
          '이후 일정 수정',
          '이후 회차에 개별적으로 추가한 할 일이 현재 할 일 목록으로 대체될 수 있습니다. 계속하시겠습니까?',
          [
            {
              text: '취소',
              style: 'cancel',
              onPress: cancelSubmit,
            },
            {
              text: '수정',
              onPress: () => {
                void saveEvent(request);
              },
            },
          ],
          { cancelable: false },
        );

        return;
      }

      void saveEvent(request);
    } catch (error) {
      cancelSubmit();

      Alert.alert(
        '일정 수정',
        error instanceof Error
          ? error.message
          : '입력한 정보를 확인해 주세요.',
      );
    }
  };

  // # 수정 범위 선택
  const selectUpdateScope = (
    values: EventFormValues,
  ) => {
    if (!snapshot.event.isRecurring) {
      submitWithScope(values, 'SINGLE');
      return;
    }

    const recurrenceChanged = hasRecurrenceChanged(
      snapshot.initialValues,
      values,
    );

    if (recurrenceChanged) {
      Alert.alert(
        '반복 일정 수정',
        '반복 설정 변경은 선택한 일정과 이후 일정에 적용됩니다.',
        [
          {
            text: '취소',
            style: 'cancel',
            onPress: cancelSubmit,
          },
          {
            text: '수정',
            onPress: () =>
              submitWithScope(values, 'THIS_AND_FUTURE'),
          },
        ],
        { cancelable: false },
      );

      return;
    }

    Alert.alert(
      '반복 일정 수정',
      '수정할 일정의 범위를 선택해 주세요.',
      [
        {
          text: '취소',
          style: 'cancel',
          onPress: cancelSubmit,
        },
        {
          text: '이 일정만',
          onPress: () =>
            submitWithScope(values, 'SINGLE'),
        },
        {
          text: '이 일정 및 이후',
          onPress: () =>
            submitWithScope(values, 'THIS_AND_FUTURE'),
        },
      ],
      { cancelable: false },
    );
  };

  // # CTA 저장 이벤트
  const handleSubmit = (values: EventFormValues) => {
    if (
      isSubmittingRef.current ||
      isCompletedRef.current ||
      updateEventMutation.isPending
    ) {
      return;
    }

    // C107은 내부 일정만 수정할 수 있다
    if (
      snapshot.event.sourceType === 'EXTERNAL_CALENDAR' ||
      snapshot.event.sourceType === NO_ACTION_ITEM_SOURCE
    ) {
      Alert.alert(
        '일정 수정',
        '이 일정은 서버에서 수정할 수 없습니다.',
      );

      return;
    }

    try {
      const hasChanges = hasEventFormChanges(
        snapshot.initialValues,
        values,
      );

      const hasUnsupportedChanges =
        hasUrlOrNotificationChanges(
          snapshot.initialValues,
          values,
        );

      // 변경 사항이 없으면 API를 호출하지 않는다
      if (!hasChanges) {
        if (hasUnsupportedChanges) {
          Alert.alert(
            '일정 수정',
            'URL과 알림 정보는 아직 서버에서 저장할 수 없습니다.',
          );
          return;
        }

        isCompletedRef.current = true;
        onSaved();
        return;
      }

      isSubmittingRef.current = true;

      if (hasUnsupportedChanges) {
        Alert.alert(
          '일정 수정',
          'URL과 알림을 제외한 변경 사항만 저장하시겠습니까?',
          [
            {
              text: '취소',
              style: 'cancel',
              onPress: cancelSubmit,
            },
            {
              text: '저장',
              onPress: () => selectUpdateScope(values),
            },
          ],
          { cancelable: false },
        );

        return;
      }

      selectUpdateScope(values);
    } catch (error) {
      cancelSubmit();

      Alert.alert(
        '일정 수정',
        error instanceof Error
          ? error.message
          : '입력한 정보를 확인해 주세요.',
      );
    }
  };

  return (
    <EventForm
      ref={formRef}
      initialValues={snapshot.initialValues}
      labels={labels}
      isSubmitting={updateEventMutation.isPending}
      onSubmit={handleSubmit}
    />
  );
}

// # Main component
export default function EventDetail({
  eventId,
  occurrenceDate,
  onSaved,
  ref,
}: EventDetailProps) {
  // # B104 일정 상세 조회
  const eventQuery = useEventDetail(eventId);
  const event = eventQuery.data;

  // # 일정 회차 날짜
  const targetOccurrenceDate = event
    ? getEventOccurrenceDate(event, occurrenceDate)
    : null;

  const shouldFetchActionItems =
    !!event &&
    event.sourceType !== NO_ACTION_ITEM_SOURCE &&
    targetOccurrenceDate !== null;

  // # F103 준비/실행 항목 조회
  const actionItemQuery = useEventActionItems(
    shouldFetchActionItems ? eventId : null,
    shouldFetchActionItems ? targetOccurrenceDate : null,
  );

  // # B108-1 라벨 목록 조회
  const labelQuery = useLabels();

  // # 조회 상태
  const isPending =
    eventQuery.isPending ||
    labelQuery.isPending ||
    (shouldFetchActionItems && actionItemQuery.isPending);

  const isError =
    (eventQuery.isError && !eventQuery.data) ||
    (labelQuery.isError && !labelQuery.data) ||
    (
      shouldFetchActionItems &&
      actionItemQuery.isError &&
      !actionItemQuery.data
    );

  const isFetching =
    eventQuery.isFetching ||
    labelQuery.isFetching ||
    (shouldFetchActionItems && actionItemQuery.isFetching);

  // # 재조회
  const handleRetry = () => {
    if (eventQuery.isError) {
      void eventQuery.refetch();
    }

    if (labelQuery.isError) {
      void labelQuery.refetch();
    }

    if (shouldFetchActionItems && actionItemQuery.isError) {
      void actionItemQuery.refetch();
    }
  };

  if (eventId === null) {
    return (
      <View style={styles.status}>
        <Text style={styles.message}>
          유효하지 않은 일정입니다.
        </Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.status}>
        <Text style={styles.message}>
          일정 정보를 불러오지 못했습니다.
        </Text>

        <Button
          title="다시 시도"
          onPress={handleRetry}
          disabled={isFetching}
        />
      </View>
    );
  }

  if (
    isPending ||
    !event ||
    !labelQuery.data ||
    (
      shouldFetchActionItems &&
      !actionItemQuery.data
    )
  ) {
    return (
      <View style={styles.status}>
        <ActivityIndicator size="small" />
      </View>
    );
  }

  // # 초기값 변환
  const originalItems =
    actionItemQuery.data?.items ?? [];

  const initialValues = toEventFormValues(
    event,
    originalItems,
    targetOccurrenceDate,
  );

  return (
    <EventDetailContent
      ref={ref}
      key={`${eventId}:${targetOccurrenceDate ?? ''}`}
      event={event}
      occurrenceDate={targetOccurrenceDate}
      initialValues={initialValues}
      originalItems={originalItems}
      labels={labelQuery.data.labels}
      onSaved={onSaved}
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