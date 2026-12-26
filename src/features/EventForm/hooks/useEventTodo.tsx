import { useState } from 'react';

import type {
  EventFormTodo,
  TodoRecommendation,
} from '@/features/EventForm/EventFormType';

import type {
  RecommendationResponse,
  SuggestionItem,
} from '@/apis/recommendationType';

import { parseDateKey, toDateKey } from '@/utils/date';

// # 타입 영역
export type TodoItem = Omit<EventFormTodo, 'date'> & {
  date: Date | null;
};

type TodoState = {
  todos: TodoItem[];
  nextId: number;

  appliedResponse: RecommendationResponse | null;

  rejectedRecommendations: TodoRecommendation[];
};

// # 함수 영역

// ## 폼 초기 데이터 변환
function toTodoItem(todo: EventFormTodo): TodoItem {
  return {
    ...todo,
    date: todo.date ? parseDateKey(todo.date) : null,
  };
}

// ## 새로운 Todo 초기값 생성
function createTodoItem(id: number): TodoItem {
  return {
    id,
    actionItemId: null,
    value: '',
    date: null,
    displayTime: null,
    occurrenceDate: null,
    status: 'PENDING',
  };
}

// ## 추천 항목 → Todo 데이터 변환
function toRecommendedTodoItem(
  id: number,
  suggestion: SuggestionItem,
  requestId: string,
): TodoItem {
  return {
    ...createTodoItem(id),

    value: suggestion.displayText,

    date: suggestion.displayDate
      ? parseDateKey(suggestion.displayDate)
      : null,

    recommendation: {
      requestId,
      candidateId: suggestion.candidateId,
      sourceCode: suggestion.sourceCode,

      originalTitle: suggestion.displayText,
      originalDate: suggestion.displayDate,
      originalOffsetDays: suggestion.offsetDays,

      itemType: suggestion.itemType,

      isEdited: false,
    },
  };
}

// ## 추천 항목 수정 상태 변경
function markRecommendationEdited(
  todo: TodoItem,
): TodoItem {
  if (!todo.recommendation) {
    return todo;
  }

  return {
    ...todo,
    recommendation: {
      ...todo.recommendation,
      isEdited: true,
    },
  };
}

// ## 중복 확인용 제목 정규화
function normalizeTitle(title: string): string {
  return title.trim().replace(/\s+/g, ' ').toLowerCase();
}

// ## 추천 결과와 기존 Todo 병합
function applyRecommendation(
  state: TodoState,
  response: RecommendationResponse | null,
): TodoState {
  // 사용자 직접 입력 및 수정한 추천 항목 유지
  const retainedTodos = state.todos.filter(
    (todo) =>
      !todo.recommendation ||
      todo.recommendation.isEdited,
  );

  // 새로운 추천 결과가 없으면 이전의 미수정 추천 항목만 제거
  if (!response || response.suggestionStatus !== 'READY') {
    return {
      ...state,
      todos: retainedTodos,
      appliedResponse: response,
    };
  }

  // 사용자가 유지하거나 삭제한 항목의 제목 수집
  const excludedTitles = new Set<string>();

  retainedTodos.forEach((todo) => {
    excludedTitles.add(normalizeTitle(todo.value));

    if (todo.recommendation) {
      excludedTitles.add(
        normalizeTitle(todo.recommendation.originalTitle),
      );
    }
  });

  state.rejectedRecommendations.forEach((recommendation) => {
    excludedTitles.add(
      normalizeTitle(recommendation.originalTitle),
    );
  });

  let nextId = state.nextId;

  const recommendedTodos: TodoItem[] = [];

  for (const suggestion of response.suggestions) {
    const title = normalizeTitle(suggestion.displayText);

    if (!title || excludedTitles.has(title)) {
      continue;
    }

    recommendedTodos.push(
      toRecommendedTodoItem(
        nextId++,
        suggestion,
        response.requestId,
      ),
    );

    excludedTitles.add(title);
  }

  return {
    ...state,

    todos: [
      ...recommendedTodos,
      ...retainedTodos,
    ],

    nextId,
    appliedResponse: response,
  };
}

