import { Fragment } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { Image } from 'expo-image';

import Separator from '@/components/Material/Separator';
import { colors } from '@/theme/colors';
import { tempDesignValues } from '@/theme/tempDesignValues';

import ProfileFooter from './ProfileFooter';
import ProfileListItem from './ProfileListItem';
import ProfileSection from './ProfileSection';
import { PROFILE_MENU_SECTIONS } from './profileMenu';
import type { ProfileAction, ProfileMenuIcon } from './ProfileType';

// # 상수 영역
const CONTENT = tempDesignValues.profileContent;
const LIST_ITEM = tempDesignValues.profileListItem;

// # 타입 영역
type ProfileContentProps = {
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
// Figma Profile Signouted(8068:27475)의 시트 안 내용: 지원·후원·정보 섹션 + 푸터
// 로그인 기능이 빠져서 상단 계정 카드(로그인 안내·이름·이메일)는 만들지 않았다
export default function ProfileContent({ onPressAction }: ProfileContentProps) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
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
