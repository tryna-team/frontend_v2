import type { UserRole } from './types';

// # 공통 인증 토큰 타입
export type AuthTokenResponse = {
  tokenType: 'Bearer';
  accessToken: string;
  accessTokenExpiresInSeconds: number;
  refreshToken: string;
  refreshTokenExpiresAt: string;
};

// # A101 - 앱 진입 상태 조회
export type UserStatusResponseData = {
  userRole: UserRole;
  hasEvents: boolean;
  hasExternalCalendarConnection: boolean;
};

// # A102 - 비회원 시작
export type GuestStartRequest = {
  guestId: string;
  deviceInfo?: string;
  fcmToken?: string;
};

export type GuestStartResponseData = {
  userId: number;
  userRole: UserRole;
  auth: AuthTokenResponse;
};

// # A108 - 토큰 갱신
export type ReissueRequest = {
  refreshToken: string;
  deviceId: string;
};

export type ReissueResponseData = AuthTokenResponse;