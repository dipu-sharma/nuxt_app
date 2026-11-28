/**
 * Centralized Backend Status Enums
 * 
 * This file contains the complete reference list of valid Status Enums supported by the backend.
 * Use these constants throughout the frontend to ensure API requests and UI filters use the exact correct enum strings.
 */

export const OrderStatus = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  ONWAY: 'ONWAY',
  PICKED: 'PICKED',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  RECEIVED: 'RECEIVED',
  DRAFT: 'DRAFT',
  CANCELED: 'CANCELED',
} as const;

export type OrderStatusType = typeof OrderStatus[keyof typeof OrderStatus];


export const PurchaseOrderStatus = {
  PENDING: 'PENDING',
  ORDERED: 'ORDERED',
  DELIVERED: 'DELIVERED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type PurchaseOrderStatusType = typeof PurchaseOrderStatus[keyof typeof PurchaseOrderStatus];


export const PaymentStatus = {
  PENDING: 'pending',
  INITIATED: 'initiated',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  PARTIALLY_REFUNDED: 'partially_refunded',
  CANCELLED: 'cancelled',
} as const;

export type PaymentStatusType = typeof PaymentStatus[keyof typeof PaymentStatus];


export const StockTransferStatus = {
  PENDING: 'PENDING',
  IN_TRANSIT: 'IN_TRANSIT',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type StockTransferStatusType = typeof StockTransferStatus[keyof typeof StockTransferStatus];


export const UserType = {
  SUPERADMIN: 'SUPERADMIN',
  ADMIN: 'ADMIN',
  BUSINESS_OWNER: 'BUSINESS_OWNER',
  BUSINESS_MEMBER: 'BUSINESS_MEMBER',
  VENDOR: 'VENDOR',
  USER: 'USER',
} as const;

export type UserTypeType = typeof UserType[keyof typeof UserType];


export const UserStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  PENDING: 'PENDING',
  VERIFIED: 'VERIFIED',
  BLOCKED: 'BLOCKED',
  DELETED: 'DELETED',
} as const;

export type UserStatusType = typeof UserStatus[keyof typeof UserStatus];


export const BusinessStatus = {
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE',
  TRIAL: 'TRIAL',
  SUSPENDED: 'SUSPENDED',
  INACTIVE: 'INACTIVE',
  TERMINATED: 'TERMINATED',
} as const;

export type BusinessStatusType = typeof BusinessStatus[keyof typeof BusinessStatus];
