import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import * as authApi from '../api/auth';
import type {
  AuthUser,
  MeData,
  NextStep,
  SelectRoleData,
  SendOtpData,
  SwitchRoleData,
  UserRole,
  VerifyOtpData,
} from '../api/auth';
import { authEvents } from '../api/client';
import { isApiError } from '../api/errors';
import { getPublicSettings } from '../api/public';
import { TOKEN_KEYS, tokenStore } from '../api/tokenStore';

export type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

export type AuthErrorContext = 'login' | 'otp' | 'role' | 'switch' | 'general';

export function getAuthErrorMessage(
  err: unknown,
  context: AuthErrorContext = 'general',
): string {
  if (isApiError(err)) {
    if (err.code === 'NETWORK_ERROR' || err.status === 0) {
      return 'No internet';
    }
    if (err.status === 403) {
      return 'Your account is suspended. Contact support.';
    }
    if (err.status === 429) {
      return 'Too many attempts. Try again in a minute.';
    }
    if (context === 'otp' && (err.status === 400 || err.status === 401)) {
      const msg = err.message.toLowerCase();
      if (
        msg.includes('lock') ||
        msg.includes('too many') ||
        msg.includes('blocked') ||
        msg.includes('attempt')
      ) {
        return err.message;
      }
      return 'Invalid OTP';
    }
    return err.message || 'Something went wrong. Please try again.';
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'Something went wrong. Please try again.';
}

export interface AuthContextValue {
  status: AuthStatus;
  user: AuthUser | null;
  roles: UserRole[];
  activeRole: UserRole | null;
  profileFlags: MeData['profileFlags'];
  nextStep: NextStep | null;
  otpLength: number;
  resendInSeconds: number;
  pendingPhone: string;
  pendingRoles: UserRole[];
  isNewUser: boolean;
  sendOtp: (phone: string) => Promise<SendOtpData>;
  verifyOtp: (phone: string, otp: string) => Promise<VerifyOtpData>;
  selectRole: (role: UserRole) => Promise<SelectRoleData>;
  switchRole: (role: UserRole) => Promise<SwitchRoleData>;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<AuthUser | null>>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEFAULT_OTP_LENGTH = 4;
const DEFAULT_RESEND_SECONDS = 30;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [activeRole, setActiveRole] = useState<UserRole | null>(null);
  const [profileFlags, setProfileFlags] = useState<MeData['profileFlags']>(
    undefined,
  );
  const [nextStep, setNextStep] = useState<NextStep | null>(null);
  const [otpLength, setOtpLength] = useState<number>(DEFAULT_OTP_LENGTH);
  const [resendInSeconds, setResendInSeconds] = useState<number>(
    DEFAULT_RESEND_SECONDS,
  );
  const [pendingPhone, setPendingPhone] = useState<string>('');
  const [pendingRoles, setPendingRoles] = useState<UserRole[]>([]);
  const [isNewUser, setIsNewUser] = useState<boolean>(false);

  const resetToSignedOut = useCallback(() => {
    setUser(null);
    setRoles([]);
    setActiveRole(null);
    setProfileFlags(undefined);
    setNextStep(null);
    setPendingRoles([]);
    setIsNewUser(false);
    setStatus('signedOut');
  }, []);

  const bootstrap = useCallback(async () => {
    // Load public settings in parallel without blocking session restore
    getPublicSettings()
      .then((settings) => {
        if (
          settings &&
          typeof settings.otpLength === 'number' &&
          settings.otpLength > 0
        ) {
          setOtpLength(settings.otpLength);
        }
        if (
          settings &&
          typeof settings.otpResendSeconds === 'number' &&
          settings.otpResendSeconds > 0
        ) {
          setResendInSeconds(settings.otpResendSeconds);
        }
      })
      .catch(() => {
        // Keep fallback defaults
      });

    try {
      await tokenStore.hydrate();
      const [access, refresh] = await Promise.all([
        tokenStore.getAccessToken(),
        tokenStore.getRefreshToken(),
      ]);

      if (!access && !refresh) {
        resetToSignedOut();
        return;
      }

      const meData = await authApi.me();
      setUser(meData.user);
      setRoles(Array.isArray(meData.roles) ? meData.roles : []);
      setActiveRole(meData.activeRole ?? null);
      setProfileFlags(meData.profileFlags);
      setNextStep(meData.nextStep ?? null);
      setStatus('signedIn');
    } catch {
      await tokenStore.clear();
      resetToSignedOut();
    }
  }, [resetToSignedOut]);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    return authEvents.on('auth:expired', () => {
      tokenStore.clear().catch(() => {});
      resetToSignedOut();
    });
  }, [resetToSignedOut]);

  const sendOtp = useCallback(async (phone: string): Promise<SendOtpData> => {
    const res = await authApi.sendOtp(phone);
    setPendingPhone(phone);
    const countdown =
      typeof res.resendInSeconds === 'number' && res.resendInSeconds > 0
        ? res.resendInSeconds
        : typeof res.expiresIn === 'number' && res.expiresIn > 0
          ? res.expiresIn
          : DEFAULT_RESEND_SECONDS;
    setResendInSeconds(countdown);
    return res;
  }, []);

  const verifyOtp = useCallback(
    async (phone: string, otp: string): Promise<VerifyOtpData> => {
      const res = await authApi.verifyOtp(phone, otp);
      if (res.loginToken) {
        await tokenStore.setLoginToken(res.loginToken);
      }
      const nextRoles = Array.isArray(res.roles) ? res.roles : [];
      setPendingPhone(phone);
      setPendingRoles(nextRoles);
      setIsNewUser(Boolean(res.isNewUser));
      return res;
    },
    [],
  );

  const selectRole = useCallback(
    async (role: UserRole): Promise<SelectRoleData> => {
      const res = await authApi.selectRole(role);
      await tokenStore.setAuthTokens({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
      });
      await tokenStore.remove(TOKEN_KEYS.LOGIN_TOKEN);

      const mergedRoles = Array.from(
        new Set<UserRole>([...pendingRoles, res.activeRole ?? role]),
      );
      setUser(res.user);
      setRoles(mergedRoles);
      setActiveRole(res.activeRole ?? role);
      setNextStep(res.nextStep ?? 'dashboard');
      setPendingRoles([]);
      setIsNewUser(false);
      setStatus('signedIn');
      return res;
    },
    [pendingRoles],
  );

  const switchRole = useCallback(
    async (role: UserRole): Promise<SwitchRoleData> => {
      if (!roles.includes(role)) {
        throw new Error('Selected role is not enabled for this account.');
      }
      const res = await authApi.switchRole(role);
      await tokenStore.setAuthTokens({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
      });
      if (res.user) {
        setUser(res.user);
      }
      setActiveRole(res.activeRole ?? role);
      setNextStep(res.nextStep ?? 'dashboard');
      return res;
    },
    [roles],
  );

  const refreshSession = useCallback(async () => {
    const meData = await authApi.me();
    setUser(meData.user);
    setRoles(Array.isArray(meData.roles) ? meData.roles : []);
    setActiveRole(meData.activeRole ?? null);
    setProfileFlags(meData.profileFlags);
    setNextStep(meData.nextStep ?? null);
    setStatus('signedIn');
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setPendingPhone('');
    resetToSignedOut();
  }, [resetToSignedOut]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      roles,
      activeRole,
      profileFlags,
      nextStep,
      otpLength,
      resendInSeconds,
      pendingPhone,
      pendingRoles,
      isNewUser,
      sendOtp,
      verifyOtp,
      selectRole,
      switchRole,
      refreshSession,
      logout,
      setUser,
    }),
    [
      status,
      user,
      roles,
      activeRole,
      profileFlags,
      nextStep,
      otpLength,
      resendInSeconds,
      pendingPhone,
      pendingRoles,
      isNewUser,
      sendOtp,
      verifyOtp,
      selectRole,
      switchRole,
      refreshSession,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

export function useOptionalAuth(): AuthContextValue | null {
  return useContext(AuthContext);
}
