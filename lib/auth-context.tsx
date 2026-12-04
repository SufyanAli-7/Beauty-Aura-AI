"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { syncAuthCookies } from "@/lib/auth-cookies";

/**
 * Checks if a JWT token is expired or will expire within the given leeway window (seconds).
 */
export function isJwtExpiringSoon(token: string | null | undefined, leewaySeconds = 300): boolean {
  if (!token) return true;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.exp && typeof payload.exp === "number") {
      const now = Math.floor(Date.now() / 1000);
      return payload.exp <= now + leewaySeconds;
    }
    return false;
  } catch {
    return true;
  }
}

export interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  credits?: number;
  plan?: string;
  subscription_status?: string;
  stripe_customer_id?: string | null;
  stripe_subscription_id?: string | null;
  plan_period_end?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  credits: number;
  loading: boolean;
  setCredits: (newCredits: number) => void;
  refreshCredits: () => Promise<number>;
  signInWithEmail: (email: string, password: string) => Promise<{ data?: any; error?: any }>;
  signUpWithEmail: (email: string, password: string, name: string) => Promise<{ data?: any; error?: any }>;
  verifyEmailOtp: (email: string, otp: string, name?: string) => Promise<{ data?: any; error?: any }>;
  resendVerification: (email: string) => Promise<{ data?: any; error?: any }>;
  sendResetPasswordEmail: (email: string) => Promise<{ data?: any; error?: any }>;
  exchangeResetPasswordToken: (email: string, code: string) => Promise<{ data?: any; error?: any }>;
  resetPassword: (newPassword: string, otp?: string) => Promise<{ data?: any; error?: any }>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  credits: 50,
  loading: true,
  setCredits: () => {},
  refreshCredits: async () => 50,
  signInWithEmail: async () => ({ error: new Error("AuthContext not initialized") }),
  signUpWithEmail: async () => ({ error: new Error("AuthContext not initialized") }),
  verifyEmailOtp: async () => ({ error: new Error("AuthContext not initialized") }),
  resendVerification: async () => ({ error: new Error("AuthContext not initialized") }),
  sendResetPasswordEmail: async () => ({ error: new Error("AuthContext not initialized") }),
  exchangeResetPasswordToken: async () => ({ error: new Error("AuthContext not initialized") }),
  resetPassword: async () => ({ error: new Error("AuthContext not initialized") }),
  signInWithGoogle: async () => {},
  signOut: async () => {},
  refreshUser: async () => {},
});

/**
 * Ensures user information is saved in public.users table in Supabase database.
 * Assigns 50 free credits to new users upon signup.
 */
