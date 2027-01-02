import type { EventActionItem } from '@/apis/actionItemType';
import type {
  EventDetailResponse,
  EventScope,
  EventUpdateActionItem,
  EventUpdateRequest,
} from '@/apis/eventType';

import type { EventFormValues } from '../EventFormType';

// # 상수 영역
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

// # 타입 영역
type FormTodo = EventFormValues['todos'][number];

type UpdateRequestParams = {
  event: EventDetailResponse;
  initialValues: EventFormValues;
  values: EventFormValues;
  originalItems: EventActionItem[];
  occurrenceDate: string | null;
  updateScope: EventScope;
};

// # 날짜 및 시간
function getOffsetDays(
  startDate: string,
  date: string,
): number {
  return (
    (Date.parse(`${date}T00:00:00Z`) -
      Date.parse(`${startDate}T00:00:00Z`)) /
    MILLISECONDS_PER_DAY
  );
}

function addDays(date: string, days: number): string {
  const timestamp = Date.parse(`${date}T00:00:00Z`);

  return new Date(timestamp + days * MILLISECONDS_PER_DAY)
    .toISOString()
    .slice(0, 10);
}

function minute(time: string | null): string | null {
  return time?.slice(0, 5) || null;
}

function timeSeconds(time: string): number {
  const [hours = 0, minutes = 0, seconds = 0] =
    time.split(':').map(Number);

  return hours * 3600 + minutes * 60 + seconds;
}

function getClock(dateTime: string | null): string | null {
  return dateTime?.split('T')[1] || null;
}

// 변경하지 않은 기존 초 단위 시간은 보존한다
function resolveTime(
  current: string | null,
  original: string | null,
): string | null {
  return minute(current) === minute(original)
    ? original
    : current;
}

// # 반복 설정 변경 여부
export function hasRecurrenceChanged(
  initial: EventFormValues,
  values: EventFormValues,
): boolean {
  if (initial.isRecurring !== values.isRecurring) {
    return true;
  }

  return (
    values.isRecurring &&
    (
      initial.recurrenceType !== values.recurrenceType ||
      (initial.recurrenceInterval ?? 1) !==
        (values.recurrenceInterval ?? 1)
    )
  );
}

// # 반복 회차를 "이 일정만"으로 수정할 수 있는지
// 반복을 다른 주기로 바꾸면 "이 일정 및 이후"로만 저장한다 (서버 C107 SINGLE은 반복 규칙 변경을 받지 않는다)
// 반복을 '없음'으로 바꾸는 것은 "이 일정만"도 된다: 그 회차만 반복에서 빠지고 나머지는 반복을 유지한다
export function canUpdateOnlyThisOccurrence(
  initial: EventFormValues,
  values: EventFormValues,
): boolean {
  return !(
    values.isRecurring &&
    hasRecurrenceChanged(initial, values)
  );
}

// # Todo 변경 내역
function sameTodo(
  before: FormTodo,
  after: FormTodo,
): boolean {
  return (
    before.value.trim() === after.value.trim() &&
    before.date === after.date &&
    getClock(before.displayTime) ===
      getClock(after.displayTime) &&
    before.status === after.status
  );
}

function getTodoChanges(
  initial: EventFormValues,
  values: EventFormValues,
) {
  const initialById = new Map<number, FormTodo>();

  for (const todo of initial.todos) {
    if (todo.actionItemId !== null) {
      initialById.set(todo.actionItemId, todo);
    }
  }

  // 새로 추가했지만 입력하지 않은 Todo는 저장하지 않는다
  const currentTodos = values.todos.filter(
    (todo) =>
      todo.actionItemId !== null ||
      todo.value.trim() !== '',
  );

  const retainedIds = new Set<number>();

  const changedTodos = currentTodos.filter((todo) => {
    if (!todo.value.trim()) {
      throw new Error(
        '기존 할 일의 제목을 입력하거나 해당 항목을 삭제해 주세요.',
      );
    }

    // 새로 추가하거나 복제한 Todo
    if (todo.actionItemId === null) {
      return true;
    }

    const previous = initialById.get(todo.actionItemId);

    if (!previous || retainedIds.has(todo.actionItemId)) {
      throw new Error('할 일의 ID 정보가 올바르지 않습니다.');
    }

    retainedIds.add(todo.actionItemId);

    return !sameTodo(previous, todo);
  });

  const deletedIds = [...initialById.keys()].filter(
    (id) => !retainedIds.has(id),
  );

  return {
    initialById,
    currentTodos,
    changedTodos,
    deletedIds,
  };
}

