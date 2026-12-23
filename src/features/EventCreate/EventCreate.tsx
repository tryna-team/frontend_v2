import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Bell, FileText, Link, MapPin, RotateCw } from 'lucide-react-native';

import Button from '@/components/Button/Button';
import Option from '@/components/Option/Option';

import type { EventCreateRequest, RecurrenceType } from '@/apis/eventType';
import { useCreateEvent } from '@/hooks/useEventMutations';

import Title from './Title';
import Period from './Period/Period';
import Picker from './Picker/Picker';

import List from './List/List';
import Lists from './List/Lists';

import EventTodoSection from './EventTodoSection';

import useEventPeriod from './hooks/useEventPeriod';
import useEventTodo from './hooks/useEventTodo';
import useEventOption from './hooks/useEventOption';
import useKeyboardAwareFooter from './hooks/useKeyboardAwareFooter';

import { formatDate, formatTime, getTimeValue } from './utils/date';

// # 상수 영역
const POPOVER_WIDTH = 219;
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

// # 타입 영역
type EventCreateProps = {
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  onCreated?: () => void;
};

type RecurrenceSettings = {
  isRecurring: boolean;
  recurrenceType: RecurrenceType;
  recurrenceInterval: number;
};

// # 함수 영역
function formatApiDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// ## 부모 일정 시작일과 Todo 실행일의 날짜 차이 계산
function getOffsetDays(startDate: Date, targetDate: Date): number {
  const start = Date.UTC(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate(),
  );

  const target = Date.UTC(
    targetDate.getFullYear(),
    targetDate.getMonth(),
    targetDate.getDate(),
  );

  return (target - start) / MILLISECONDS_PER_DAY;
}

function getRecurrenceSettings(repeat: string): RecurrenceSettings {
  switch (repeat) {
    case '매일':
      return {
        isRecurring: true,
        recurrenceType: 'DAILY',
        recurrenceInterval: 1,
      };

    case '매주':
      return {
        isRecurring: true,
        recurrenceType: 'WEEKLY',
        recurrenceInterval: 1,
      };

    case '2주마다':
      return {
        isRecurring: true,
        recurrenceType: 'WEEKLY',
        recurrenceInterval: 2,
      };

    case '매월':
      return {
        isRecurring: true,
        recurrenceType: 'MONTHLY',
        recurrenceInterval: 1,
      };

    case '매년':
      return {
        isRecurring: true,
        recurrenceType: 'YEARLY',
        recurrenceInterval: 1,
      };

    default:
      return {
        isRecurring: false,
        recurrenceType: 'NONE',
        recurrenceInterval: 1,
      };
  }
}

