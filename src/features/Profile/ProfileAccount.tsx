import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

import { palette } from '@/theme/colors';
import { tempDesignValues } from '@/theme/tempDesignValues';

import { profileAssets } from './profileAssets';
import ProfileListItem from './ProfileListItem';
import ProfileSection from './ProfileSection';
import type { ProfileUser } from './ProfileType';

// # 상수 영역
const AVATAR_SIZE = tempDesignValues.profileListItem.avatarSize;

// Figma 문구의 줄바꿈 위치 그대로
const SIGNED_OUT_TITLE = '로그인하여 모든 데이터를\n동기화 해보세요!';

// # 타입 영역
type ProfileAccountProps = {
  /** 로그인한 사용자. null이면 로그인을 권하는 카드를 그린다 */
  user: ProfileUser | null;
  onPress?: () => void;
};

// # 함수 영역
// Figma _Leading(Style=Avarta only): 56 원형
function Avatar({ uri }: { uri?: string }) {
  if (!uri) {
    // TODO: 디자이너 확인. 프로필 사진이 없는 사용자의 기본 아바타 디자인이 Figma에 없어 회색 원으로 둔다
    return <View style={[styles.avatar, styles.avatarEmpty]} />;
  }

  return <Image source={{ uri }} style={styles.avatar} contentFit="cover" />;
}

// # Main component
// Figma 상단 카드(List1): 로그인 상태는 아바타 + 이름 + 이메일, 비로그인 상태는 로고 + 로그인 안내 문구
export default function ProfileAccount({ user, onPress }: ProfileAccountProps) {
  return (
    <ProfileSection>
      {user ? (
        <ProfileListItem
          leading={<Avatar uri={user.avatarUri} />}
          title={user.name}
          subtitle={user.email}
          // Figma에 긴 이름·이메일 처리가 없어 한 줄로 자른다
          numberOfLines={1}
          onPress={onPress}
        />
      ) : (
        <ProfileListItem
          leading={<Image source={profileAssets.logo} style={styles.avatar} contentFit="cover" />}
          title={SIGNED_OUT_TITLE}
          onPress={onPress}
        />
      )}
    </ProfileSection>
  );
}

// # 스타일 영역
const styles = StyleSheet.create({
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
  },

  avatarEmpty: {
    backgroundColor: palette.grey[100],
  },
});
