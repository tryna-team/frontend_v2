import { FileCheck, FileLock, Gift, MessageCircleHeart } from 'lucide-react-native';

import { profileAssets } from './profileAssets';
import type { ProfileAction, ProfileMenuSection, ProfileSocialKey } from './ProfileType';

// # 메뉴 목록
// Figma 순서 그대로. 아이콘은 lucide 1.66과 모양이 같은 것은 lucide를 쓰고, 다른 것은 Figma 파일을 쓴다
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

// # 웹 링크
// 이용 약관과 개인정보 처리방침이 함께 있는 페이지
const TERMS_AND_PRIVACY_URL =
  'https://midi-pajama-81c.notion.site/Terms-and-Privacy-444b3471c73d80ff813ccb30ac113ef5';

// 누르면 빈 페이지 대신 웹 페이지를 여는 항목
export const PROFILE_LINKS: Partial<Record<ProfileAction, string>> = {
  terms: TERMS_AND_PRIVACY_URL,
  privacy: TERMS_AND_PRIVACY_URL,
};

// # SNS 이름 (푸터 아이콘)
const SOCIAL_TITLES: Partial<Record<string, string>> = {
  instagram: '인스타그램',
  youtube: '유튜브',
} satisfies Record<ProfileSocialKey, string>;

// # 함수 영역
// 빈 페이지에 보여줄 제목. 목록에 없는 주소면 undefined
export function getProfileActionTitle(action: string): string | undefined {
  const item = PROFILE_MENU_SECTIONS.flatMap((section) => section.items).find(
    ({ key }) => key === action,
  );

  return item?.title ?? SOCIAL_TITLES[action];
}
