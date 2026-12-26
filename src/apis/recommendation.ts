import apiClient from './client';

import type { ApiResponse } from './types';
import type {
  RecommendationRequest,
  RecommendationResponse,
} from './recommendationType';

// # 상수 영역
const RECOMMENDATION_TIMEOUT = 40000;

// # 실행 항목 추천 (D100)
export async function recommendActionItems(
  request: RecommendationRequest,
): Promise<RecommendationResponse> {
  const response = await apiClient.post<
    ApiResponse<RecommendationResponse>
  >(
    '/api/v1/recommendations',
    request,
    {
      timeout: RECOMMENDATION_TIMEOUT,
    },
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(
      response.data.message ||
        '실행 항목 추천에 실패했습니다.',
    );
  }

  return response.data.data;
}