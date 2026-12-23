// # 타입 영역
// GET /health 응답. 다른 API와 달리 { success, data } 로 감싸지 않고 그대로 온다
export type HealthStatus = 'UP' | 'DOWN';

// 구성 요소(DB·Redis) 하나의 상태. detail은 DOWN일 때 원인 메시지 (UP이면 null)
export type HealthComponent = {
  status: HealthStatus;
  detail: string | null;
  up: boolean;
};

export type HealthResponse = {
  status: HealthStatus;
  timestamp: string;
  components: {
    database: HealthComponent;
    redis: HealthComponent;
  };
  up: boolean;
};
