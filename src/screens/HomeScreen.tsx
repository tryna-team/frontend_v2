import {
  CalendarDays,
  ChevronLeft,
  Search,
  SquareText,
  StretchHorizontal,
  UserRound,
} from 'lucide-react-native';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Button } from 'react-native';

import { Layout } from '@/components/layout';
import Toolbar from '@/components/Toolbar/Toolbar';
import LabelSheet from '@/features/BottomSheet/LabelSheet';
import SettingSheet from '@/features/BottomSheet/SettingSheet';
import CalendarFooter from '@/features/Calendar/common/CalendarFooter';
import CalendarHeader from '@/features/Calendar/common/CalendarHeader';
import MonthlyCalendar from '@/features/Calendar/monthly/MonthlyCalendar';
import ViewModeMenu from '@/features/Calendar/monthly/ViewModeMenu';
import CalendarSearch from '@/features/Calendar/search/CalendarSearch';
import type { SearchResultPressHandler } from '@/features/Calendar/search/searchType';
import { useCalendarLabels } from '@/features/Calendar/useCalendarLabels';
import { useCalendarPageState } from '@/features/Calendar/useCalendarPageState';
import type { ProfileAction } from '@/features/Profile/ProfileType';
import { useMonthlyCalendarEvents } from '@/hooks/useCalendarQueries';
import { useCalendarStore } from '@/stores';

// # 타입 영역
type HomeScreenProps = {
  // 연간 화면에서 고른 달('YYYY-MM'). 값이 들어오면 그 달로 옮기고 onTargetMonthShown을 부른다
  targetMonth?: string;
  // 그 달로 옮긴 뒤 부른다. 값을 비워야 다음에 같은 달을 다시 골라도 옮겨진다
  onTargetMonthShown?: () => void;
  // 날짜 칸. 누른 날짜를 선택한 뒤 부른다. 데일리 화면으로 이동할 때 넘긴다
  onPressDate?: (date: string) => void;
  // Toolbar의 연도 버튼. 보고 있는 달의 해를 넘긴다. 연간 화면으로 이동할 때 넘긴다
  onPressYear?: (year: number) => void;
  // Footer "+". 일정 생성 시트를 연결할 때 넘긴다. 넘기지 않으면 눌러도 아무 일도 없다
  onPressCreate?: () => void;
  // 프로필 시트의 항목을 누르면 부른다
  onPressSetting?: (action: ProfileAction) => void;
  // 검색 결과 카드. 검색창을 닫은 뒤 일정 id와 회차 날짜를 넘긴다. 일정 상세로 이동할 때 넘긴다
  onPressSearchResult?: SearchResultPressHandler;
};

