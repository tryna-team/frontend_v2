import { CalendarDays, ChevronLeft, Search, UserRound } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Alert, Button, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { EventActionItem } from '@/apis/actionItemType';
import type { EventDetailResponse, EventScope } from '@/apis/eventType';
import Event from '@/components/Event/Event';
import { Layout } from '@/components/layout';
import Toolbar from '@/components/Toolbar/Toolbar';
import LabelSheet from '@/features/BottomSheet/LabelSheet';
import SettingSheet from '@/features/BottomSheet/SettingSheet';
import CalendarFooter from '@/features/Calendar/common/CalendarFooter';
import { compareEvents } from '@/features/Calendar/utils/eventOrder';
import EventMenu from '@/features/Daily/EventMenu';
import { toEventListItems, toEventMeta } from '@/features/Daily/toEventProps';
import WeekStrip from '@/features/Daily/WeekStrip';
import type { ProfileAction } from '@/features/Profile/ProfileType';
import { useEventsActionItems, useUpdateActionItemStatus } from '@/hooks/useActionItemQueries';
import { useDateEvents } from '@/hooks/useCalendarQueries';
import { useCreateEvent, useDeleteEvent } from '@/hooks/useEventMutations';
import { useEventDetail } from '@/hooks/useEventQueries';
import { useCalendarStore } from '@/stores';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { parseDateKey } from '@/utils/date';

// # 타입 영역
type DailyScreenProps = {
  // Toolbar "<N월". 월간 화면으로 돌아갈 때 넘긴다
  onPressBack?: () => void;

  // 일정 ID와 해당 회차의 시작 날짜를 상세 화면으로 전달한다
  onPressEvent?: (
    eventId: number,
    occurrenceDate: string,
  ) => void;

  // Footer "+". 일정 생성 시트를 연결할 때 넘긴다
  onPressCreate?: () => void;

  // 프로필 시트의 항목을 누르면 부른다
  onPressSetting?: (action: ProfileAction) => void;
};

// # 상수 영역
// 공휴일은 사용자 일정이 아니라 준비/실행 항목을 조회하지 않는다
const NO_ACTION_ITEM_SOURCE = 'HOLIDAY';

// 길게 누르기(삭제·복제 메뉴)를 막는 일정 출처.
// 서버가 공휴일·외부 캘린더 일정의 수정(C107)과 삭제(C106)를 받지 않는다
// 공휴일은 누르면 읽기 전용 상세 시트가 열린다
const NO_MENU_SOURCES = ['HOLIDAY', 'EXTERNAL_CALENDAR'];

// 눌러도 상세 시트를 열지 않는 일정 출처
// TODO: 외부 캘린더 일정 정책 결정 후 수정 (상세 조회, 복제 허용 여부 등)
const NO_DETAIL_SOURCES = ['EXTERNAL_CALENDAR'];

