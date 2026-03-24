// User context for managing login and premium state

export type UserTier = "anonymous" | "free" | "premium";

export interface UserState {
  tier: UserTier;
  isLoggedIn: boolean;
  hasKYC: boolean;
  name?: string;
  email?: string;
  picture?: string;
}

export const defaultUser: UserState = {
  tier: "anonymous",
  isLoggedIn: false,
  hasKYC: false,
};
