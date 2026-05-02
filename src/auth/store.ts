import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AuthUser } from "@/types/role";

interface AuthState {
    /** In-memory access token. NOT persisted — refresh flow rehydrates it. */
    accessToken: string | null;
    /** Refresh token persisted to localStorage. Replace with httpOnly cookie when backend supports it. */
    refreshToken: string | null;
    user: AuthUser | null;
    /** Have we tried at least one silent refresh on app boot? */
    bootstrapped: boolean;

    setSession: (input: {
        accessToken: string;
        refreshToken?: string | null;
        user: AuthUser;
    }) => void;
    setAccessToken: (token: string) => void;
    setUser: (user: AuthUser) => void;
    setBootstrapped: (value: boolean) => void;
    clear: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            accessToken: null,
            refreshToken: null,
            user: null,
            bootstrapped: false,

            setSession: ({ accessToken, refreshToken, user }) =>
                set((s) => ({
                    accessToken,
                    refreshToken: refreshToken ?? s.refreshToken,
                    user,
                })),
            setAccessToken: (accessToken) => set({ accessToken }),
            setUser: (user) => set({ user }),
            setBootstrapped: (bootstrapped) => set({ bootstrapped }),
            clear: () =>
                set({
                    accessToken: null,
                    refreshToken: null,
                    user: null,
                    bootstrapped: true,
                }),
        }),
        {
            name: "docsheba.auth",
            storage: createJSONStorage(() => localStorage),
            // Persist only the refresh token + user — access token stays in memory.
            partialize: (state) => ({
                refreshToken: state.refreshToken,
                user: state.user,
            }),
        },
    ),
);

export const getAccessToken = () => useAuthStore.getState().accessToken;
export const getRefreshToken = () => useAuthStore.getState().refreshToken;