// # Main component
// Figma Home/Weekly-Today·Another.
// 선택 날짜의 일정 목록 (B103) + 일정별 준비/실행 항목 (F103)
export default function DailyScreen({
  onPressBack,
  onPressEvent,
  onPressCreate,
  onPressSetting,
}: DailyScreenProps) {
  const today = useCalendarStore((state) => state.today);
  const selectedDate = useCalendarStore((state) => state.selectedDate);
  const selectDate = useCalendarStore((state) => state.selectDate);
  const goToToday = useCalendarStore((state) => state.goToToday);

  const [isLabelSheetOpen, setIsLabelSheetOpen] = useState(false);

  // Toolbar의 사람 버튼으로 여는 프로필(설정) 시트
  const [isSettingSheetOpen, setIsSettingSheetOpen] = useState(false);

  // 길게 누른 일정과 누른 위치.
  // 반복 여부는 목록 응답에 없어서 상세 조회로 받는다
  // occurrenceDate: 길게 누른 회차의 시작 날짜 (목록 응답의 startDate).
  // 여러 날 일정은 걸친 날짜마다 목록에 나와서, 보고 있는 날짜(selectedDate)가 회차 시작일과 다를 수 있다
  const [menuTarget, setMenuTarget] = useState<{
    eventId: number;
    occurrenceDate: string;
    anchorY: number;
  } | null>(null);

  const { data: menuEvent } = useEventDetail(
    menuTarget?.eventId ?? null,
  );

  const { mutateAsync: deleteEvent } = useDeleteEvent();
  const { mutate: createEvent } = useCreateEvent();

  const {
    data,
    isPending,
    isError,
    refetch,
    isFetching,
  } = useDateEvents(selectedDate);

  // 월간 캘린더와 같은 순서: 여러 날 → 하루종일 → 시간 미정 → 시간 순
  const events = [...(data?.events ?? [])].sort(compareEvents);

  const { itemsByEventId } = useEventsActionItems(
    events
      .filter((event) => event.sourceType !== NO_ACTION_ITEM_SOURCE)
      .map((event) => event.eventId),
    selectedDate,
  );

  const { mutate: updateStatus } = useUpdateActionItemStatus();

  // 체크 토글: 완료 ↔ 미완료
  const toggleItem = (item: EventActionItem) => {
    updateStatus({
      actionItemId: item.actionItemId,
      request: {
        occurrenceDate: item.occurrenceDate ?? undefined,
        actionItemStatus:
          item.actionItemStatus === 'COMPLETED'
            ? 'PENDING'
            : 'COMPLETED',
      },
    });
  };

  // cascade는 MVP에서 true만 허용 (연결된 준비/실행 항목도 같이 삭제)
  // 반복 일정이면 서버가 occurrenceDate에 회차가 시작하는지 검사한다. 시작일이 아니면 400이라 회차 시작일을 넘긴다
  // 호출마다 실패를 따로 받으려고 mutateAsync를 쓴다
  // (mutate에 넘긴 onError는 연속 호출 시 마지막 호출에서만 실행된다)
  const removeEvent = async (
    eventId: number,
    occurrenceDate: string,
    deleteScope: EventScope,
  ) => {
    try {
      await deleteEvent({
        eventId,
        request: {
          deleteScope,
          cascade: true,
          occurrenceDate,
        },
      });
    } catch (error) {
      // TODO: 디자인 확정 후 삭제 실패 UI 교체
      Alert.alert(
        '일정 삭제 실패',
        error instanceof Error ? error.message : '일정 삭제에 실패했습니다.',
      );
    }
  };

  // 복제 API가 없어서 상세 내용으로 새 일정을 만든다
  // TODO: 준비/실행 항목까지 복제할지 기획 확인
  const copyEvent = (event: EventDetailResponse) => {
    createEvent({
      eventTitle: event.eventTitle,
      description: event.description,
      startDate: event.startDate,
      startTime: event.startTime,
      endDate: event.endDate,
      endTime: event.endTime,
      isAllDay: event.isAllDay,
      location: event.location,
      isRecurring: event.isRecurring,
      recurrenceType: event.recurrenceType,
      recurrenceInterval: event.recurrenceInterval,
      recurrenceEndDate: event.recurrenceEndDate,
      labelId: event.labelId,
      eventType: event.eventType,
    });
  };

  const month = parseDateKey(selectedDate).getMonth() + 1;

  return (
    <>
      <Layout
        // TODO: 검색 버튼은 이동할 화면이 생기면 연결한다
        toolbar={
          <Toolbar
            leadingIcon={ChevronLeft}
            leadingLabel={`${month}월`}
            leadingAccessibilityLabel={`${month}월 월간 캘린더`}
            leadingOnPress={onPressBack}
            trailingButtons={[
              {
                icon: Search,
                accessibilityLabel: '검색',
              },
              {
                icon: CalendarDays,
                onPress: () => setIsLabelSheetOpen(true),
                accessibilityLabel: '캘린더',
              },
              {
                icon: UserRound,
                onPress: () => setIsSettingSheetOpen(true),
                accessibilityLabel: '프로필',
              },
            ]}
          />
        }
        headerAccessory={
          <WeekStrip
            selectedDate={selectedDate}
            today={today}
            onSelectDate={selectDate}
          />
        }
        footer={
          <CalendarFooter
            onPressToday={goToToday}
            onPressCreate={onPressCreate}
          />
        }
      >
        {(mainArea) => (
          <ScrollView {...mainArea.scrollProps}>
            <View style={styles.list}>
              {isPending && (
                <ActivityIndicator style={styles.status} />
              )}

              {/* TODO: 디자인 확정 후 조회 오류 UI 교체 */}
              {isError && (
                <View style={styles.status}>
                  <Text style={styles.message}>
                    일정을 불러오지 못했어요.
                  </Text>

                  <Button
                    title={isFetching ? '조회 중...' : '다시 시도'}
                    disabled={isFetching}
                    onPress={() => void refetch()}
                  />
                </View>
              )}

              {/* B106 빈 상태.
                  TODO: 디자인 확정 후 버튼 추가 */}
              {data && events.length === 0 && (
                <Text style={[styles.status, styles.message]}>
                  아직 표시할 일정이 없어요.{'\n'}
                  {'"금요일 3시 팀플 회의"'}처럼 직접 일정을 추가해보세요.
                </Text>
              )}

              {events.map((event) => {
                const actionItems =
                  itemsByEventId[event.eventId] ?? [];

                const items = toEventListItems(
                  actionItems,
                  selectedDate,
                  toggleItem,
                );

                const canOpenDetail = !NO_DETAIL_SOURCES.includes(
                  event.sourceType,
                );

                const canOpenMenu = !NO_MENU_SOURCES.includes(
                  event.sourceType,
                );

                return (
                  <Event
                    key={event.eventId}
                    meta={toEventMeta(event)}
                    title={{ title: event.title }}
                    items={items}
                    onPress={
                      canOpenDetail
                        ? () =>
                            onPressEvent?.(
                              event.eventId,
                              event.startDate,
                            )
                        : undefined
                    }
                    onLongPress={
                      !canOpenMenu
                        ? undefined
                        : (pressEvent) =>
                            setMenuTarget({
                              eventId: event.eventId,
                              occurrenceDate: event.startDate,
                              anchorY: pressEvent?.nativeEvent.pageY ?? 0,
                            })
                    }
                  />
                );
              })}
            </View>
          </ScrollView>
        )}
      </Layout>

      <EventMenu
        event={
          menuTarget && menuEvent?.eventId === menuTarget.eventId
            ? menuEvent
            : null
        }
        anchorY={menuTarget?.anchorY ?? 0}
        onDelete={(scope) => {
          if (menuTarget) {
            void removeEvent(menuTarget.eventId, menuTarget.occurrenceDate, scope);
          }
        }}
        onCopy={() => menuEvent && copyEvent(menuEvent)}
        onClose={() => setMenuTarget(null)}
      />

      {isLabelSheetOpen && (
        <LabelSheet
          onClose={() => setIsLabelSheetOpen(false)}
        />
      )}

      {isSettingSheetOpen && (
        <SettingSheet
          onClose={() => setIsSettingSheetOpen(false)}
          onPressAction={onPressSetting}
        />
      )}
    </>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  // Figma 일정 목록: 바깥 여백 8, 일정 사이 8
  list: {
    padding: spacing.padding.xsmall,
    gap: spacing.gap.small,
  },

  status: {
    paddingVertical: spacing.padding.xlarge,
    alignItems: 'center',
    gap: spacing.gap.small,
  },

  message: {
    ...typography.default.body.medium,
    color: colors.text.additional,
    textAlign: 'center',
  },
});