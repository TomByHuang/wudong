export interface LoginInput {
  username: string;
  password: string;
  captcha?: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface JwtPayload {
  userId: number;
  username: string;
  roleId: number;
  permissions: string[];
}

export interface ProfileDTO {
  id: number;
  username: string;
  realName: string | null;
  roleName: string;
  permissions: string[];
}