// # 저장할 변경 사항 확인
export function hasEventFormChanges(
  initial: EventFormValues,
  values: EventFormValues,
): boolean {
  const { changedTodos, deletedIds } =
    getTodoChanges(initial, values);

  return (
    initial.title.trim() !== values.title.trim() ||
    initial.memo.trim() !== values.memo.trim() ||
    initial.location.trim() !== values.location.trim() ||
    initial.startDate !== values.startDate ||
    initial.endDate !== values.endDate ||
    initial.isAllDay !== values.isAllDay ||
    (
      !values.isAllDay &&
      (
        minute(initial.startTime) !== minute(values.startTime) ||
        minute(initial.endTime) !== minute(values.endTime)
      )
    ) ||
    initial.labelId !== values.labelId ||
    hasRecurrenceChanged(initial, values) ||
    changedTodos.length > 0 ||
    deletedIds.length > 0
  );
}

// # Todo → C107 요청
function toUpdateItem({
  todo,
  previous,
  original,
  parentStartDate,
  previousParentStartDate,
  targetIsRecurring,
  sourceWasRecurring,
  isSplit,
}: {
  todo: FormTodo;
  previous?: FormTodo;
  original?: EventActionItem;
  parentStartDate: string | null;
  previousParentStartDate: string | null;
  targetIsRecurring: boolean;
  sourceWasRecurring: boolean;
  isSplit: boolean;
}): EventUpdateActionItem {
  if (!parentStartDate) {
    throw new Error(
      '할 일을 수정하거나 추가하려면 일정 시작일을 지정해 주세요.',
    );
  }

  if (todo.actionItemId !== null && !original) {
    throw new Error(
      '기존 할 일의 원본 정보를 찾을 수 없습니다.',
    );
  }

  // 일반 일정은 폼에서 시작일을 옮긴 만큼 할 일 날짜도 같이 옮긴다 (EventForm의 moveTodosWithStartDate)
  // 그렇게 같이 옮겨진 날짜는 사용자가 바꾼 것으로 보지 않는다
  const followedDate =
    !sourceWasRecurring &&
    previous?.date &&
    previousParentStartDate
      ? addDays(
          previous.date,
          getOffsetDays(previousParentStartDate, parentStartDate),
        )
      : previous?.date ?? null;

  const dateChanged = previous
    ? followedDate !== todo.date
    : true;

  // 반복 일정: 상대 날짜가 있는 기존 항목은 부모 시작일 변경 시 함께 이동
  // 일반 일정: 폼에서 이미 옮긴 날짜를 그대로 보낸다
  const displayDate =
    sourceWasRecurring &&
    todo.date &&
    original?.offsetDays != null &&
    !dateChanged &&
    parentStartDate !== previousParentStartDate
      ? addDays(parentStartDate, original.offsetDays)
      : todo.date;

  const itemType =
    original && !dateChanged
      ? original.itemType
      : displayDate
        ? 'TIMED_ACTION'
        : 'UNTIMED_PREP';

  const clock = getClock(todo.displayTime);

  const displayTime =
    displayDate && clock && itemType !== 'UNTIMED_PREP'
      ? `${displayDate}T${clock}`
      : null;

  const useOffsetDays =
    original?.offsetDays != null ||
    (
      targetIsRecurring &&
      (!original || !sourceWasRecurring)
    );

  const offsetDays =
    displayDate &&
    itemType === 'TIMED_ACTION' &&
    useOffsetDays
      ? getOffsetDays(parentStartDate, displayDate)
      : itemType === 'UNRESOLVED' && !dateChanged
        ? original?.offsetDays ?? null
        : null;

  // 변경하지 않은 완료 상태를 다시 저장하지 않는다
  // C107은 PENDING 및 COMPLETED만 직접 지정할 수 있다
  const sendStatus =
    !original ||
    isSplit ||
    original.actionItemStatus !== todo.status;

  const actionItemStatus =
    sendStatus &&
    (
      todo.status === 'PENDING' ||
      todo.status === 'COMPLETED'
    )
      ? todo.status
      : undefined;

  return {
    actionItemId: isSplit ? null : todo.actionItemId,
    title: todo.value.trim(),
    itemType,
    occurrenceDate: parentStartDate,
    displayDate:
      itemType === 'UNTIMED_PREP' ? null : displayDate,
    displayTime,
    offsetDays,
    actionItemStatus,
    // v1과 같이 생성 후 수정에서는 기존 값을 그대로 보낸다 (추천 항목을 고쳐도 SYSTEM 유지)
    // USER_EDITED는 생성 화면에서 고친 추천 항목에만 붙인다 (추천 기능에서 처리)
    // TODO: USER_EDITED 정책 확정 후 수정
    createdBy: original?.createdBy ?? 'USER',
    sourceTemplateId: original?.sourceTemplateId ?? null,
  };
}

