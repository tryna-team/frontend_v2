// # 프로필 시트 이미지
// Figma에서 받은 파일을 그대로 쓴다 (assets/images/profile)
export const profileAssets = {
  // 상단 카드(비로그인)의 아바타와 푸터 로고. Figma의 두 이미지는 같은 그림이라 하나로 쓴다
  logo: require('../../../assets/images/profile/tryna-logo.png'),
  // Icon/circle-question-mark. lucide 1.66의 같은 이름 아이콘은 물음표 곡선이 Figma와 달라 파일을 쓴다
  circleQuestionMark: require('../../../assets/images/profile/circle-question-mark.svg'),
  // logo/instargram, logo/youtube. lucide에는 브랜드 로고가 없다
  instagram: require('../../../assets/images/profile/instagram.svg'),
  youtube: require('../../../assets/images/profile/youtube.svg'),
};
