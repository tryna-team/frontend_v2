import type { ActionItemType } from './eventType';

// # 공통 타입
export type RecommendationSourceType =
  | 'USER_NATURAL_LANGUAGE'
  | 'USER_MANUAL_EDIT'
  | 'EXTERNAL_CALENDAR'
  | 'EXTERNAL_BASED_INTERNAL'
  | 'HOLIDAY';

export type DateSource =
  | 'EXPLICIT'
  | 'RELATIVE_EXPRESSION'
  | 'SELECTED_DATE'
  | 'DEFAULT_TODAY';

export type SuggestionStatus =
  | 'READY'
  | 'EMPTY'
  | 'ERROR';

export type SuggestionSource =
  | 'NEO4J'
  | 'LLM'
  | 'UNKNOWN';

export type ActivityResolution =
  | 'EXISTING'
  | 'NEW';

// # 실행 항목 추천 요청 (D100)
export type RecommendationRequest = {
  tempEventId: string;
  draftRevision: number;

  eventTitle: string;
  sourceType: RecommendationSourceType;

  startDateCandidate: string;
  startTimeCandidate?: string | null;
  endDateCandidate?: string | null;
  endTimeCandidate?: string | null;

  startDateSource?: DateSource | null;

  placeCandidate?: string | null;
  description?: string | null;
  embeddingWords?: string[] | null;

  isAllDay?: boolean | null;
  originalText?: string | null;

  requestId?: string | null;
};

// # 추천 활동 정보
export type SuggestionActivity = {
  activityId: string | null;
  name: string | null;
  description: string | null;
  resolution: ActivityResolution | null;
};

// # 추천 항목
export type SuggestionItem = {
  sourceCode: string | null;
  displayText: string;
  itemType: ActionItemType;

  offsetDays: number | null;
  displayDate: string | null;

  actionType: string | null;
  targetType: string | null;
  defaultTiming: string | null;

  selectionRank: number | null;
  parentTempEventId: string;

  candidateId: string;
  source: SuggestionSource;
  activity: SuggestionActivity | null;
};

// # 추천 경고 정보
export type RecommendationWarning = {
  code: string;
  message: string;
};

// # 실행 항목 추천 응답 (D100)
export type RecommendationResponse = {
  tempEventId: string;
  draftRevision: number;

  suggestionStatus: SuggestionStatus;
  suggestions: SuggestionItem[];

  errorCode: string | null;
  errors: string[];

  requestId: string;
  message: string | null;
  warnings: RecommendationWarning[];
};