export async function syncUserToDatabase(
  user: { id: string; email?: string | null; user_metadata?: any; name?: string | null },
  fallbackName?: string
): Promise<UserProfile | null> {
  if (!user || !user.id) return null;

  try {
    const meta = user.user_metadata || {};
    const displayName =
      user.name ||
      meta.name ||
      meta.full_name ||
      fallbackName ||
      (user.email ? user.email.split("@")[0] : "") ||
      "Beauty Creator";

    const avatarUrl =
      meta.avatar_url ||
      meta.picture ||
      "";

    const { data: existingUser } = await supabase
      .from("users")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (existingUser) {
      const updates: Record<string, any> = {};
      if (!existingUser.name && displayName) {
        updates.name = displayName;
      }
      if (existingUser.credits == null) {
        updates.credits = 50;
      }
      if (!existingUser.plan) {
        updates.plan = "free";
      }
      if (!existingUser.subscription_status) {
        updates.subscription_status = "active";
      }
      if (avatarUrl && !existingUser.avatar_url) {
        updates.avatar_url = avatarUrl;
      }

      if (Object.keys(updates).length > 0) {
        const { data: updated } = await supabase
          .from("users")
          .update(updates)
          .eq("id", user.id)
          .select()
          .maybeSingle();
        return updated || existingUser;
      }
      return existingUser;
    }

    const { data: inserted, error: insertErr } = await supabase
      .from("users")
      .insert([
        {
          id: user.id,
          email: user.email || "",
          name: displayName,
          avatar_url: avatarUrl,
          credits: 50,
          plan: "free",
          subscription_status: "active",
        },
      ])
      .select()
      .maybeSingle();

    if (insertErr) {
      console.warn("User insert notice (handled by DB trigger or concurrent sync):", insertErr.message);
      const { data: rechecked } = await supabase
        .from("users")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();
      return rechecked;
    }

    return inserted;
  } catch (err) {
    console.error("Failed to sync user to database:", err);
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [credits, setCreditsState] = useState<number>(50);
  const [loading, setLoading] = useState<boolean>(true);

  const setCredits = useCallback((newCredits: number) => {
    setCreditsState(newCredits);
    setProfile((prev) => (prev ? { ...prev, credits: newCredits } : null));
  }, []);

  const refreshCredits = useCallback(async (): Promise<number> => {
    if (!user?.id) return credits;
    try {
      const res = await fetch(`/api/user/credits?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        if (typeof data.credits === "number") {
          setCredits(data.credits);
          return data.credits;
        }
      }
    } catch (e) {
      console.warn("Failed to refresh credits:", e);
    }
    return credits;
  }, [user?.id, credits, setCredits]);

  const hydrateAuth = useCallback(async () => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const session = sessionData?.session;

      if (!session?.user) {
        setUser(null);
        setProfile(null);
        setCreditsState(50);
        syncAuthCookies(null, null);
      } else {
        setUser(session.user);
        syncAuthCookies(session.access_token || null, session.user.id);
        const userProfile = await syncUserToDatabase(session.user);
        setProfile(userProfile);
        if (userProfile?.credits != null) {
          setCreditsState(userProfile.credits);
        }
      }
    } catch (e) {
      console.error("Auth hydration error:", e);
      setUser(null);
      setProfile(null);
      setCreditsState(50);
      syncAuthCookies(null, null);
    } finally {
      setLoading(false);
    }
  }, []);

  const ensureValidSession = useCallback(async (): Promise<boolean> => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const currentToken = sessionData?.session?.access_token || null;
      if (!currentToken || isJwtExpiringSoon(currentToken, 300)) {
        const { data, error } = await supabase.auth.refreshSession();
        if (!error && data?.session?.access_token) {
          syncAuthCookies(data.session.access_token, data.session.user?.id || user?.id);
          return true;
        }
      }
      return true;
    } catch (e) {
      console.warn("Session auto-refresh warning:", e);
      return false;
    }
  }, [user?.id]);

  useEffect(() => {
    let cancelled = false;

    void hydrateAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (cancelled) return;
      if (!session?.user) {
        setUser(null);
        setProfile(null);
        setCreditsState(50);
        syncAuthCookies(null, null);
        setLoading(false);
      } else {
        setUser(session.user);
        syncAuthCookies(session.access_token || null, session.user.id);
        const userProfile = await syncUserToDatabase(session.user);
        if (!cancelled) {
          setProfile(userProfile);
          if (userProfile?.credits != null) {
            setCreditsState(userProfile.credits);
          }
          setLoading(false);
        }
      }
    });

    const refreshInterval = setInterval(() => {
      if (!cancelled && typeof window !== "undefined") {
        void ensureValidSession();
      }
    }, 5 * 60 * 1000);

    const handleWakeup = () => {
      if (!cancelled && typeof document !== "undefined" && document.visibilityState === "visible") {
        void ensureValidSession();
      }
    };

    window.addEventListener("focus", handleWakeup);
    document.addEventListener("visibilitychange", handleWakeup);

    return () => {
      cancelled = true;
      clearInterval(refreshInterval);
      window.removeEventListener("focus", handleWakeup);
      document.removeEventListener("visibilitychange", handleWakeup);
      authListener?.subscription?.unsubscribe();
    };
  }, [hydrateAuth, ensureValidSession]);

  const signInWithEmail = async (email: string, password: string) => {
    const res = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (res.data?.user) {
      setUser(res.data.user);
      syncAuthCookies(res.data.session?.access_token || null, res.data.user.id);
      const userProfile = await syncUserToDatabase(res.data.user);
      setProfile(userProfile);
      if (userProfile?.credits != null) {
        setCreditsState(userProfile.credits);
      }
    }

    return res;
  };

  const signUpWithEmail = async (email: string, password: string, name: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const res = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, full_name: name },
        emailRedirectTo: `${origin}/auth/callback`,
      },
    });

    const requireEmailVerification = Boolean(res.data?.user && !res.data?.session);

    if (res.data?.user && res.data?.session) {
      setUser(res.data.user);
      syncAuthCookies(res.data.session.access_token || null, res.data.user.id);
      const userProfile = await syncUserToDatabase(res.data.user, name);
      setProfile(userProfile);
      setCreditsState(userProfile?.credits ?? 50);
    }

    return {
      data: res.data ? { ...res.data, requireEmailVerification } : undefined,
      error: res.error,
    };
  };

  const verifyEmailOtp = async (email: string, otp: string, name?: string) => {
    const res = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type: "signup",
    });

    if (res.data?.user) {
      setUser(res.data.user);
      syncAuthCookies(res.data.session?.access_token || null, res.data.user.id);
      const userProfile = await syncUserToDatabase(res.data.user, name);
      setProfile(userProfile);
      setCreditsState(userProfile?.credits ?? 50);
    }

    return res;
  };

  const resendVerification = async (email: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    return supabase.auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo: `${origin}/auth/callback`,
      },
    });
  };

  const sendResetPasswordEmail = async (email: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    return supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/auth/callback?next=/reset-password`,
    });
  };

  const exchangeResetPasswordToken = async (email: string, code: string) => {
    return supabase.auth.verifyOtp({
      email,
      token: code,
      type: "recovery",
    });
  };

  const resetPassword = async (newPassword: string) => {
    return supabase.auth.updateUser({
      password: newPassword,
    });
  };

  const signInWithGoogle = async () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback`,
        queryParams: { prompt: "select_account" },
      },
    });
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } finally {
      syncAuthCookies(null, null);
      setUser(null);
      setProfile(null);
      setCreditsState(50);
    }
  };

  const refreshUser = async () => {
    await hydrateAuth();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        credits,
        loading,
        setCredits,
        refreshCredits,
        signInWithEmail,
        signUpWithEmail,
        verifyEmailOtp,
        resendVerification,
        sendResetPasswordEmail,
        exchangeResetPasswordToken,
        resetPassword,
        signInWithGoogle,
        signOut,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
