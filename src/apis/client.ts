import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { getAuthState } from '@/stores/authStore';
import { getDeviceId } from '@/utils/deviceId';

import { normalizeApiError, isRefreshTokenInvalid } from './error';
import type { ApiResponse } from './types';
import type {
  ReissueRequest,
  ReissueResponseData,
  GuestStartRequest,
  GuestStartResponseData,
} from './authType';

// # 상수 영역
const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;
const TIMEOUT = 10000;
const REFRESH_ENDPOINT = '/api/v1/auth-sessions/refresh';
const GUEST_ENDPOINT = '/api/v1/guests';

if (!BASE_URL) {
  throw new Error('EXPO_PUBLIC_API_BASE_URL 환경변수가 설정되지 않았습니다.');
}

// # 타입 영역
type RetryRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

// # Axios 인스턴스
// 인증 토큰 발급 및 갱신 전용 인스턴스 (인터셉터 미적용)
const rawAxios = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT,
  headers: {
    Accept: 'application/json',
  },
});

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT,
  headers: {
    Accept: 'application/json',
  },
});

// # 인증 요청 상태
let refreshPromise: Promise<string> | null = null;
let guestPromise: Promise<GuestStartResponseData> | null = null;
let recoveryPromise: Promise<string> | null = null;

// # 토큰 갱신 요청 (A108)
async function requestTokenRefresh(): Promise<string> {
  const { refreshToken } = getAuthState();

  if (!refreshToken) {
    throw new Error('Refresh Token이 존재하지 않습니다.');
  }

  const request: ReissueRequest = {
    refreshToken,
    deviceId: await getDeviceId(),
  };

  const response = await rawAxios.post<ApiResponse<ReissueResponseData>>(REFRESH_ENDPOINT, request);

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '토큰 갱신에 실패했습니다.');
  }

  // 갱신 중 인증 정보가 변경된 경우 이전 세션의 토큰을 저장하지 않는다.
  if (getAuthState().refreshToken !== refreshToken) {
    throw new Error('토큰 갱신 중 인증 정보가 변경되었습니다.');
  }

  const tokens = response.data.data;

  getAuthState().setTokens(tokens);

  return tokens.accessToken;
}

// # 토큰 갱신 (Single Flight)
export function reissueTokens(): Promise<string> {
  refreshPromise ??= requestTokenRefresh()
    .catch((error: unknown) => {
      throw normalizeApiError(error);
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

// # 비회원 인증 요청 (A102)
async function createGuestSession(
  params?: Omit<GuestStartRequest, 'guestId'>,
): Promise<GuestStartResponseData> {
  const { refreshToken, userRole } = getAuthState();
  const deviceId = await getDeviceId();

  const response = await rawAxios.post<ApiResponse<GuestStartResponseData>>(GUEST_ENDPOINT, {
    ...params,
    guestId: deviceId,
  });

  if (!response.data.success || !response.data.data) {
    throw new Error(response.data.message || '비회원 인증에 실패했습니다.');
  }

  const data = response.data.data;

  // 인증 요청 중 다른 세션으로 변경된 경우 기존 응답을 저장하지 않는다.
  const currentAuth = getAuthState();

  if (currentAuth.refreshToken !== refreshToken || currentAuth.userRole !== userRole) {
    throw new Error('비회원 인증 중 인증 정보가 변경되었습니다.');
  }

  if (data.userRole !== 'GUEST') {
    throw new Error('비회원 인증 응답이 올바르지 않습니다.');
  }

  getAuthState().setTokens(data.auth);
  getAuthState().setUser(data.userId, data.userRole);

  return data;
}

// # 비회원 인증 (Single Flight)
export function requestGuestSession(
  params?: Omit<GuestStartRequest, 'guestId'>,
): Promise<GuestStartResponseData> {
  guestPromise ??= createGuestSession(params)
    .catch((error: unknown) => {
      throw normalizeApiError(error);
    })
    .finally(() => {
      guestPromise = null;
    });

  return guestPromise;
}

// # 인증 세션 갱신 및 복구
async function recoverSession(): Promise<string> {
  const { refreshToken, userRole } = getAuthState();

  try {
    return await reissueTokens();
  } catch (error) {
    const normalizedError = normalizeApiError(error);

    // 일시적인 오류라면 기존 인증 정보를 유지한다.
    if (!isRefreshTokenInvalid(normalizedError)) {
      throw normalizedError;
    }

    // 갱신 중 인증 정보가 변경된 경우 복구하지 않는다.
    if (getAuthState().refreshToken !== refreshToken || getAuthState().userRole !== userRole) {
      throw normalizedError;
    }

    // 비회원이 아닌 경우 자동으로 비회원 인증을 진행하지 않는다.
    if (userRole !== 'GUEST') {
      getAuthState().clearAuth();

      throw normalizedError;
    }

    // 기존 deviceId로 비회원 세션을 복구한다.
    const guest = await requestGuestSession();

    return guest.auth.accessToken;
  }
}

// # 인증 세션 복구 (Single Flight)
function recoverAuthSession(): Promise<string> {
  recoveryPromise ??= recoverSession().finally(() => {
    recoveryPromise = null;
  });

  return recoveryPromise;
}

// # 요청 인터셉터
apiClient.interceptors.request.use(
  (config) => {
    const { accessToken } = getAuthState();

    if (accessToken) {
      config.headers.set('Authorization', `Bearer ${accessToken}`);
    } else {
      config.headers.delete('Authorization');
    }

    return config;
  },
  (error) => Promise.reject(normalizeApiError(error)),
);

// # 응답 인터셉터
apiClient.interceptors.response.use(
  (response) => response,

  async (error: AxiosError<ApiResponse<null>>) => {
    const originalRequest = error.config as RetryRequestConfig | undefined;

    const status = error.response?.status;

    // 401이 아니거나 이미 재시도한 요청은 기존 에러 처리
    if (status !== 401 || !originalRequest || originalRequest._retry) {
      return Promise.reject(normalizeApiError(error));
    }

    // 인증 토큰 발급 및 갱신 요청은 재시도 대상에서 제외
    if (originalRequest.url === REFRESH_ENDPOINT || originalRequest.url === GUEST_ENDPOINT) {
      return Promise.reject(normalizeApiError(error));
    }

    const { accessToken, refreshToken } = getAuthState();

    // 인증 정보가 없는 경우 토큰 갱신을 시도하지 않는다.
    if (!refreshToken) {
      return Promise.reject(normalizeApiError(error));
    }

    originalRequest._retry = true;

    // 기존 토큰으로 요청한 401 응답이 갱신 완료 후 도착한 경우
    const requestAuthorization = originalRequest.headers.get('Authorization');

    if (
      !refreshPromise &&
      !recoveryPromise &&
      accessToken &&
      requestAuthorization &&
      requestAuthorization !== `Bearer ${accessToken}`
    ) {
      return apiClient(originalRequest);
    }

    try {
      await recoverAuthSession();

      return apiClient(originalRequest);
    } catch (recoveryError) {
      return Promise.reject(normalizeApiError(recoveryError));
    }
  },
);

export default apiClient;
