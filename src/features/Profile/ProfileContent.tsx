import { Fragment } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Image } from 'expo-image';

import Separator from '@/components/Material/Separator';
import { colors } from '@/theme/colors';
import { tempDesignValues } from '@/theme/tempDesignValues';

import ProfileAccount from './ProfileAccount';
import ProfileFooter from './ProfileFooter';
import ProfileListItem from './ProfileListItem';
import ProfileSection from './ProfileSection';
import { PROFILE_MENU_SECTIONS } from './profileMenu';
import type { ProfileAction, ProfileMenuIcon, ProfileUser } from './ProfileType';

// # 상수 영역
const CONTENT = tempDesignValues.profileContent;
const LIST_ITEM = tempDesignValues.profileListItem;

// # 타입 영역
type ProfileContentProps = {
  /** 로그인한 사용자. null이면 상단 카드가 로그인 안내로 바뀐다 */
  user: ProfileUser | null;
  /** 누른 항목을 알린다. 화면 이동·링크 열기는 부르는 쪽에서 정한다 */
  onPressAction?: (action: ProfileAction) => void;
};

// # 함수 영역
// Figma _Leading(Style=Icon only): 24 아이콘, Icon/Additional 색, 선 굵기 1.5
function MenuIcon({ icon }: { icon: ProfileMenuIcon }) {
  if (icon.kind === 'image') {
    return <Image source={icon.source} style={styles.menuIcon} contentFit="contain" />;
  }

  const Icon = icon.component;

  return (
    <Icon
      size={LIST_ITEM.iconSize}
      color={colors.icon.additional}
      strokeWidth={LIST_ITEM.iconStrokeWidth}
    />
  );
}

// # Main component
// Figma Profile Signined(6554:172964)·Profile Signouted(7002:127836)의 시트 안 내용
// (상단 계정 카드 + 지원·후원·정보 섹션 + 푸터). 시트 틀과 헤더는 들어 있지 않다
//
// TODO: [안건2] 시트 구현 방식(기존 Sheet에 추가 / 별도 컴포넌트)이 정해지면 그 시트 안에 이 컴포넌트를 넣는다
// - 시트: 손잡이 없음 (Figma Sheet의 Grabbar=False)
// - 헤더(Toolbars - Top, 높이 64): 왼쪽 X + 가운데 제목 "프로필". 뒤로가기 버전(7086:135500)은 X 대신 <
// - Figma처럼 헤더가 내용 위에 겹치고 내용이 헤더 밑으로 스크롤되면, 위 여백을 92로 바꾼다
//   (tempDesignValues.profileContent.paddingTop 주석 참고)
// - 아래 여백(paddingBottom)은 시트가 홈 인디케이터 영역을 따로 비우는지 보고 다시 맞춘다
// - 지금은 이 화면을 여는 곳이 없다. 홈 화면 프로필 버튼과의 연결, user(authStore) 연결은 시트가 정해진 뒤 한다
export default function ProfileContent({ user, onPressAction }: ProfileContentProps) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <ProfileAccount user={user} onPress={() => onPressAction?.(user ? 'account' : 'login')} />

      {PROFILE_MENU_SECTIONS.map((section) => (
        <ProfileSection key={section.key} title={section.title}>
          {section.items.map((item, index) => (
            <Fragment key={item.key}>
              {index > 0 && <Separator inset={tempDesignValues.profileSection.separatorInset} />}

              <ProfileListItem
                leading={<MenuIcon icon={item.icon} />}
                title={item.title}
                onPress={() => onPressAction?.(item.key)}
              />
            </Fragment>
          ))}
        </ProfileSection>
      ))}

      <ProfileFooter onPressSocial={onPressAction} />
    </ScrollView>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  content: {
    paddingTop: CONTENT.paddingTop,
    paddingBottom: CONTENT.paddingBottom,
    paddingHorizontal: CONTENT.paddingHorizontal,
    gap: CONTENT.sectionGap,
  },

  menuIcon: {
    width: LIST_ITEM.iconSize,
    height: LIST_ITEM.iconSize,
  },
});
