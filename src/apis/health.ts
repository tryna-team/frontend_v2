import apiClient from './client';
import type { HealthResponse } from './healthType';

// # 헬스 체크
// 서버가 내려가 있으면 503과 함께 status: 'DOWN'을 보내므로, 503도 응답으로 받아 그대로 돌려준다
// 연결 자체가 안 되면(주소 틀림·서버 꺼짐) ApiError(kind: 'network' | 'timeout')를 던진다
// /health는 /api/v1 밖에 있다
export const getHealth = async (): Promise<HealthResponse> => {
  const response = await apiClient.get<HealthResponse>('/health', {
    validateStatus: (status) => status === 200 || status === 503,
  });

  return response.data;
};