// # Main component
// Figma Home/Montly (Compact·Scrolling·Menu·Detail). 월간 캘린더 화면
export default function HomeScreen({
  targetMonth,
  onTargetMonthShown,
  onPressDate,
  onPressYear,
  onPressCreate,
  onPressSetting,
  onPressSearchResult,
}: HomeScreenProps) {
  const {
    today,
    selectedDate,
    viewMode,
    visibleMonth,
    isViewModeMenuOpen,
    isSearchOpen,
    monthListRef,
    selectDate,
    changeVisibleMonth,
    openViewModeMenu,
    closeViewModeMenu,
    openSearch,
    closeSearch,
    changeViewMode,
    goToToday,
    showMonth,
  } = useCalendarPageState();

  // Toolbar의 캘린더 버튼으로 여는 캘린더(라벨) 시트
  const [isLabelSheetOpen, setIsLabelSheetOpen] = useState(false);
  // Toolbar의 사람 버튼으로 여는 프로필(설정) 시트
  const [isSettingSheetOpen, setIsSettingSheetOpen] = useState(false);

  // 보이는 달 기준 앞뒤 1개월의 일정 조회
  const {
    eventDaysByMonth,
    isError,
    isFetching,
    refetch,
  } = useMonthlyCalendarEvents(
    visibleMonth.year,
    visibleMonth.month,
    selectedDate ?? today,
  );

  // 일정 블록의 라벨 색과, 라벨 시트에서 숨긴 라벨 (숨긴 라벨의 일정은 그리지 않는다)
  const {
    labels,
    isError: isLabelError,
    isFetching: isLabelFetching,
    refetch: refetchLabels,
  } = useCalendarLabels();

  // 일정·라벨 목록 중 하나라도 불러오지 못하면 조회 오류 안내를 띄운다. 다시 시도는 실패한 쪽만 다시 불러온다
  const hasLoadError = isError || isLabelError;
  const isRetrying = isFetching || isLabelFetching;
  const retryLoad = () => {
    if (isError) void refetch();
    if (isLabelError) void refetchLabels();
  };

  // 날짜 칸을 누르면 그 날짜를 선택하고, 넘겨받은 동작(데일리 화면 이동)을 이어서 한다
  const pressDate = (date: string) => {
    selectDate(date);
    onPressDate?.(date);
  };

  // 다른 화면(데일리)에서 선택 날짜를 다른 달로 바꾸고 돌아오면 그 달로 옮긴다.
  // 이 화면은 스택에 남아 있어 보던 달이 그대로라, 툴바의 "<N월"과 선택 표시가 어긋나기 때문이다.
  // 버튼, iOS 밀어서 뒤로가기, Android 뒤로가기 모두 이 화면이 다시 보이는 것으로 처리한다
  // 포커스 효과 안에서는 렌더링 때 값이 아니라 지금 값을 봐야 해서 ref와 store에서 읽는다
  const visibleMonthRef = useRef(visibleMonth);
  const dateWhenLeftRef = useRef<string | null>(null);

  useEffect(() => {
    visibleMonthRef.current = visibleMonth;
  }, [visibleMonth]);

  useFocusEffect(
    useCallback(() => {
      const currentDate = useCalendarStore.getState().selectedDate;
      const dateWhenLeft = dateWhenLeftRef.current;

      // 처음 열 때와 선택 날짜가 그대로일 때(연간 화면에서 돌아올 때 등)는 보던 자리를 유지한다
      if (dateWhenLeft && currentDate !== dateWhenLeft) {
        const [year, month] = currentDate.split('-').map(Number);
        const visible = visibleMonthRef.current;

        if (year !== visible.year || month !== visible.month) {
          showMonth(year, month);
        }
      }

      // 화면을 떠날 때의 선택 날짜. 날짜 칸을 눌러 떠날 때는 누른 날짜가 들어 있다
      return () => {
        dateWhenLeftRef.current = useCalendarStore.getState().selectedDate;
      };
    }, [showMonth]),
  );

  // 연간 화면에서 고른 달로 옮긴다
  useEffect(() => {
    if (!targetMonth) return;

    const [year, month] = targetMonth.split('-').map(Number);
    showMonth(year, month);
    onTargetMonthShown?.();
  }, [targetMonth, showMonth, onTargetMonthShown]);

  return (
    <>
      <Layout
        toolbar={
          <Toolbar
            leadingIcon={ChevronLeft}
            leadingLabel={String(visibleMonth.year)}
            leadingAccessibilityLabel={`${visibleMonth.year}년 연간 캘린더`}
            leadingOnPress={() => onPressYear?.(visibleMonth.year)}
            trailingButtons={[
              {
                // 보기 방식 메뉴 항목과 같은 아이콘이다 (컴팩트·상세형)
                icon: viewMode === 'summary' ? StretchHorizontal : SquareText,
                onPress: openViewModeMenu,
                accessibilityLabel: '보기 방식 선택',
              },
              { icon: Search, onPress: openSearch, accessibilityLabel: '검색' },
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
          <View>
            <CalendarHeader month={visibleMonth.month} />

            {/* TODO: 디자인 확정 후 조회 오류 UI 교체 */}
            {hasLoadError && (
              <View>
                <Text>일부 일정 데이터를 불러오지 못했습니다.</Text>
                <Button
                  title={isRetrying ? '조회 중...' : '다시 시도'}
                  disabled={isRetrying}
                  onPress={retryLoad}
                />
              </View>
            )}
          </View>
        }
        footer={
          <CalendarFooter
            onPressToday={goToToday}
            onPressCreate={onPressCreate}
          />
        }
      >
        {(mainArea) => (
          <MonthlyCalendar
            ref={monthListRef}
            mainArea={mainArea}
            viewMode={viewMode}
            today={today}
            selectedDate={selectedDate}
            eventDaysByMonth={eventDaysByMonth}
            labels={labels}
            onSelectDate={pressDate}
            onVisibleMonthChange={changeVisibleMonth}
          />
        )}
      </Layout>

      {/* Toolbar 위에 겹쳐 띄우는 메뉴. RN Modal이라 Layout 밖에 둔다 */}
      <ViewModeMenu
        visible={isViewModeMenuOpen}
        viewMode={viewMode}
        onSelect={changeViewMode}
        onClose={closeViewModeMenu}
      />

      {/* 검색 버튼으로 여는 검색창. 캘린더 위를 덮는 RN Modal이라 Layout 밖에 둔다 */}
      <CalendarSearch
        visible={isSearchOpen}
        onClose={closeSearch}
        onPressResult={onPressSearchResult}
      />

      {isLabelSheetOpen && <LabelSheet onClose={() => setIsLabelSheetOpen(false)} />}

      {isSettingSheetOpen && (
        <SettingSheet
          onClose={() => setIsSettingSheetOpen(false)}
          onPressAction={onPressSetting}
        />
      )}
    </>
  );
}