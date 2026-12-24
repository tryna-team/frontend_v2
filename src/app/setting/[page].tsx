import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';

import { Layout } from '@/components/layout';
import Toolbar from '@/components/Toolbar/Toolbar';
import { getProfileActionTitle } from '@/features/Profile/profileMenu';

// # Main component
// 프로필 시트의 항목을 누르면 오는 빈 페이지 (피드백, 자주 묻는 질문, 후원하기, 이용 약관, 개인정보 처리방침, SNS)
// TODO: 항목별 내용(화면·웹 링크)이 정해지면 교체
export default function SettingPageRoute() {
  const { page } = useLocalSearchParams<{ page: string }>();
  const title = getProfileActionTitle(page) ?? '설정';

  return (
    <Layout
      toolbar={
        <Toolbar
          leadingIcon={ChevronLeft}
          leadingLabel={title}
          leadingAccessibilityLabel={`${title}, 뒤로 가기`}
          leadingOnPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))}
        />
      }
    >
      {() => null}
    </Layout>
  );
}
