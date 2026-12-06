import { Text, View, Button, StyleSheet, ScrollView } from 'react-native';
import { router } from 'expo-router';

import { useCalendarStore } from '@/stores';
import { useDateEvents } from '@/hooks/useCalendarQueries';

// # Main component
export default function DailyScreen() {
  // 캘린더(/home)에서 누른 날짜
  const selectedDate = useCalendarStore((state) => state.selectedDate);

  // # 날짜별 일정 조회 (B103)
  const {
    data,
    isPending,
    isError,
    error,
  } = useDateEvents(selectedDate);

  // # 일정 상세 화면 이동
  const handleEventPress = (eventId: number) => {
    router.push({
      pathname: '/event/[eventId]',
      params: { eventId: String(eventId) },
    });
  };

  return (
    <View style={styles.container}>
      <Text>Daily Screen</Text>
      <Text>Selected Date: {selectedDate}</Text>

      {/* TODO: Daily UI 구현 완료 후 실제 일정 목록 컴포넌트에 연결 */}
      {isPending && <Text>일정 조회 중...</Text>}

      {isError && (
        <Text>일정 조회 실패: {error?.message}</Text>
      )}

      {data && (
        <>
          <Text>일정 개수: {data.eventCount}</Text>

          <ScrollView style={styles.eventList}>
            {data.events.length === 0 && (
              <Text>등록된 일정이 없습니다.</Text>
            )}

            {data.events.map((event) => (
              <View
                key={event.eventId}
                style={styles.eventItem}
              >
                <Text>일정 ID: {event.eventId}</Text>
                <Text>제목: {event.title}</Text>
                <Text>
                  시작: {event.startDate} {event.startTime}
                </Text>
                <Text>
                  종료: {event.endDate} {event.endTime}
                </Text>
                <Text>
                  종일: {event.isAllDay ? 'O' : 'X'}
                </Text>
                <Text>장소: {event.location ?? '-'}</Text>

                <Button
                  title="Event"
                  onPress={() => handleEventPress(event.eventId)}
                />
              </View>
            ))}
          </ScrollView>
        </>
      )}

      <Button
        title="Back (home)"
        onPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            // 현재는 임시로 홈으로 이동하도록 설정
            router.replace('/home');
          }
        }}
      />
    </View>
  );
}

// # style 영역
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    padding: 16,
  },
  eventList: {
    width: '100%',
    flexGrow: 0,
  },
  eventItem: {
    gap: 4,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderRadius: 8,
  },
});