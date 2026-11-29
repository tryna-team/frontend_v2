import { Keyboard, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Event from '@/components/Event/Event';
import Toolbar from '@/components/Toolbar/Toolbar';
import { colors, palette } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

import SearchedBody from './SearchedBody';
import type {
  CalendarSearchProps,
  SearchResultGroup,
  SearchResultPressHandler,
} from './searchType';
import useEventSearch from './useEventSearch';

// # 상수 영역
// TODO(디자인 확인): Figma는 "Placeholder"로 비어 있어 v1 문구를 쓴다
const SEARCH_PLACEHOLDER = '일정을 검색하세요.';

// # 타입 영역
type ResultSectionProps = {
  group: SearchResultGroup;
  onPressResult: SearchResultPressHandler;
};

// # 함수 영역
// Figma Result: 날짜 헤더(Searched Body) + 그 날짜의 일정 카드(Event Borderless)
function ResultSection({ group, onPressResult }: ResultSectionProps) {
  return (
    <View style={styles.result}>
      <SearchedBody title={group.header} />

      {group.cards.map((card) => (
        <Event
          key={card.key}
          variant="borderless"
          {...card.content}
          onPress={() => onPressResult(card.eventId, card.date)}
        />
      ))}
    </View>
  );
}

// # Main component
// Figma Home/Montly Searching·Searched의 Search Content Layer.
// 캘린더 Header보다 위에 그려야 해서 ViewModeMenu처럼 Modal로 띄우고 safe area를 직접 읽는다
// - Searching: 검색어가 없으면 캘린더 위에 딤을 깔고 키보드를 올린다
// - Searched: 검색어가 있으면 흰 배경에 날짜별 결과를 보여준다
export default function CalendarSearch({ visible, onClose, onPressResult }: CalendarSearchProps) {
  const safeArea = useSafeAreaInsets();
  const { query, setQuery, hasKeyword, groups, isEmpty, isError, reset } = useEventSearch();

  // 다음에 열 때 빈 검색창으로 시작하도록 입력과 결과를 비운다
  const close = () => {
    Keyboard.dismiss();
    reset();
    onClose();
  };

  // v1처럼 검색창을 닫고 이동한다
  const pressResult: SearchResultPressHandler = (eventId, date) => {
    close();
    onPressResult?.(eventId, date);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={close}
    >
      <View style={[styles.layer, hasKeyword ? styles.searchedLayer : styles.searchingLayer]}>
        {/* Figma Header: 흰 배경 (상태바 영역 + Toolbar + 아래 여백) */}
        <View style={[styles.header, { paddingTop: safeArea.top }]}>
          <Toolbar
            variant="search"
            searchValue={query}
            onSearchChangeText={setQuery}
            searchPlaceholder={SEARCH_PLACEHOLDER}
            // 검색 버튼(키보드)을 누르면 키보드만 내린다. 검색은 입력하는 동안 이미 된다
            onSearchSubmit={Keyboard.dismiss}
            searchAutoFocus
            onSearchClose={close}
          />
        </View>

        {hasKeyword ? (
          // Figma Body
          <ScrollView
            style={styles.body}
            contentContainerStyle={[
              styles.bodyContent,
              { paddingBottom: spacing.padding.xsmall + safeArea.bottom },
            ]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            // iOS: 키보드에 가린 만큼 스크롤 여백을 늘려 마지막 결과까지 올릴 수 있게 한다
            automaticallyAdjustKeyboardInsets
          >
            {/* TODO(디자인 확인): 실패·결과 없음 화면이 Figma에 없어 v1 문구만 보여준다 */}
            {isError && (
              <Text style={styles.message}>검색에 실패했어요. 잠시 후 다시 시도해주세요.</Text>
            )}
            {isEmpty && <Text style={styles.message}>검색 결과가 없어요.</Text>}

            {groups.map((group) => (
              <ResultSection key={group.key} group={group} onPressResult={pressResult} />
            ))}
          </ScrollView>
        ) : (
          // 딤 영역. Figma에 누를 때 동작이 없어 키보드만 내린다
          <Pressable style={styles.body} onPress={Keyboard.dismiss} accessible={false} />
        )}
      </View>
    </Modal>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  layer: {
    flex: 1,
  },
  // Figma Searching: 캘린더를 덮는 딤 (base/grey/grey-opacity/grey-opacity-200)
  searchingLayer: {
    backgroundColor: palette.greyOpacity[200],
  },
  // Figma Searched: 캘린더를 가리는 흰 배경
  searchedLayer: {
    backgroundColor: colors.background.white,
  },
  header: {
    paddingBottom: spacing.padding.medium,
    backgroundColor: colors.background.white,
  },
  body: {
    flex: 1,
  },
  bodyContent: {
    paddingHorizontal: spacing.padding.medium,
    paddingTop: spacing.padding.xsmall,
    gap: spacing.gap.large, // 날짜 그룹 사이
  },
  result: {
    gap: spacing.gap.medium, // 날짜 헤더 ~ 카드, 카드 사이
  },
  message: {
    ...typography.default.body.medium,
    color: colors.text.additional,
    textAlign: 'center',
    paddingVertical: spacing.padding.xlarge,
  },
});
