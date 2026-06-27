export * from './error-codes';

export const ORDER_STATUS = {
  PENDING_PAYMENT: 0,
  PAID: 1,
  CONFIRMED: 2,
  COMPLETED: 3,
  REFUNDING: 4,
  REFUNDED: 5,
  CANCELLED: -1,
} as const;

export const AUDIT_STATUS = {
  PENDING: 0,
  APPROVED: 1,
  REJECTED: 2,
} as const;

export const CONTENT_STATUS = {
  PENDING: 0,
  APPROVED: 1,
  REJECTED: 2,
} as const;

export const REPORT_STATUS = {
  PENDING: 0,
  HANDLED: 1,
  IGNORED: 2,
} as const;

export const MODULE_CODES = {
  CLOTHING: 'clothing',
  FOOD: 'food',
  STAY: 'stay',
  TRAVEL: 'travel',
} as const;

export const PERMISSIONS = {
  DASHBOARD: 'dashboard',
  USER_LIST: 'user:list',
  USER_EDIT: 'user:edit',
  MERCHANT_LIST: 'merchant:list',
  MERCHANT_REVIEW: 'merchant:review',
  ORDER_LIST: 'order:list',
  ORDER_REFUND: 'order:refund',
  CONTENT_REVIEW: 'content:review',
  CONTENT_REPORT: 'content:report',
  BANNER: 'banner',
  ADMIN_USER: 'admin:user',
  ROLE: 'role',
  LOG: 'log',
} as const;
