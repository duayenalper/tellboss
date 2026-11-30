// Yanıt tipleri openapi.json dosyasından üretilir.
import type { paths } from './generated';

export type HealthResponse = paths['/health']['get']['responses'][200]['content']['application/json'];
export type HotelResponse = paths['/demo/hotels/{hotelId}']['get']['responses'][200]['content']['application/json'];
type HotelResponses = paths['/demo/hotels/{hotelId}']['get']['responses'];
export type HotelErrorResponse<Status extends 401 | 403 | 503> =
  HotelResponses[Status]['content']['application/json'];