// # C107 요청 생성
export function toEventUpdateRequest({
  event,
  initialValues,
  values,
  originalItems,
  occurrenceDate,
  updateScope,
}: UpdateRequestParams): EventUpdateRequest {
  const title = values.title.trim();

  if (!title) {
    throw new Error('제목을 입력해 주세요.');
  }

  if (
    title.length > 255 ||
    values.location.trim().length > 255
  ) {
    throw new Error(
      '제목과 위치는 최대 255자까지 입력할 수 있습니다.',
    );
  }

  if (!event.isRecurring && updateScope !== 'SINGLE') {
    throw new Error(
      '일반 일정은 단일 일정으로 수정해야 합니다.',
    );
  }

  if (event.isRecurring && !occurrenceDate) {
    throw new Error(
      '수정할 반복 일정의 회차 날짜가 필요합니다.',
    );
  }

  const recurrenceChanged =
    hasRecurrenceChanged(initialValues, values);

  // 반복 회차의 "이 일정만" 수정은 서버(C107 SINGLE)가 그 회차를 반복 없는 일정으로 떼어 낸다
  // 그래서 반복을 '없음'으로 바꾼 경우는 받고, 다른 반복 주기로 바꾼 경우는 막는다 (서버도 400)
  // 상세 시트는 다른 주기로 바꾸면 "이 일정만"을 보여 주지 않는다. 이 검사는 잘못 불렀을 때를 막는 안전장치다
  const detachesOccurrence =
    event.isRecurring && updateScope === 'SINGLE';

  if (
    detachesOccurrence &&
    !canUpdateOnlyThisOccurrence(initialValues, values)
  ) {
    throw new Error(
      '반복 주기 변경은 이 일정에만 적용할 수 없습니다. 이 일정 및 이후를 선택해 주세요.',
    );
  }

  if (
    recurrenceChanged &&
    values.isRecurring &&
    (
      values.recurrenceType === 'NONE' ||
      values.recurrenceType === 'CUSTOM'
    )
  ) {
    throw new Error('지원하지 않는 반복 설정입니다.');
  }

  const targetIsRecurring =
    event.isRecurring && updateScope === 'SINGLE'
      ? false
      : values.isRecurring;

  const startTime = values.isAllDay
    ? null
    : resolveTime(values.startTime, event.startTime);

  const endTime = values.isAllDay
    ? null
    : resolveTime(values.endTime, event.endTime);

  if (
    (!values.startDate && (startTime || values.endDate)) ||
    (!values.endDate && endTime) ||
    (!startTime && endTime) ||
    (targetIsRecurring && !values.startDate) ||
    (
      values.startDate &&
      values.endDate &&
      values.endDate < values.startDate
    ) ||
    (
      values.startDate === values.endDate &&
      startTime &&
      endTime &&
      timeSeconds(endTime) < timeSeconds(startTime)
    )
  ) {
    throw new Error(
      '일정의 시작 및 종료 날짜와 시간을 확인해 주세요.',
    );
  }

  // 반복 회차를 분리하면 백엔드가 별도 일정으로 저장한다
  const isSplit =
    event.isRecurring &&
    (
      updateScope === 'SINGLE' ||
      occurrenceDate !== event.startDate
    );

  if (
    isSplit &&
    values.startDate &&
    occurrenceDate &&
    (
      values.startDate < occurrenceDate ||
      (
        event.recurrenceEndDate &&
        values.startDate > event.recurrenceEndDate.slice(0, 10)
      )
    )
  ) {
    throw new Error(
      '선택한 회차를 수정할 수 있는 날짜 범위를 확인해 주세요.',
    );
  }

  const {
    initialById,
    currentTodos,
    changedTodos,
    deletedIds,
  } = getTodoChanges(initialValues, values);

  const originalById = new Map(
    originalItems.map((item) => [
      item.actionItemId,
      item,
    ]),
  );

  const hasTodoChanges =
    changedTodos.length > 0 || deletedIds.length > 0;

  const convertsToRecurring =
    !event.isRecurring && targetIsRecurring;

  // 일반 일정의 시작일을 옮기면 할 일을 모두 보낸다
  // 서버는 할 일의 occurrenceDate를 옮기지 않아서, 보내지 않은 할 일은 완료 체크(E106)가 400이 난다
  const movesStartDate =
    !event.isRecurring &&
    initialValues.startDate !== values.startDate;

  const sendsAllTodos =
    (isSplit && hasTodoChanges) ||
    convertsToRecurring ||
    movesStartDate;

  const todosToSend = sendsAllTodos
    ? currentTodos
    : changedTodos;

  const request: EventUpdateRequest = {
    eventTitle: title,
    description: values.memo.trim() || null,
    startDate: values.startDate,
    startTime,
    endDate: values.endDate,
    endTime,
    isAllDay: values.isAllDay || startTime === null,
    location: values.location.trim() || null,
    labelId: values.labelId,
    updateScope,
    occurrenceDate:
      event.isRecurring ? occurrenceDate : undefined,
  };

  // "이 일정만"으로 회차를 떼어 낼 때는 반복 필드를 보내지 않는다 (현재 반복과 다른 값이면 서버가 400)
  if (recurrenceChanged && !detachesOccurrence) {
    request.isRecurring = values.isRecurring;
    request.recurrenceType = values.isRecurring
      ? values.recurrenceType
      : 'NONE';
    request.recurrenceInterval = values.isRecurring
      ? values.recurrenceInterval ?? 1
      : null;
  }

  if (
    hasTodoChanges ||
    (
      (convertsToRecurring || movesStartDate) &&
      todosToSend.length > 0
    )
  ) {
    request.actionItems = {
      items: todosToSend.map((todo) =>
        toUpdateItem({
          todo,
          previous:
            todo.actionItemId === null
              ? undefined
              : initialById.get(todo.actionItemId),
          original:
            todo.actionItemId === null
              ? undefined
              : originalById.get(todo.actionItemId),
          parentStartDate: values.startDate,
          previousParentStartDate: initialValues.startDate,
          targetIsRecurring,
          sourceWasRecurring: event.isRecurring,
          isSplit,
        }),
      ),

      // 회차 분리에서는 삭제 항목을 제외한 목록으로 구성
      deletedActionItemIds: isSplit ? [] : deletedIds,
    };
  }

  return request;
}