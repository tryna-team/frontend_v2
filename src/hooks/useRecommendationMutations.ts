import { useMutation } from '@tanstack/react-query';

import { recommendActionItems } from '@/apis/recommendation';
import type { RecommendationRequest } from '@/apis/recommendationType';

// # 실행 항목 추천 (D100)
export function useRecommendActionItems() {
  return useMutation({
    mutationFn: (request: RecommendationRequest) =>
      recommendActionItems(request),

    retry: false,
  });
}