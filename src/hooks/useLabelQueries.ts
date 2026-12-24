import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createLabel, deleteLabel, getLabels, updateLabel, updateLabelOrder } from '@/apis/label';
import type { LabelUpdateRequest } from '@/apis/labelType';
import { queryKeys } from '@/apis/queryKeys';

// # 타입 영역
type UpdateLabelVariables = {
  labelId: number;
  request: LabelUpdateRequest;
};

// # 라벨 목록 조회 (B108-1)
export function useLabels() {
  return useQuery({
    queryKey: queryKeys.labels.list(),
    queryFn: getLabels,
  });
}

// # 라벨 변경 후 목록 다시 받기
// 라벨 삭제는 일정의 라벨도 옮기므로 캘린더도 같이 갱신한다
function useInvalidateLabels() {
  const queryClient = useQueryClient();

  return async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.labels.all });
    await queryClient.invalidateQueries({ queryKey: queryKeys.calendars.all });
  };
}

// # 라벨 생성 (B108-2)
export function useCreateLabel() {
  const invalidate = useInvalidateLabels();

  return useMutation({ mutationFn: createLabel, onSuccess: invalidate });
}

// # 라벨 수정 (B108-3)
export function useUpdateLabel() {
  const invalidate = useInvalidateLabels();

  return useMutation({
    mutationFn: ({ labelId, request }: UpdateLabelVariables) => updateLabel(labelId, request),
    onSuccess: invalidate,
  });
}

// # 라벨 삭제 (B108-4)
export function useDeleteLabel() {
  const invalidate = useInvalidateLabels();

  return useMutation({ mutationFn: deleteLabel, onSuccess: invalidate });
}

// # 라벨 순서 변경 (B108-5)
export function useUpdateLabelOrder() {
  const invalidate = useInvalidateLabels();

  return useMutation({ mutationFn: updateLabelOrder, onSuccess: invalidate });
}
