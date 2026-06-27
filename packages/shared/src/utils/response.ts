import { ErrorCodes, ErrorMessages } from '../constants/error-codes';

export interface ApiResponse<T = any> {
  code: number;
  data: T;
  message: string;
}

export function success<T = unknown>(data: T, message = 'success') {
  return { code: ErrorCodes.SUCCESS, data, message };
}

export function paginated<T>(
  list: T[],
  total: number,
  page: number,
  pageSize: number,
) {
  return success({ list, total, page, pageSize });
}

export function error(code: number, message?: string) {
  return { code, data: null, message: message || ErrorMessages[code] || '未知错误' };
}
