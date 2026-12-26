import { useEffect, useMemo, useRef, useState } from 'react';
import { randomUUID } from 'expo-crypto';

import { ApiError } from '@/apis/error';

import type {
  RecommendationRequest,
  RecommendationResponse,
  SuggestionStatus,
} from '@/apis/recommendationType';

import { useRecommendActionItems } from '@/hooks/useRecommendationMutations';

import type { EventFormValues } from '../EventFormType';

// # 상수 영역
const RECOMMENDATION_DEBOUNCE = 1000;

// # 타입 영역
type RecommendationFormValues = Pick<
  EventFormValues,
  | 'title'
  | 'startDate'
  | 'startTime'
  | 'endDate'
  | 'endTime'
  | 'isAllDay'
  | 'location'
  | 'memo'
>;

type UseEventRecommendationProps = RecommendationFormValues & {
  enabled: boolean;
};

type RecommendationInput = Omit<
  RecommendationRequest,
  'tempEventId' | 'draftRevision' | 'requestId'
>;

type RecommendationStatus =
  | 'IDLE'
  | 'LOADING'
  | SuggestionStatus;

type RecommendationTrigger = {
  input: RecommendationInput;
  type: 'NEW' | 'RETRY';
};

type RecommendationOutcome = {
  trigger: RecommendationTrigger;

  status: SuggestionStatus;
  response: RecommendationResponse | null;
  errorMessage: string | null;
  canRetry: boolean;
};

type LastRequest = {
  input: RecommendationInput;
  request: RecommendationRequest;
};

// # 함수 영역

// ## 동일 요청 재시도가 가능한 오류인지 확인
function isRetryableError(error: unknown): boolean {
  if (!(error instanceof ApiError)) {
    return false;
  }

  return (
    error.kind === 'network' ||
    error.kind === 'timeout' ||
    (
      error.kind === 'http' &&
      error.status !== undefined &&
      error.status >= 500
    )
  );
}

