import { FileCheck, FileLock, Gift, MessageCircleHeart } from 'lucide-react-native';

import { profileAssets } from './profileAssets';
import type { ProfileMenuSection } from './ProfileType';

// # 메뉴 목록
// Figma 순서 그대로. 아이콘은 lucide 1.66과 모양이 같은 것은 lucide를 쓰고, 다른 것은 Figma 파일을 쓴다
// TODO: 항목별로 이동할 곳(웹 링크·화면)이 정해지면 ProfileContent의 onPressAction을 받는 쪽에서 연결
export const PROFILE_MENU_SECTIONS: ProfileMenuSection[] = [
  {
    key: 'support',
    title: '지원',
    items: [
      {
        key: 'feedback',
        title: '피드백',
        icon: { kind: 'lucide', component: MessageCircleHeart },
      },
      {
        key: 'faq',
        title: '자주 묻는 질문',
        icon: { kind: 'image', source: profileAssets.circleQuestionMark },
      },
    ],
  },
  {
    key: 'donation',
    title: 'trying to donate',
    items: [
      {
        key: 'donate',
        title: '후원하기',
        icon: { kind: 'lucide', component: Gift },
      },
    ],
  },
  {
    key: 'info',
    title: '정보',
    items: [
      {
        key: 'terms',
        title: '이용 약관',
        icon: { kind: 'lucide', component: FileCheck },
      },
      {
        key: 'privacy',
        title: '개인정보 처리방침',
        icon: { kind: 'lucide', component: FileLock },
      },
    ],
  },
];
