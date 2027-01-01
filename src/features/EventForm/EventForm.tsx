import { useImperativeHandle, useState, type Ref } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Bell, FileText, Link, MapPin, RotateCw } from 'lucide-react-native';

import Button from '@/components/Button/Button';
import Option from '@/components/Option/Option';

import type { LabelResponse } from '@/apis/labelType';
import { toDateKey } from '@/utils/date';

import type { EventFormHandle, EventFormValues } from './EventFormType';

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

import { formatDate, formatTime, getDaysBetween, getTimeValue } from './utils/date';

// # 상수 영역
const POPOVER_WIDTH = 219;

// # 타입 영역
type EventFormProps = {
  initialValues: EventFormValues;
  labels?: LabelResponse[];
  isSubmitting?: boolean;
  onSubmit: (values: EventFormValues) => void | Promise<void>;
  // 폼 밖에서 지금 입력값을 읽을 때 쓴다 (예: 닫기 전 변경 확인)
  ref?: Ref<EventFormHandle>;
  // 읽기 전용 (공휴일처럼 수정할 수 없는 일정). 내용만 보여 주고 입력·저장은 막는다
  readOnly?: boolean;
  // 시작일을 옮기면 날짜가 있는 할 일도 같은 날수만큼 옮긴다 (일반 일정 수정)
  moveTodosWithStartDate?: boolean;
};

// # Main component
export default function EventForm({
  initialValues,
  labels,
  isSubmitting = false,
  onSubmit,
  ref,
  readOnly = false,
  moveTodosWithStartDate = false,
}: EventFormProps) {
  // # 기본 입력 상태
  const [title, setTitle] = useState(initialValues.title);
  const [location, setLocation] = useState(initialValues.location);
  const [url, setUrl] = useState(initialValues.url);
  const [memo, setMemo] = useState(initialValues.memo);

  // # 레이아웃 상태
  const [titleHeight, setTitleHeight] = useState(0);
  const [listLayerTop, setListLayerTop] = useState(0);

  // # 키보드 위치에 따른 CTA Footer 이동
  const { footerRef, footerOffset, updateFooterPosition } = useKeyboardAwareFooter();

  // # Period Hook
  const {
    periodValues,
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
    startDate: initialValues.startDate,
    startTime: initialValues.startTime,
    endDate: initialValues.endDate,
    endTime: initialValues.endTime,
    isAllDay: initialValues.isAllDay,
  });

  // # 시작일 이동 날수 (할 일과 일정의 날짜 간격 유지)
  // 예: 일정 12/31, 할 일 12/31·12/30 → 일정을 12/30으로 옮기면 할 일은 12/30·12/29
  const todoDateShiftDays =
    moveTodosWithStartDate &&
    initialValues.startDate &&
    periodValues.startDate
      ? getDaysBetween(initialValues.startDate, periodValues.startDate)
      : 0;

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
  } = useEventTodo(initialValues.todos, todoDateShiftDays);

  // # Option Hook
  const {
    optionValues,
    repeat,
    notification,
    activeModal,
    iconBackgroundColor,
    currentSections,
    setActiveModal,
    handleOpenModal: handleOpenModalFromHook,
    handleCloseModal,
  } = useEventOption({
    initialValues,
    labels,
  });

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

  // # 폼 데이터 구성
  const getFormValues = (): EventFormValues => ({
    title,

    ...periodValues,
    ...optionValues,

    todos: todos.map((todo) => ({
      ...todo,
      date: todo.date ? toDateKey(todo.date) : null,
    })),

    location,
    url,
    memo,
  });

  useImperativeHandle(ref, () => ({
    getValues: getFormValues,
  }));

  // # CTA 이벤트
  const handleSubmit = () => {
    if (isSubmitting || readOnly) return;

    void onSubmit(getFormValues());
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
          {/* 읽기 전용이면 내용 터치를 모두 막는다 (스크롤은 ScrollView가 받아서 그대로 된다) */}
          <View style={styles.contentInner} pointerEvents={readOnly ? 'none' : 'auto'}>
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
                  editable={!readOnly}
                  onIconPress={readOnly ? undefined : () => handleOpenModal('label')}
                  iconBackgroundColor={iconBackgroundColor}
                  onFocus={handleTitleFocus}
                />
              </View>

              <View style={styles.periodContent}>
                <Period
                  startDate={periodValues.startDate ? formatDate(startDateTime) : '미정'}
                  startTime={periodValues.startTime ? formatTime(startDateTime) : ''}
                  endDate={periodValues.endDate ? formatDate(endDateTime) : '미정'}
                  endTime={periodValues.endTime ? formatTime(endDateTime) : ''}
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
                readOnly={readOnly}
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
                  editable={!readOnly}
                />

                <View style={styles.separator} />

                <List
                  variant="input"
                  icon={Link}
                  placeholder="URL"
                  value={url}
                  onChangeText={setUrl}
                  editable={!readOnly}
                />

                <View style={styles.separator} />

                <List
                  variant="input"
                  icon={FileText}
                  placeholder="메모"
                  value={memo}
                  onChangeText={setMemo}
                  editable={!readOnly}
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

        {/* CTA Footer. 읽기 전용이면 저장 버튼을 그리지 않는다 */}
        {!readOnly && (
          <View
            ref={footerRef}
            onLayout={updateFooterPosition}
            style={[styles.footer, { transform: [{ translateY: -footerOffset }] }]}
          >
            {isSubmitting && <ActivityIndicator size="small" color="#1C1630" />}

            <View
              pointerEvents={isSubmitting ? 'none' : 'auto'}
              style={isSubmitting ? styles.disabledCTA : undefined}
            >
              <Button variant="cta" icon="check" onPress={handleSubmit} />
            </View>
          </View>
        )}
      </View>
    </GestureDetector>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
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
