// ===== 管理员 =====
export interface AdminUserDTO {
  id: number;
  username: string;
  realName: string | null;
  phone: string | null;
  roleId: number;
  roleName: string;
  status: number;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AdminUserCreateInput {
  username: string;
  password: string;
  realName?: string;
  phone?: string;
  roleId: number;
}

export interface AdminUserUpdateInput {
  id: number;
  realName?: string;
  phone?: string;
  roleId?: number;
}

// ===== 角色 =====
export interface RoleDTO {
  id: number;
  name: string;
  permissions: string[];
  status: number;
  description: string | null;
  createdAt: string;
}

export interface RoleCreateInput {
  name: string;
  permissions: string[];
  description?: string;
}

export interface RoleUpdateInput {
  id: number;
  name?: string;
  permissions?: string[];
  description?: string;
}

// ===== C端用户 =====
export interface PlatformUserDTO {
  id: number;
  nickname: string | null;
  avatar: string | null;
  phone: string | null;
  status: number;
  lastLoginAt: string | null;
  createdAt: string;
}

// ===== 商家 =====
export interface MerchantDTO {
  id: number;
  companyName: string | null;
  contactName: string | null;
  contactPhone: string | null;
  moduleType: string | null;
  status: number;
  auditStatus: number;
  createdAt: string;
}

export interface MerchantReviewDTO {
  id: number;
  merchantId: number;
  companyName: string;
  materials: object | null;
  status: number;
  reviewBy: string | null;
  reviewOpinion: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

// ===== 订单 =====
export interface AdminOrderDTO {
  id: number;
  orderNo: string;
  moduleCode: string;
  moduleName: string | null;
  amount: number;
  userId: number | null;
  userName: string | null;
  merchantId: number | null;
  merchantName: string | null;
  status: number;
  paidAt: string | null;
  remark: string | null;
  createdAt: string;
}

// ===== 内容举报 =====
export interface ContentReportDTO {
  id: number;
  reportType: string;
  targetId: number;
  reporterId: number | null;
  reporterName: string | null;
  reason: string;
  status: number;
  handledBy: string | null;
  handledAt: string | null;
  createdAt: string;
}

// ===== Banner =====
export interface BannerDTO {
  id: number;
  title: string;
  imageUrl: string;
  linkUrl: string | null;
  sort: number;
  status: number;
  createdAt: string;
}

// ===== 操作日志 =====
export interface OperationLogDTO {
  id: number;
  operatorId: number;
  operatorName: string | null;
  action: string;
  module: string | null;
  targetId: number | null;
  detail: object | null;
  ip: string | null;
  createdAt: string;
}

// ===== 通用 =====
export interface PaginatedResponse<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiResponse<T = unknown> {
  code: number;
  data: T;
  message: string;
}
