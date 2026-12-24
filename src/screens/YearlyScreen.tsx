import { CalendarDays, Search, UserRound } from 'lucide-react-native';
import { useRef, useState } from 'react';

import { Layout } from '@/components/layout';
import Toolbar from '@/components/Toolbar/Toolbar';
import LabelSheet from '@/features/BottomSheet/LabelSheet';
import SettingSheet from '@/features/BottomSheet/SettingSheet';
import CalendarFooter from '@/features/Calendar/common/CalendarFooter';
import CalendarHeader from '@/features/Calendar/common/CalendarHeader';
import type { YearlyCalendarHandle } from '@/features/Calendar/CalendarType';
import CalendarSearch from '@/features/Calendar/search/CalendarSearch';
import type { SearchResultPressHandler } from '@/features/Calendar/search/searchType';
import YearlyCalendar from '@/features/Calendar/yearly/YearlyCalendar';
import type { ProfileAction } from '@/features/Profile/ProfileType';
import { useCalendarStore } from '@/stores';

// # 타입 영역
type YearlyScreenProps = {
  // 처음 맨 위에 보여 줄 해. 월간 화면에서 보던 달의 해를 넘긴다. 없으면 오늘이 속한 해다
  initialYear?: number;
  // 달을 누르면 부른다. 월간 화면으로 돌아가 그 달을 보여 줄 때 넘긴다
  onPressMonth?: (year: number, month: number) => void;
  // Footer "+". 일정 생성 시트를 연결할 때 넘긴다. 넘기지 않으면 눌러도 아무 일도 없다
  onPressCreate?: () => void;
  // 검색 결과 카드. 검색창을 닫은 뒤 일정 id와 회차 날짜를 넘긴다. 일정 상세로 이동할 때 넘긴다
  onPressSearchResult?: SearchResultPressHandler;
  // 프로필 시트의 항목을 누르면 부른다
  onPressSetting?: (action: ProfileAction) => void;
};

// # Main component
// Figma Home/Yearly·Yearly Scrolling. 연간 캘린더 화면
export default function YearlyScreen({
  initialYear,
  onPressMonth,
  onPressCreate,
  onPressSearchResult,
  onPressSetting,
}: YearlyScreenProps) {
  // 오늘. 자정이 지나거나 앱으로 돌아올 때 useTodaySync가 갱신한다
  const today = useCalendarStore((state) => state.today);
  const yearListRef = useRef<YearlyCalendarHandle>(null);
  // Toolbar의 캘린더 버튼으로 여는 캘린더(라벨) 시트
  const [isLabelSheetOpen, setIsLabelSheetOpen] = useState(false);
  // Toolbar의 검색 버튼으로 여는 검색창 (월간 화면과 같은 CalendarSearch)
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  // Toolbar의 사람 버튼으로 여는 프로필(설정) 시트
  const [isSettingSheetOpen, setIsSettingSheetOpen] = useState(false);

  // "오늘" 버튼. 오늘이 속한 해로 스크롤한다. 연간 화면에는 선택 표시가 없어 선택 날짜는 바꾸지 않는다
  const goToThisYear = () => {
    const [year] = today.split('-').map(Number);
    yearListRef.current?.scrollToYear(year);
  };

  return (
    <>
      <Layout
        toolbar={
          <Toolbar
            trailingButtons={[
              { icon: Search, onPress: () => setIsSearchOpen(true), accessibilityLabel: '검색' },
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
        headerAccessory={<CalendarHeader calendar="yearly" />}
        footer={<CalendarFooter onPressToday={goToThisYear} onPressCreate={onPressCreate} />}
      >
        {(mainArea) => (
          <YearlyCalendar
            ref={yearListRef}
            mainArea={mainArea}
            today={today}
            initialYear={initialYear}
            onPressMonth={onPressMonth}
          />
        )}
      </Layout>

      {/* 검색 버튼으로 여는 검색창. 캘린더 위를 덮는 RN Modal이라 Layout 밖에 둔다 */}
      <CalendarSearch
        visible={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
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
