import { useRef, useState } from 'react';

import type { EventFormTodo } from '@/features/EventForm/EventFormType';
import { parseDateKey } from '@/utils/date';

// # 타입 영역
export type TodoItem = Omit<EventFormTodo, 'date'> & {
  date: Date | null;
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

// # Main Hook
export default function useEventTodo(
  initialTodos: EventFormTodo[] = [],
) {
  // # Todo 상태
  const [todos, setTodos] = useState<TodoItem[]>(() =>
    initialTodos.map(toTodoItem),
  );

  const [openId, setOpenId] = useState<number | null>(null);

  const [selectedTodoDateId, setSelectedTodoDateId] =
    useState<number | null>(null);

  // # 기존 Todo와 ID 충돌 방지
  const nextIdRef = useRef(
    initialTodos.reduce(
      (nextId, todo) => Math.max(nextId, todo.id + 1),
      1,
    ),
  );

  // # Todo 함수
  const handleAddTodo = () => {
    const id = nextIdRef.current++;

    setTodos((previous) => [
      ...previous,
      createTodoItem(id),
    ]);

    setOpenId(null);
  };

  const handleChangeTodo = (id: number, text: string) => {
    setTodos((previous) =>
      previous.map((todo) =>
        todo.id === id
          ? { ...todo, value: text }
          : todo,
      ),
    );
  };

  const handleCopyTodo = (id: number) => {
    const target = todos.find((todo) => todo.id === id);

    if (!target) return;

    const newId = nextIdRef.current++;

    setTodos((previous) => [
      ...previous,
      {
        ...createTodoItem(newId),
        value: target.value,
        date: target.date ? new Date(target.date) : null,
        displayTime: target.displayTime,
      },
    ]);

    setOpenId(null);
  };

  const handleDeleteTodo = (id: number) => {
    setTodos((previous) =>
      previous.filter((todo) => todo.id !== id),
    );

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

  const handleTodoDateChange = (id: number, date: Date) => {
    setTodos((previous) =>
      previous.map((todo) =>
        todo.id === id
          ? { ...todo, date: new Date(date) }
          : todo,
      ),
    );
  };

  // # Todo 스와이프 함수
  const handleTodoOpenChange = (id: number, open: boolean) => {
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