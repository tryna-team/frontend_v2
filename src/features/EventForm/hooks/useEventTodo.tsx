import { useRef, useState } from 'react';

import type { EventFormTodo } from '@/features/EventForm/EventFormType';
import { parseDateKey } from '@/utils/date';

import { addDays } from '../utils/date';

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

// ## 날짜가 있는 Todo만 며칠 옮기기
function shiftTodoDate(todo: TodoItem, days: number): TodoItem {
  return todo.date && days !== 0
    ? { ...todo, date: addDays(todo.date, days) }
    : todo;
}

// # Main Hook
// dateShiftDays: 일정 시작일이 처음 값에서 며칠 옮겨졌는지.
// 날짜가 있는 Todo를 같은 날수만큼 옮겨서 일정과의 날짜 간격을 유지한다
// 상태에는 처음 시작일 기준 날짜를 두고, 꺼낼 때만 옮긴다 (시작일을 다시 되돌리면 Todo도 제자리로 온다)
export default function useEventTodo(
  initialTodos: EventFormTodo[] = [],
  dateShiftDays = 0,
) {
  // # Todo 상태
  const [storedTodos, setTodos] = useState<TodoItem[]>(() =>
    initialTodos.map(toTodoItem),
  );

  // 화면과 저장에 쓰는 Todo (시작일 이동만큼 날짜를 옮긴 값)
  const todos = storedTodos.map((todo) =>
    shiftTodoDate(todo, dateShiftDays),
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
    // 상태에 둔 날짜를 그대로 복사한다 (꺼낼 때 같이 옮겨진다)
    const target = storedTodos.find((todo) => todo.id === id);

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

  // 고른 날짜는 화면 기준이라, 시작일을 옮긴 만큼 되돌려서 저장한다
  const handleTodoDateChange = (id: number, date: Date) => {
    setTodos((previous) =>
      previous.map((todo) =>
        todo.id === id
          ? { ...todo, date: addDays(date, -dateShiftDays) }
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