// # Main Hook
export default function useEventRecommendation({
  enabled,
  title,
  startDate,
  startTime,
  endDate,
  endTime,
  isAllDay,
  location,
  memo,
}: UseEventRecommendationProps) {
  // # 추천 요청 식별자
  const [tempEventId] = useState(() => randomUUID());

  const draftRevisionRef = useRef(-1);
  const lastRequestRef = useRef<LastRequest | null>(null);

  // # 추천 요청 상태
  const [trigger, setTrigger] =
    useState<RecommendationTrigger | null>(null);

  const [outcome, setOutcome] =
    useState<RecommendationOutcome | null>(null);

  // # API Hook
  const { mutateAsync } = useRecommendActionItems();

  // # 입력값 정규화
  const normalizedTitle = title.trim();
  const normalizedLocation = location.trim() || null;
  const normalizedMemo = memo.trim() || null;

  const startTimeCandidate = isAllDay ? null : startTime;
  const endTimeCandidate = isAllDay ? null : endTime;

  // # 추천 요청 입력값 구성
  const recommendationInput =
    useMemo<RecommendationInput | null>(() => {
      if (!enabled || !normalizedTitle || !startDate) {
        return null;
      }

      // 종료 날짜가 시작 날짜보다 앞선 경우
      if (endDate && endDate < startDate) {
        return null;
      }

      // 동일한 날짜에서 종료 시간이 시작 시간보다 앞선 경우
      if (
        startDate === endDate &&
        startTimeCandidate &&
        endTimeCandidate &&
        endTimeCandidate < startTimeCandidate
      ) {
        return null;
      }

      return {
        eventTitle: normalizedTitle,
        sourceType: 'USER_MANUAL_EDIT',

        startDateCandidate: startDate,
        startTimeCandidate,

        endDateCandidate: endDate,
        endTimeCandidate,

        isAllDay,

        placeCandidate: normalizedLocation,
        description: normalizedMemo,
      };
    }, [
      enabled,
      normalizedTitle,
      startDate,
      startTimeCandidate,
      endDate,
      endTimeCandidate,
      isAllDay,
      normalizedLocation,
      normalizedMemo,
    ]);

  // # 최초 자동 추천
  useEffect(() => {
    // 최초 추천 요청 이후에는 자동으로 재추천하지 않는다.
    if (!recommendationInput || trigger !== null) {
      return;
    }

    const timer = setTimeout(() => {
      setTrigger((previous) =>
        previous ?? {
          input: recommendationInput,
          type: 'NEW',
        },
      );
    }, RECOMMENDATION_DEBOUNCE);

    return () => {
      clearTimeout(timer);
    };
  }, [
    recommendationInput,
    trigger,
  ]);

  // # 추천 요청
  useEffect(() => {
    if (!trigger) {
      return;
    }

    let isActive = true;

    const requestRecommendation = async () => {
      const previous = lastRequestRef.current;

      // 실제 추천 요청 시점의 입력값 사용
      const input = trigger.input;

      // 동일 요청 재시도 시 기존 요청 정보 재사용
      const request: RecommendationRequest =
        trigger.type === 'RETRY' &&
        previous?.input === input
          ? previous.request
          : {
              ...input,

              tempEventId,
              draftRevision: ++draftRevisionRef.current,
              requestId: randomUUID(),
            };

      lastRequestRef.current = {
        input,
        request,
      };

      try {
        const response = await mutateAsync(request);

        // 새로운 요청 또는 화면 종료 후 도착한 응답 무시
        if (!isActive) {
          return;
        }

        // 요청과 응답의 식별자 일치 여부 확인
        if (
          response.tempEventId !== request.tempEventId ||
          response.draftRevision !== request.draftRevision ||
          response.requestId !== request.requestId
        ) {
          throw new Error(
            '추천 요청과 응답 정보가 일치하지 않습니다.',
          );
        }

        setOutcome({
          trigger,

          status: response.suggestionStatus,
          response,

          errorMessage:
            response.suggestionStatus === 'ERROR'
              ? response.errors[0] ||
                response.message ||
                '실행 항목 추천에 실패했습니다.'
              : null,

          canRetry: false,
        });
      } catch (error) {
        if (!isActive) {
          return;
        }

        setOutcome({
          trigger,

          status: 'ERROR',
          response: null,

          errorMessage:
            error instanceof Error
              ? error.message
              : '실행 항목 추천에 실패했습니다.',

          canRetry: isRetryableError(error),
        });
      }
    };

    void requestRecommendation();

    return () => {
      isActive = false;
    };
  }, [
    trigger,
    tempEventId,
    mutateAsync,
  ]);

  // # 현재 요청 결과
  const currentOutcome =
    outcome?.trigger === trigger
      ? outcome
      : null;

  const status: RecommendationStatus =
    !enabled
      ? 'IDLE'
      : trigger
        ? currentOutcome?.status ?? 'LOADING'
        : recommendationInput
          ? 'LOADING'
          : 'IDLE';

  const response = enabled
    ? currentOutcome?.response ?? null
    : null;

  const isLoading = status === 'LOADING';

  // 입력값이 변경된 경우 동일 요청 재시도 대신
  // 현재 입력값을 기준으로 새로운 추천을 요청한다.
  const canRetry =
    recommendationInput !== null &&
    currentOutcome?.canRetry === true &&
    trigger?.input === recommendationInput;

  // # 새로운 추천 요청
  const refresh = () => {
    if (!recommendationInput || isLoading) {
      return;
    }

    setTrigger({
      input: recommendationInput,
      type: 'NEW',
    });
  };

  // # 동일 추천 요청 재시도
  const retry = () => {
    if (
      !recommendationInput ||
      isLoading ||
      !canRetry
    ) {
      return;
    }

    setTrigger({
      input: recommendationInput,
      type: 'RETRY',
    });
  };

  return {
    // 추천 상태
    status,
    isLoading,
    canRecommend: recommendationInput !== null,
    canRetry,

    // 추천 결과
    response,
    suggestions: response?.suggestions ?? [],
    message: response?.message ?? null,
    errorMessage: enabled
      ? currentOutcome?.errorMessage ?? null
      : null,

    // 이벤트
    refresh,
    retry,
  };
}