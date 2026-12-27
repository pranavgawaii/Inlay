interface Navigator { readonly globalPrivacyControl?: boolean }
interface AccountMetadata {
  inlayName?: string;
  inlaySaved?: Record<string, boolean | null>;
}
interface InlayUser {
  id: string;
  fullName?: string | null;
  username?: string | null;
  primaryEmailAddress?: {emailAddress: string} | null;
  unsafeMetadata?: AccountMetadata;
  hasImage?: boolean;
  imageUrl?: string;
  updateMetadata(options: {unsafeMetadata: AccountMetadata}): Promise<unknown>;
}
interface ClerkClient {
  user: InlayUser | null;
  session: {status: string} | null;
  load(options: {standardBrowser: boolean; ui: boolean}): Promise<void>;
  signOut(options: {redirectUrl: string}): Promise<void>;
  handleRedirectCallback(options: Record<string, string>): Promise<void>;
}
interface Window { Clerk?: ClerkClient }
