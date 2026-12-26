import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RefreshCcw } from 'lucide-react-native';

import Button from '@/components/Button/Button';

import type { SuggestionStatus } from '@/apis/recommendationType';

import { colors } from '@/theme/colors';
import { fontFamily } from '@/theme/typography';

import Picker from './Picker/Picker';
import Lists from './List/Lists';
import TodoList from './List/TodoList';
import TodoSkeleton from './List/TodoSkeleton';

import type { TodoItem } from './hooks/useEventTodo';
import { formatTodoDate } from './utils/date';

// # 상수 영역
const SKELETON_COUNT = 3;
const REVEAL_INTERVAL = 200;

// # 타입 영역
type RecommendationStatus =
  | 'IDLE'
  | 'LOADING'
  | SuggestionStatus;

type TodoRevealProps = {
  delay: number;
  children: ReactNode;
};

type EventTodoSectionProps = {
  // Todo 상태
  todos: TodoItem[];
  openId: number | null;
  selectedTodoDateId: number | null;

  // 일정 기간
  startDateTime: Date;
  endDateTime: Date;

  // Todo 이벤트
  onAddTodo: () => void;
  onChangeTodo: (id: number, text: string) => void;
  onCopyTodo: (id: number) => void;
  onDeleteTodo: (id: number) => void;

  // 날짜 이벤트
  onTodoDatePress: (id: number) => void;
  onTodoDateChange: (id: number, date: Date) => void;

  // 상호작용 이벤트
  onTodoFocus: (id: number) => void;
  onTodoInteraction: (id: number) => void;
  onTodoOpenChange: (id: number, open: boolean) => void;

  // 추천 상태
  eventTitle?: string;
  recommendationStatus?: RecommendationStatus;
  recommendationRequestId?: string | null;
  recommendationMessage?: string | null;
  recommendationErrorMessage?: string | null;
  isRecommendationDisabled?: boolean;

  // 추천 이벤트
  onRecommendAgain?: () => void;
};

// # 함수 영역

// ## 추천 상태에 따른 Footer 문구
function getRecommendationMessage(
  status: RecommendationStatus,
  title: string,
  message: string | null,
  errorMessage: string | null,
): string {
  const defaultMessage =
    `${title.trim()} 전에 확인해 보세요!`;

  switch (status) {
    case 'LOADING':
      return defaultMessage;

    case 'READY':
      return message || defaultMessage;

    case 'EMPTY':
      return '추천할 일이 없어요.';

    case 'ERROR':
      return errorMessage || '할 일을 추천받지 못했어요.';

    case 'IDLE':
      return '';
  }
}

