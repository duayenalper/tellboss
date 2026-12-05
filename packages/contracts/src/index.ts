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
export type OperationKind = components['schemas']['OperationKind'];
export type OperationRoom = components['schemas']['OperationRoom'];
export type OperationDepartment = components['schemas']['OperationDepartment'];
export type OperationCategory = components['schemas']['OperationCategory'];
export type OperationRoute = components['schemas']['OperationRoute'];
export type OperationSnapshot = components['schemas']['OperationSnapshot'];
export type OperationInput = components['schemas']['OperationInput'];
export type RoomQrSnapshot = components['schemas']['RoomQrSnapshot'];
export type RoomQrInput = components['schemas']['RoomQrInput'];
export type RoomQrResolveInput = components['schemas']['RoomQrResolveInput'];
export type GuestRoomContext = components['schemas']['GuestRoomContext'];
export type GuestCategory = components['schemas']['GuestCategory'];
export type GuestRequestLanguage = components['schemas']['GuestRequestLanguage'];
export type GuestRequestInput = components['schemas']['GuestRequestInput'];
export type GuestRequestReceipt = components['schemas']['GuestRequestReceipt'];

export type GuestTrackingView = components['schemas']['GuestTrackingView'];

export type StaffRequestRow = components['schemas']['StaffRequestRow'];
export type StaffClaimResult = components['schemas']['StaffClaimResult'];

export type StaffRequestDetail = components['schemas']['StaffRequestDetail'];
export type StaffResolveInput = components['schemas']['StaffResolveInput'];
export type StaffResolveResult = components['schemas']['StaffResolveResult'];

export type StaffHandoverInput = components['schemas']['StaffHandoverInput'];
export type StaffHandoverResult = components['schemas']['StaffHandoverResult'];
export type StaffHandoverEvent = components['schemas']['StaffHandoverEvent'];

export type StaffWaitInput = components['schemas']['StaffWaitInput'];
export type StaffWaitResult = components['schemas']['StaffWaitResult'];
export type GuestTrackingActionInput = components['schemas']['GuestTrackingActionInput'];
export type GuestTrackingActionResult = components['schemas']['GuestTrackingActionResult'];
export type HotelClosurePolicy = components['schemas']['HotelClosurePolicy'];
export type HotelClosurePolicyInput = components['schemas']['HotelClosurePolicyInput'];

export type RequestTiming = components['schemas']['RequestTiming'];
export type TimingMetric = components['schemas']['TimingMetric'];
export type TimingCycle = components['schemas']['TimingCycle'];
export type TimingPriority = components['schemas']['TimingPriority'];
export type HotelTimingSettings = components['schemas']['HotelTimingSettings'];
export type HotelTimingInput = components['schemas']['HotelTimingInput'];
export type CategoryTimingRule = components['schemas']['CategoryTimingRule'];

export type NotificationSnapshot = components['schemas']['NotificationSnapshot'];
export type NotificationPolicy = components['schemas']['NotificationPolicy'];
export type NotificationPolicyInput = components['schemas']['NotificationPolicyInput'];

export type ReceptionOptions = components['schemas']['ReceptionOptions'];
export type ReceptionRequestInput = components['schemas']['ReceptionRequestInput'];
export type ReceptionRequestReceipt = components['schemas']['ReceptionRequestReceipt'];

export type ManagerSnapshot = components['schemas']['ManagerSnapshot'];
export type ManagerDrilldown = components['schemas']['ManagerDrilldown'];
export type ManagerMetric = components['schemas']['ManagerMetric'];

export type ReadinessResponse = paths['/ready']['get']['responses'][200]['content']['application/json'];

export type OperationsImportResult = paths['/staff/operation-import']['post']['responses'][200]['content']['application/json'];

export type PilotReport = paths['/staff/pilot-report']['post']['responses'][200]['content']['application/json'];

export type HotelManagement = paths['/staff/hotel-management']['get']['responses'][200]['content']['application/json'];

export type CommercialOfferView = paths['/commercial/offer']['post']['responses'][200]['content']['application/json'];

export type SupportView = paths['/staff/hotel-management/support']['get']['responses'][200]['content']['application/json'];

export type StaffInvitationAcceptance = components['schemas']['StaffInvitationAcceptance'];

export type GuestPresentationInput = components['schemas']['GuestPresentationInput'];

export type PilotSettings = components['schemas']['PilotSettings'];
