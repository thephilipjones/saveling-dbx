import { create } from "zustand";
import type { Profile } from "@/types";

interface AuthState {
  token: string | null;
  familyId: string | null;
  familyName: string | null;
  activeProfile: Profile | null;

  setAuth: (token: string, familyId: string, familyName: string) => void;
  setActiveProfile: (profile: Profile) => void;
  clearProfile: () => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: localStorage.getItem("token"),
  familyId: localStorage.getItem("familyId"),
  familyName: localStorage.getItem("familyName"),
  activeProfile: JSON.parse(localStorage.getItem("activeProfile") || "null"),

  setAuth: (token, familyId, familyName) => {
    localStorage.setItem("token", token);
    localStorage.setItem("familyId", familyId);
    localStorage.setItem("familyName", familyName);
    set({ token, familyId, familyName });
  },

  setActiveProfile: (profile) => {
    localStorage.setItem("activeProfile", JSON.stringify(profile));
    localStorage.setItem("profileId", profile.id);
    set({ activeProfile: profile });
  },

  clearProfile: () => {
    localStorage.removeItem("activeProfile");
    localStorage.removeItem("profileId");
    set({ activeProfile: null });
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("familyId");
    localStorage.removeItem("familyName");
    localStorage.removeItem("activeProfile");
    localStorage.removeItem("profileId");
    set({ token: null, familyId: null, familyName: null, activeProfile: null });
  },

  isAuthenticated: () => !!get().token,
}));
