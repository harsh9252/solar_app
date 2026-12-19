/**
 * Auth API service routed through the shared apiClient.
 */

import { get, post } from './client';
import { tokenStore } from './tokenStore';

export type UserRole = 'customer' | 'vendor';

export type NextStep = 'create_profile' | 'vendor_onboarding' | 'dashboard';

export interface AuthUser {
  id: string;
  phone: string;
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  status?: string;
  profileType?: string | null;
  [key: string]: unknown;
}

export interface SendOtpData {
  resendInSeconds?: number;
  expiresIn?: number;
  otpId?: string;
}

export interface VerifyOtpData {
  loginToken: string;
  isNewUser: boolean;
  roles: UserRole[];
  hasRoles?: boolean;
}

export interface SelectRoleData {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
  activeRole: UserRole;
  nextStep: NextStep;
}

export interface RefreshData {
  accessToken: string;
  refreshToken?: string;
}

export interface MeData {
  user: AuthUser;
  roles: UserRole[];
  activeRole: UserRole | null;
  profileFlags?: {
    hasCustomerProfile?: boolean;
    hasVendorProfile?: boolean;
    vendorOnboardingComplete?: boolean;
    [key: string]: boolean | undefined;
  };
  nextStep?: NextStep;
}

export interface SwitchRoleData {
  accessToken: string;
  refreshToken?: string;
  user?: AuthUser;
  activeRole?: UserRole;
  nextStep?: NextStep;
}

export const sendOtp = (phone: string) =>
  post<SendOtpData>('/auth/send-otp', { phone }, { auth: false });

export const verifyOtp = (phone: string, otp: string) =>
  post<VerifyOtpData>('/auth/verify-otp', { phone, otp }, { auth: false });

export const selectRole = async (role: UserRole, loginToken?: string) => {
  const bearer = loginToken ?? (await tokenStore.getLoginToken());
  return post<SelectRoleData>(
    '/auth/select-role',
    { role },
    { token: bearer ?? undefined },
  );
};

export const refresh = async (refreshToken?: string) => {
  const token = refreshToken ?? (await tokenStore.getRefreshToken());
  return post<RefreshData>(
    '/auth/refresh',
    { refreshToken: token },
    { auth: false },
  );
};

export const me = () => get<MeData>('/auth/me');

export const logout = async () => {
  try {
    await post<void>('/auth/logout');
  } finally {
    await tokenStore.clear();
  }
};

export const switchRole = (role: UserRole) =>
  post<SwitchRoleData>('/auth/switch-role', { role });
