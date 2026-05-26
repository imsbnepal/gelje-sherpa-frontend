//types/auth.ts



export interface LoginRequest {
  loginId: string; // email or phone
  password: string;
}




export interface TokenResponse {
  token: string;
  expiresAt: string;
}

export interface AuthResponse {
  accessToken: TokenResponse;
  refreshToken: TokenResponse;
  id: string;
  name: string;
  email: string;
  phone: string;
  verified: boolean | null;
  userType: 'SUPER_ADMIN' | 'ADMIN' | 'USER'
}

export interface User {
  [x: string]: string | boolean | null | undefined;
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  verified?: boolean | null;
}

export interface RefreshTokenRequest {
  token: string;
}

export interface ForgotPasswordRequest {
  password: string;
  rePassword: string;
}
export interface OtpRequest {
  email: string;
  code: string;
}