// # Main Hook
export default function useEventTodo(
  initialTodos: EventFormTodo[] = [],
  recommendationResponse: RecommendationResponse | null = null,
) {
  // # Todo 상태
  const [todoState, setTodoState] = useState<TodoState>(() => ({
    todos: initialTodos.map(toTodoItem),

    nextId: initialTodos.reduce(
      (nextId, todo) => Math.max(nextId, todo.id + 1),
      1,
    ),

    appliedResponse: null,

    rejectedRecommendations: [],
  }));

  const [storedOpenId, setOpenId] =
    useState<number | null>(null);

  const [storedSelectedTodoDateId, setSelectedTodoDateId] =
    useState<number | null>(null);

  // # 새로운 추천 결과 반영
  if (todoState.appliedResponse !== recommendationResponse) {
    setTodoState(
      applyRecommendation(
        todoState,
        recommendationResponse,
      ),
    );
  }

  const {
    todos,
    rejectedRecommendations,
  } = todoState;

  // 추천 결과 교체로 사라진 Todo의 상호작용 상태 제외
  const openId = todos.some(
    (todo) => todo.id === storedOpenId,
  )
    ? storedOpenId
    : null;

  const selectedTodoDateId = todos.some(
    (todo) => todo.id === storedSelectedTodoDateId,
  )
    ? storedSelectedTodoDateId
    : null;

  // # Todo 함수
  const handleAddTodo = () => {
    setTodoState((previous) => ({
      ...previous,

      todos: [
        ...previous.todos,
        createTodoItem(previous.nextId),
      ],

      nextId: previous.nextId + 1,
    }));

    setOpenId(null);
  };

  const handleChangeTodo = (id: number, text: string) => {
    setTodoState((previous) => ({
      ...previous,

      todos: previous.todos.map((todo) =>
        todo.id === id && todo.value !== text
          ? markRecommendationEdited({
              ...todo,
              value: text,
            })
          : todo,
      ),
    }));
  };

  const handleCopyTodo = (id: number) => {
    setTodoState((previous) => {
      const target = previous.todos.find(
        (todo) => todo.id === id,
      );

      if (!target) {
        return previous;
      }

      return {
        ...previous,

        todos: [
          ...previous.todos,
          {
            ...createTodoItem(previous.nextId),

            value: target.value,
            date: target.date
              ? new Date(target.date)
              : null,

            displayTime: target.displayTime,
          },
        ],

        nextId: previous.nextId + 1,
      };
    });

    setOpenId(null);
  };

  const handleDeleteTodo = (id: number) => {
    setTodoState((previous) => {
      const target = previous.todos.find(
        (todo) => todo.id === id,
      );

      if (!target) {
        return previous;
      }

      return {
        ...previous,

        todos: previous.todos.filter(
          (todo) => todo.id !== id,
        ),

        rejectedRecommendations: target.recommendation
          ? [
              ...previous.rejectedRecommendations,
              target.recommendation,
            ]
          : previous.rejectedRecommendations,
      };
    });

    setOpenId(null);

    if (selectedTodoDateId === id) {
      setSelectedTodoDateId(null);
    }
  };

  // # Todo 날짜 함수
  const handleTodoDatePress = (id: number) => {
    setOpenId(null);

    setSelectedTodoDateId((previous) =>
      previous === id ? null : id,
    );
  };

  const handleTodoDateChange = (
    id: number,
    date: Date,
  ) => {
    setTodoState((previous) => ({
      ...previous,

      todos: previous.todos.map((todo) => {
        if (todo.id !== id) {
          return todo;
        }

        if (
          todo.date &&
          toDateKey(todo.date) === toDateKey(date)
        ) {
          return todo;
        }

        return markRecommendationEdited({
          ...todo,
          date: new Date(date),
        });
      }),
    }));
  };

  // # Todo 스와이프 함수
  const handleTodoOpenChange = (
    id: number,
    open: boolean,
  ) => {
    setOpenId(open ? id : null);

    if (open) {
      setSelectedTodoDateId(null);
    }
  };

  return {
    // 상태
    todos,
    openId,
    selectedTodoDateId,
    rejectedRecommendations,

    // 상태 변경
    setOpenId,
    setSelectedTodoDateId,

    // 이벤트 함수
    handleAddTodo,
    handleChangeTodo,
    handleCopyTodo,
    handleDeleteTodo,
    handleTodoDatePress,
    handleTodoDateChange,
    handleTodoOpenChange,
  };
}