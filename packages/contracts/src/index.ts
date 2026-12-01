// Yanıt tipleri openapi.json dosyasından üretilir.
import type { paths } from './generated';

export type HealthResponse = paths['/health']['get']['responses'][200]['content']['application/json'];
export type HotelResponse = paths['/demo/hotels/{hotelId}']['get']['responses'][200]['content']['application/json'];
type HotelResponses = paths['/demo/hotels/{hotelId}']['get']['responses'];
export type HotelErrorResponse<Status extends 401 | 403 | 503> =
  HotelResponses[Status]['content']['application/json'];

import type { components } from './generated';
export type StaffRole = components['schemas']['StaffRole'];
export type StaffMembership = components['schemas']['StaffMembership'];
export type StaffContext = components['schemas']['StaffContext'];
export type StaffLoginInput = components['schemas']['StaffLoginInput'];
export type StaffLoginResponse = components['schemas']['StaffLoginResponse'];
export type StaffSelectInput = components['schemas']['StaffSelectInput'];
export type StaffInvitationInput = components['schemas']['StaffInvitationInput'];
export type StaffInvitation = components['schemas']['StaffInvitation'];
export type StaffInvitationLink = components['schemas']['StaffInvitationLink'];
export type StaffAcceptInput = components['schemas']['StaffAcceptInput'];
export type StaffSuccess = components['schemas']['StaffSuccess'];
export type StaffPermission = components['schemas']['StaffPermission'];
export type StaffMember = components['schemas']['StaffMember'];
export type StaffDeactivateInput = components['schemas']['StaffDeactivateInput'];
