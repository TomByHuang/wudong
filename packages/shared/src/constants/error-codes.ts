export const ErrorCodes = {
  SUCCESS: 0,
  // 通用 (40000-40099)
  BAD_REQUEST: 40000,
  UNAUTHORIZED: 40001,
  FORBIDDEN: 40003,
  NOT_FOUND: 40004,
  METHOD_NOT_ALLOWED: 40005,
  VALIDATION_ERROR: 40006,
  // 认证 (40100-40199)
  INVALID_CREDENTIALS: 40100,
  TOKEN_EXPIRED: 40101,
  TOKEN_INVALID: 40102,
  CAPTCHA_ERROR: 40103,
  // 业务 (40200-40299)
  DUPLICATE_USERNAME: 40200,
  USER_DISABLED: 40201,
  ROLE_IN_USE: 40202,
  MERCHANT_NOT_FOUND: 40210,
  ORDER_NOT_FOUND: 40220,
  // 权限 (40300-40399)
  PERMISSION_DENIED: 40300,
  // 系统 (50000-50099)
  INTERNAL_ERROR: 50000,
  DB_ERROR: 50001,
  REDIS_ERROR: 50002,
} as const;

export const ErrorMessages: Record<number, string> = {
  [ErrorCodes.SUCCESS]: 'success',
  [ErrorCodes.BAD_REQUEST]: '请求参数错误',
  [ErrorCodes.UNAUTHORIZED]: '未登录',
  [ErrorCodes.FORBIDDEN]: '无权限访问',
  [ErrorCodes.NOT_FOUND]: '资源不存在',
  [ErrorCodes.VALIDATION_ERROR]: '参数校验失败',
  [ErrorCodes.INVALID_CREDENTIALS]: '用户名或密码错误',
  [ErrorCodes.TOKEN_EXPIRED]: '登录已过期，请重新登录',
  [ErrorCodes.TOKEN_INVALID]: '无效的登录凭证',
  [ErrorCodes.DUPLICATE_USERNAME]: '用户名已存在',
  [ErrorCodes.USER_DISABLED]: '账号已被禁用',
  [ErrorCodes.ROLE_IN_USE]: '该角色下存在管理员，无法删除',
  [ErrorCodes.PERMISSION_DENIED]: '权限不足',
  [ErrorCodes.INTERNAL_ERROR]: '服务器内部错误',
};
