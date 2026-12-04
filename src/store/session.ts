"use client";

/**
 * Client UI/session state only (language, signed-in demo user).
 * Domain data (requests, records, ...) lives behind `services`, not here.
 */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Lang, Role, UserProfile } from "@/types/domain";
import { demoUser } from "@/mocks/patient";

interface SessionState {
  lang: Lang;
  user: UserProfile | null;
  /** True once persisted state has been read from localStorage. */
  hydrated: boolean;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  signIn: (phone: string, lang: Lang) => void;
  switchRole: (role: Role) => void;
  signOut: () => void;
}

export const useSession = create<SessionState>()(
  persist(
    (set, get) => ({
      lang: "bn",
      user: null,
      hydrated: false,
      setLang: (lang) => set({ lang }),
      toggleLang: () => set({ lang: get().lang === "bn" ? "en" : "bn" }),
      signIn: (phone, lang) => set({ user: { ...demoUser, phone, preferredLanguage: lang }, lang }),
      switchRole: (role) => {
        const user = get().user ?? demoUser;
        set({ user: { ...user, role } });
      },
      signOut: () => set({ user: null }),
    }),
    {
      name: "shasthosheba:v1:session",
      storage: createJSONStorage(() => localStorage),
      partialize: ({ lang, user }) => ({ lang, user }),
      // Static HTML is rendered with defaults; read localStorage after mount
      // (see <Providers>) to avoid hydration mismatches.
      skipHydration: true,
    },
  ),
);
