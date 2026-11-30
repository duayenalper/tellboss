/** Yalnızca API'nin HTTP isteğine yanıt verdiğini belirtir. */
export interface HealthResponse {
  service: 'api';
  status: 'ok';
}
