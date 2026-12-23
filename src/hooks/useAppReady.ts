import { useEffect, useState } from 'react';

import { resolveAppEntry } from '@/apis/bootstrap';
import { ApiError, normalizeApiError } from '@/apis/error';
import { clearSecureStorageOnFirstLaunch } from '@/lib/storage';
import { useAuthStore, useSettingsStore } from '@/stores';

// 앱을 켤 때 한 번만 실행한다. Fast Refresh 등으로 effect가 다시 실행돼도 같은 Promise를 쓴다.
let preparing: Promise<void> | null = null;
let isRestored = false;

// 재설치 후 남은 옛 토큰을 지운 다음에 읽어야 한다.
// 복원할 수 없는 경우 초기화 실패로 처리하여 재시도를 허용한다.
async function restoreSession(): Promise<void> {
  const canRestore = await clearSecureStorageOnFirstLaunch();

  if (!canRestore) {
    throw new ApiError('인증 정보 복원에 실패했습니다.', 'unknown');
  }

  await useAuthStore.getState().restoreRefreshToken();
}

async function prepareApp(): Promise<void> {
  // 설정 복원과 토큰 복원은 서로 관계가 없어 동시에 실행한다
  if (!isRestored) {
    await Promise.all([useSettingsStore.persist.rehydrate(), restoreSession()]);
    isRestored = true;
  }

  // 토큰 재발급(A108) → 사용자 상태 조회(A101) → 비회원 시작(A102)
  await resolveAppEntry();
}

/**
 * 앱 시작 준비 상태와 오류 정보, 재시도 함수를 반환한다.
 * 화면이 먼저 마운트되면 복원 전 기본 설정이 잠깐 보이거나, 토큰을 복원하기 전에 API 요청이 나갈 수 있기 때문이다.
 * 웹 정적 HTML은 준비 전 상태로 만들어져 화면 내용이 없고, 화면은 JS가 실행된 뒤에 나타난다.
 */
export function useAppReady() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isActive = true;

    // 초기화에 실패하면 Promise를 초기화하여 재시도를 허용한다.
    preparing ??= prepareApp().catch((error: unknown) => {
      preparing = null;

      if (__DEV__) {
        console.warn('[useAppReady] 앱 시작 준비 실패', error);
      }

      throw normalizeApiError(error);
    });

    preparing
      .then(() => {
        if (isActive) {
          setIsReady(true);
        }
      })
      .catch((error: ApiError) => {
        if (isActive) {
          setError(error);
        }
      });

    return () => {
      isActive = false;
    };
  }, [attempt]);

  function retry() {
    if (!error) {
      return;
    }

    setError(null);
    setAttempt((previous) => previous + 1);
  }

  return { isReady, error, retry };
}
