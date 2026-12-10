export type UserRole = 'tenant' | 'owner' | 'admin';
export const USER_ROLES: UserRole[] = ['tenant', 'owner', 'admin'];
export const REGISTER_ROLES: UserRole[] = ['tenant', 'owner'];

export type PropertyType = 'house' | 'apartment' | 'room' | 'shop';
export const PROPERTY_TYPES: PropertyType[] = ['house', 'apartment', 'room', 'shop'];

export type PropertyStatus = 'available' | 'rented' | 'inactive';
export const PROPERTY_STATUSES: PropertyStatus[] = ['available', 'rented', 'inactive'];

export type EnquiryStatus = 'pending' | 'accepted' | 'rejected' | 'closed';
export const ENQUIRY_STATUSES: EnquiryStatus[] = ['pending', 'accepted', 'rejected', 'closed'];

export type ReportTargetType = 'property' | 'post';
export const REPORT_TARGET_TYPES: ReportTargetType[] = ['property', 'post'];

export type ReportStatus = 'open' | 'resolved' | 'dismissed';
export const REPORT_STATUSES: ReportStatus[] = ['open', 'resolved', 'dismissed'];