// # Main component
export default function EventCreate({
  startDate,
  startTime,
  endDate,
  endTime,
  onCreated,
}: EventCreateProps) {
  // # 기본 입력 상태
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [url, setUrl] = useState('');
  const [memo, setMemo] = useState('');

  // # 레이아웃 상태
  const [titleHeight, setTitleHeight] = useState(0);
  const [listLayerTop, setListLayerTop] = useState(0);

  // # 중복 저장 방지
  const isSubmittingRef = useRef(false);
  // 저장에 성공하면 시트가 닫히는 애니메이션 동안 CTA가 다시 눌려도 저장하지 않는다. 실패하면 다시 시도할 수 있게 그대로 둔다
  const isCompletedRef = useRef(false);

  // # API Hook
  const createEventMutation = useCreateEvent();

  // # 키보드 위치에 따른 CTA Footer 이동
  const { footerRef, footerOffset, updateFooterPosition } = useKeyboardAwareFooter();

  // # Period Hook
  const {
    startDateTime,
    endDateTime,
    selectedDateTime,
    selectedPeriod,
    isAllDay,
    isTimePickerTouched,
    setSelectedPeriod,
    setIsTimePickerTouched,
    handlePeriodPress: handlePeriodPressFromHook,
    handleAllDayChange: handleAllDayChangeFromHook,
    handlePickerDateChange,
    handlePickerTimeChange,
  } = useEventPeriod({
    startDate,
    startTime,
    endDate,
    endTime,
  });

  // # Todo Hook
  const {
    todos,
    openId,
    selectedTodoDateId,
    setOpenId,
    setSelectedTodoDateId,
    handleAddTodo: handleAddTodoFromHook,
    handleChangeTodo,
    handleCopyTodo,
    handleDeleteTodo,
    handleTodoDatePress: handleTodoDatePressFromHook,
    handleTodoDateChange,
    handleTodoOpenChange,
  } = useEventTodo();

  // # Option Hook
  const {
    repeat,
    notification,
    activeModal,
    iconBackgroundColor,
    currentSections,
    setActiveModal,
    handleOpenModal: handleOpenModalFromHook,
    handleCloseModal,
  } = useEventOption();

  // # 공통 상호작용 정리 함수
  const closeTodoInteraction = () => {
    setOpenId(null);
    setSelectedTodoDateId(null);
  };

  const closePeriodInteraction = () => {
    setSelectedPeriod(null);
    setIsTimePickerTouched(false);
  };

  const closeOptionInteraction = () => {
    setActiveModal(null);
  };

  const closeAllInteractions = () => {
    closeTodoInteraction();
    closePeriodInteraction();
    closeOptionInteraction();
  };

  // # Todo 외부 탭 감지
  const outsideTap = Gesture.Tap()
    .maxDistance(10)
    .runOnJS(true)
    .onEnd((_event, success) => {
      if (success) {
        setOpenId(null);
      }
    });

  // # Title 이벤트
  const handleTitleFocus = () => {
    closeAllInteractions();
  };

  // # Period 이벤트
  const handlePeriodPress = (period: 'start' | 'end') => {
    closeTodoInteraction();
    closeOptionInteraction();

    handlePeriodPressFromHook(period);
  };

  const handleAllDayChange = (value: boolean) => {
    closeTodoInteraction();
    closeOptionInteraction();

    handleAllDayChangeFromHook(value);
  };

  // # Todo 이벤트
  const handleAddTodo = () => {
    handleAddTodoFromHook();
    closeOptionInteraction();
  };

  const handleTodoDatePress = (id: number) => {
    closeOptionInteraction();
    closePeriodInteraction();

    handleTodoDatePressFromHook(id);
  };

  const handleTodoFocus = (id: number) => {
    if (openId !== id) {
      setOpenId(null);
    }

    setSelectedTodoDateId(null);
    closePeriodInteraction();
    closeOptionInteraction();
  };

  const handleTodoInteraction = (id: number) => {
    if (openId !== id) {
      setOpenId(null);
    }
  };

  // # Modal 이벤트
  const handleOpenModal = (modal: 'label' | 'repeat' | 'notification') => {
    closeTodoInteraction();
    closePeriodInteraction();

    handleOpenModalFromHook(modal);
  };

  // # 일정 생성 요청 데이터
  const buildCreateRequest = (): EventCreateRequest => {
    const recurrence = getRecurrenceSettings(repeat);

    const actionItems = todos
      .filter((todo) => todo.value.trim().length > 0)
      .map((todo) => {
        // 날짜가 지정된 실행 항목
        if (todo.date) {
          return {
            title: todo.value.trim(),
            itemType: 'TIMED_ACTION' as const,
            createdBy: 'USER' as const,
            occurrenceDate: formatApiDate(startDateTime),
            displayDate: formatApiDate(todo.date),
            displayTime: null,
            offsetDays: recurrence.isRecurring
              ? getOffsetDays(startDateTime, todo.date)
              : null,
          };
        }

        // 날짜가 지정되지 않은 준비 항목
        return {
          title: todo.value.trim(),
          itemType: 'UNTIMED_PREP' as const,
          createdBy: 'USER' as const,
          occurrenceDate: formatApiDate(startDateTime),
          displayDate: null,
          displayTime: null,
          offsetDays: null,
        };
      });

    return {
      eventTitle: title.trim(),
      description: memo.trim() || null,
      startDate: formatApiDate(startDateTime),
      startTime: isAllDay ? null : formatTime(startDateTime),
      endDate: formatApiDate(endDateTime),
      endTime: isAllDay ? null : formatTime(endDateTime),
      isAllDay,
      location: location.trim() || null,
      isRecurring: recurrence.isRecurring,
      recurrenceType: recurrence.recurrenceType,
      recurrenceInterval: recurrence.recurrenceInterval,
      labelId: null,
      actionItems:
        actionItems.length > 0
          ? {
              items: actionItems,
              feedbackLogs: [],
            }
          : null,
    };
  };

  // # CTA 저장 이벤트
  const handleCreateEvent = async () => {
    if (isCompletedRef.current || isSubmittingRef.current || createEventMutation.isPending) {
      return;
    }

    if (!title.trim()) {
      Alert.alert('일정 생성', '제목을 입력해 주세요.');
      return;
    }

    if (endDateTime.getTime() < startDateTime.getTime()) {
      Alert.alert('일정 생성', '종료 날짜와 시간을 확인해 주세요.');
      return;
    }

    isSubmittingRef.current = true;

    try {
      const request = buildCreateRequest();

      const response = await createEventMutation.mutateAsync(request);

      console.log('[C104] 일정 생성 성공:', response.eventId);

      // finally에서 풀지 않는다. 시트가 사라질 때까지 유지된다
      isCompletedRef.current = true;
      onCreated?.();
    } catch (error) {
      const message = error instanceof Error ? error.message : '일정 생성에 실패했습니다.';

      Alert.alert('일정 생성 실패', message);
    } finally {
      isSubmittingRef.current = false;
    }
  };

  // # Main UI
  return (
    <GestureDetector gesture={outsideTap}>
      <View style={styles.body}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          scrollEnabled={!isTimePickerTouched}
          keyboardShouldPersistTaps="always"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.contentInner}>
            {/* Title + Period + Picker */}
            <View style={styles.headerContent}>
              <View
                onLayout={(event) => {
                  const height = event.nativeEvent.layout.height;

                  setTitleHeight((previous) => (previous === height ? previous : height));
                }}
              >
                <Title
                  value={title}
                  onChangeText={setTitle}
                  onIconPress={() => handleOpenModal('label')}
                  iconBackgroundColor={iconBackgroundColor}
                  onFocus={handleTitleFocus}
                />
              </View>

              <View style={styles.periodContent}>
                <Period
                  startDate={formatDate(startDateTime)}
                  startTime={formatTime(startDateTime)}
                  endDate={formatDate(endDateTime)}
                  endTime={formatTime(endDateTime)}
                  selectedPeriod={selectedPeriod}
                  isAllDay={isAllDay}
                  onPeriodPress={handlePeriodPress}
                  onAllDayChange={handleAllDayChange}
                />

                {selectedPeriod && (
                  <View style={styles.picker}>
                    <Picker
                      key={selectedPeriod}
                      variant={isAllDay ? 'date' : 'dateTime'}
                      date={selectedDateTime}
                      onDateChange={handlePickerDateChange}
                      time={getTimeValue(selectedDateTime)}
                      onTimeChange={handlePickerTimeChange}
                      onTimeTouchStart={() => setIsTimePickerTouched(true)}
                      onTimeTouchEnd={() => setIsTimePickerTouched(false)}
                    />
                  </View>
                )}
              </View>
            </View>

            {/* ListLayer */}
            <View
              style={styles.listLayer}
              onLayout={(event) => {
                const top = event.nativeEvent.layout.y;

                setListLayerTop((previous) => (previous === top ? previous : top));
              }}
            >
              {/* 반복 / 알림 */}
              <Lists variant="default">
                <List
                  variant="modal"
                  icon={RotateCw}
                  placeholder="반복 없음"
                  value={repeat === '없음' ? '' : repeat}
                  onPress={() => handleOpenModal('repeat')}
                />

                <List
                  variant="modal"
                  icon={Bell}
                  placeholder="알림 없음"
                  value={notification === '없음' ? '' : notification}
                  onPress={() => handleOpenModal('notification')}
                />
              </Lists>

              {/* Todo */}
              <EventTodoSection
                todos={todos}
                openId={openId}
                selectedTodoDateId={selectedTodoDateId}
                startDateTime={startDateTime}
                endDateTime={endDateTime}
                onAddTodo={handleAddTodo}
                onChangeTodo={handleChangeTodo}
                onCopyTodo={handleCopyTodo}
                onDeleteTodo={handleDeleteTodo}
                onTodoDatePress={handleTodoDatePress}
                onTodoDateChange={handleTodoDateChange}
                onTodoFocus={handleTodoFocus}
                onTodoInteraction={handleTodoInteraction}
                onTodoOpenChange={handleTodoOpenChange}
              />

              {/* 위치 / URL / 메모 */}
              <Lists variant="background">
                <List
                  variant="input"
                  icon={MapPin}
                  placeholder="위치"
                  value={location}
                  onChangeText={setLocation}
                />

                <View style={styles.separator} />

                <List
                  variant="input"
                  icon={Link}
                  placeholder="URL"
                  value={url}
                  onChangeText={setUrl}
                />

                <View style={styles.separator} />

                <List
                  variant="input"
                  icon={FileText}
                  placeholder="메모"
                  value={memo}
                  onChangeText={setMemo}
                />
              </Lists>
            </View>

            {/* Option Layer */}
            {activeModal && (
              <View style={styles.optionLayer}>
                <Pressable
                  style={StyleSheet.absoluteFill}
                  onPress={handleCloseModal}
                  accessibilityRole="button"
                  accessibilityLabel="선택 메뉴 닫기"
                />

                <View
                  style={[
                    styles.optionPosition,
                    activeModal === 'label'
                      ? {
                          top: titleHeight,
                          alignItems: 'flex-start',
                        }
                      : {
                          top: listLayerTop,
                          alignItems: 'flex-end',
                        },
                  ]}
                  pointerEvents="box-none"
                >
                  <View style={styles.option}>
                    <Option sections={currentSections} />
                  </View>
                </View>
              </View>
            )}
          </View>
        </ScrollView>

        {/* CTA Footer */}
        <View
          ref={footerRef}
          onLayout={updateFooterPosition}
          style={[styles.footer, { transform: [{ translateY: -footerOffset }] }]}
        >
          {createEventMutation.isPending && <ActivityIndicator size="small" color="#1C1630" />}

          <View
            pointerEvents={createEventMutation.isPending ? 'none' : 'auto'}
            style={createEventMutation.isPending ? styles.disabledCTA : undefined}
          >
            {/* TODO: 일정 생성 시트의 CTA 버튼을 Plus에서 Check 아이콘으로 변경 */}
            <Button variant="cta" onPress={handleCreateEvent} />
          </View>
        </View>
      </View>
    </GestureDetector>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
  },

  body: {
    flex: 1,
    width: '100%',
  },

  container: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 16,
  },

  content: {
    paddingBottom: 32,
  },

  contentInner: {
    width: '100%',
  },

  headerContent: {
    gap: 32,
  },

  periodContent: {
    gap: 24,
  },

  picker: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
  },

  listLayer: {
    marginTop: 16,
    gap: 32,
  },

  separator: {
    height: 1,
    marginHorizontal: 16,
    backgroundColor: '#1C16300D',
  },

  optionLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 10,
    elevation: 10,
  },

  optionPosition: {
    position: 'absolute',
    left: 0,
    right: 0,
  },

  option: {
    width: POPOVER_WIDTH,
    borderRadius: 30,
    overflow: 'hidden',
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 32,
    paddingTop: 12,
    paddingBottom: 16,
  },

  disabledCTA: {
    opacity: 0.5,
  },
});