// ## Skeleton → 실제 Todo 순차 표시
function TodoReveal({
  delay,
  children,
}: TodoRevealProps) {
  const [isVisible, setIsVisible] = useState(
    delay === 0,
  );

  useEffect(() => {
    if (isVisible) {
      return;
    }

    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [delay, isVisible]);

  if (!isVisible) {
    return <TodoSkeleton />;
  }

  return <>{children}</>;
}

// # Main component
export default function EventTodoSection({
  todos,
  openId,
  selectedTodoDateId,
  startDateTime,
  endDateTime,
  onAddTodo,
  onChangeTodo,
  onCopyTodo,
  onDeleteTodo,
  onTodoDatePress,
  onTodoDateChange,
  onTodoFocus,
  onTodoInteraction,
  onTodoOpenChange,

  eventTitle = '',
  recommendationStatus = 'IDLE',
  recommendationRequestId = null,
  recommendationMessage = null,
  recommendationErrorMessage = null,
  isRecommendationDisabled = false,
  onRecommendAgain,
}: EventTodoSectionProps) {
  // # 추천 상태
  const isRecommendationLoading =
    recommendationStatus === 'LOADING';

  const showRecommendationFooter =
    recommendationStatus !== 'IDLE';

  // # 현재 요청에서 생성된 추천 Todo
  const recommendedTodoIds =
    recommendationStatus === 'READY' &&
    recommendationRequestId !== null
      ? todos
          .filter(
            (todo) =>
              todo.recommendation?.requestId ===
              recommendationRequestId,
          )
          .map((todo) => todo.id)
      : [];

  // # 추천 Footer 문구
  const footerMessage = getRecommendationMessage(
    recommendationStatus,
    eventTitle,
    recommendationMessage,
    recommendationErrorMessage,
  );

  return (
    <View style={styles.container}>
      {/* TodoList + DatePicker */}
      <Lists variant="background" paddingVertical={0}>
        {/* 추천 요청 중 Skeleton */}
        {isRecommendationLoading &&
          Array.from(
            { length: SKELETON_COUNT },
            (_, index) => (
              <TodoSkeleton
                key={`skeleton-${index}`}
              />
            ),
          )}

        {/* Todo */}
        {todos.map((todo) => {
          const isDatePickerOpen =
            selectedTodoDateId === todo.id;

          const recommendationIndex =
            recommendedTodoIds.indexOf(todo.id);

          const revealDelay =
            recommendationIndex >= 0
              ? recommendationIndex * REVEAL_INTERVAL
              : 0;

          return (
            <TodoReveal
              key={todo.id}
              delay={revealDelay}
            >
              <View style={styles.todoWithPicker}>
                <TodoList
                  variant="default"
                  value={todo.value}
                  onChangeText={(text) =>
                    onChangeTodo(todo.id, text)
                  }
                  trailingText={formatTodoDate(
                    todo.date,
                    startDateTime,
                    endDateTime,
                  )}
                  isDatePickerOpen={isDatePickerOpen}
                  onTrailingPress={() =>
                    onTodoDatePress(todo.id)
                  }
                  onFocus={() =>
                    onTodoFocus(todo.id)
                  }
                  onInteraction={() =>
                    onTodoInteraction(todo.id)
                  }
                  onCopy={() =>
                    onCopyTodo(todo.id)
                  }
                  onDelete={() =>
                    onDeleteTodo(todo.id)
                  }
                  isOpen={openId === todo.id}
                  onOpenChange={(open) =>
                    onTodoOpenChange(todo.id, open)
                  }
                />

                {/* TodoList 바로 아래: 간격 0 */}
                {isDatePickerOpen && (
                  <View style={styles.todoPicker}>
                    <Picker
                      variant="date"
                      date={todo.date ?? startDateTime}
                      onDateChange={(date) =>
                        onTodoDateChange(todo.id, date)
                      }
                    />
                  </View>
                )}
              </View>
            </TodoReveal>
          );
        })}

        {/* 할 일 추가 */}
        <TodoList
          variant="add"
          onAdd={onAddTodo}
        />
      </Lists>

      {/* Recommendation Footer */}
      {showRecommendationFooter && (
        <View style={styles.footer}>
          {/* Leading */}
          <Text style={styles.footerText}>
            {footerMessage}
          </Text>

          {/* Trailing */}
          {onRecommendAgain && (
            <Button
              size="medium"
              appearance="bordered"
              icon={RefreshCcw}
              accessibilityLabel={
                recommendationStatus === 'ERROR'
                  ? '할 일 추천 다시 시도'
                  : '할 일 다시 추천받기'
              }
              disabled={
                isRecommendationLoading ||
                isRecommendationDisabled
              }
              onPress={onRecommendAgain}
            />
          )}
        </View>
      )}
    </View>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 8,
  },

  todoWithPicker: {
    width: '100%',
    gap: 0,
  },

  todoPicker: {
    width: '100%',
    overflow: 'hidden',
  },

  // ## Footer
  footer: {
    width: '100%',
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    gap: 12,
  },

  footerText: {
    // TODO: TDS Subheadline 타이포그래피 정의 후 공통 토큰으로 교체
    flexShrink: 1,
    fontFamily: fontFamily.default,
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 18,
    letterSpacing: -0.2,
    color: colors.text.default,
    includeFontPadding: false,
  },
});