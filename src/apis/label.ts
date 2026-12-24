import apiClient from './client';
import type { ApiResponse } from './types';
import type {
  LabelCreateRequest,
  LabelDeleteResponse,
  LabelListResponse,
  LabelOrderUpdateRequest,
  LabelResponse,
  LabelUpdateRequest,
} from './labelType';

// # 라벨 목록 조회 (B108-1)
// 공휴일 가상 라벨(labelId -1, SYSTEM)이 끝에 붙어서 온다
export async function getLabels(): Promise<LabelListResponse> {
  const response = await apiClient.get<ApiResponse<LabelListResponse>>('/api/v1/labels');

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '라벨 목록 조회에 실패했습니다.');
  }

  return response.data.data;
}

// # 라벨 생성 (B108-2)
// 같은 이름(대소문자 무시)이 있으면 409
export async function createLabel(request: LabelCreateRequest): Promise<LabelResponse> {
  const response = await apiClient.post<ApiResponse<LabelResponse>>('/api/v1/labels', request);

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '라벨 생성에 실패했습니다.');
  }

  return response.data.data;
}

// # 라벨 수정 (B108-3)
export async function updateLabel(
  labelId: number,
  request: LabelUpdateRequest,
): Promise<LabelResponse> {
  const response = await apiClient.patch<ApiResponse<LabelResponse>>(
    `/api/v1/labels/${labelId}`,
    request,
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '라벨 수정에 실패했습니다.');
  }

  return response.data.data;
}

// # 라벨 삭제 (B108-4)
// 외부 캘린더 라벨과 마지막 남은 라벨은 지울 수 없다 (400)
export async function deleteLabel(labelId: number): Promise<LabelDeleteResponse> {
  const response = await apiClient.delete<ApiResponse<LabelDeleteResponse>>(
    `/api/v1/labels/${labelId}`,
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '라벨 삭제에 실패했습니다.');
  }

  return response.data.data;
}

// # 라벨 순서 변경 (B108-5)
export async function updateLabelOrder(
  request: LabelOrderUpdateRequest,
): Promise<LabelListResponse> {
  const response = await apiClient.patch<ApiResponse<LabelListResponse>>(
    '/api/v1/labels/order',
    request,
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '라벨 순서 변경에 실패했습니다.');
  }

  return response.data.data;
}
