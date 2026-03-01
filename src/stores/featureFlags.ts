import { create } from 'zustand'

interface FeatureFlags {
  push_notifications: boolean
  email_reply_parsing: boolean
  advanced_analytics: boolean
  announcement_scheduling: boolean
  document_watermarking: boolean
  mfa_required_managers: boolean
}

interface FeatureFlagsStore {
  flags: FeatureFlags
  isLoaded: boolean
  setFlags: (flags: Partial<FeatureFlags>) => void
  setLoaded: (loaded: boolean) => void
}

// Default flags for v1.0
const defaultFlags: FeatureFlags = {
  push_notifications: false, // v1.1
  email_reply_parsing: false, // v1.1
  advanced_analytics: false, // v1.1
  announcement_scheduling: true,
  document_watermarking: true,
  mfa_required_managers: true,
}

export const useFeatureFlagsStore = create<FeatureFlagsStore>((set) => ({
  flags: defaultFlags,
  isLoaded: false,
  setFlags: (flags) =>
    set((state) => ({
      flags: { ...state.flags, ...flags },
    })),
  setLoaded: (loaded) => set({ isLoaded: loaded }),
}))

// Convenience hook for checking a single flag
export function useFeatureFlag(key: keyof FeatureFlags): boolean {
  return useFeatureFlagsStore((state) => state.flags[key])
}
