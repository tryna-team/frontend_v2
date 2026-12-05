import type { ImageProps } from 'expo-image';
import type { LucideIcon } from 'lucide-react-native';

// # 사용자
/**
 * 로그인한 사용자 정보 (상단 카드)
 * TODO: authStore에는 이름·이메일·프로필 사진이 없다. 사용자 정보 API 연동 때 채우는 곳을 정한다
 */
export type ProfileUser = {
  name: string;
  email: string;
  /** 프로필 사진 주소. 없으면 기본 원을 그린다 */
  avatarUri?: string;
};

// # 누를 수 있는 것
export type ProfileMenuKey = 'feedback' | 'faq' | 'donate' | 'terms' | 'privacy';

export type ProfileSocialKey = 'instagram' | 'youtube';

/**
 * 프로필 시트에서 누를 수 있는 항목
 * - account: 로그인 상태의 상단 카드
 * - login: 비로그인 상태의 상단 카드
 */
export type ProfileAction = 'account' | 'login' | ProfileMenuKey | ProfileSocialKey;

// # 메뉴
/**
 * 메뉴 왼쪽 아이콘
 * - lucide: lucide에 Figma와 같은 모양의 아이콘이 있을 때
 * - image: 같은 모양이 없어 Figma에서 받은 파일을 그대로 쓸 때
 */
export type ProfileMenuIcon =
  { kind: 'lucide'; component: LucideIcon } | { kind: 'image'; source: ImageProps['source'] };

export type ProfileMenuItem = {
  key: ProfileMenuKey;
  title: string;
  icon: ProfileMenuIcon;
};

export type ProfileMenuSection = {
  key: 'support' | 'donation' | 'info';
  title: string;
  items: ProfileMenuItem[];
};
