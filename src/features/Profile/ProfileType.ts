import type { ImageProps } from 'expo-image';
import type { LucideIcon } from 'lucide-react-native';

// # 누를 수 있는 것
export type ProfileMenuKey = 'feedback' | 'faq' | 'donate' | 'terms' | 'privacy';

export type ProfileSocialKey = 'instagram' | 'youtube';

/** 프로필 시트에서 누를 수 있는 항목. /setting/[page] 주소의 page로도 쓴다 */
export type ProfileAction = ProfileMenuKey | ProfileSocialKey;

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
