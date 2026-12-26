import * as AppleAuthentication from "expo-apple-authentication";
import {
  GoogleSignin,
  isSuccessResponse,
} from "@react-native-google-signin/google-signin";
import { Platform } from "react-native";
import type { SocialCredential, SocialProvider } from "../backend/types";

const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

// Both providers are set up for iOS only. Apple sign-in ships with the OS;
// Google also needs this build's OAuth client id.
const providersForThisBuild = (): SocialProvider[] => {
  if (Platform.OS !== "ios") return [];
  if (!GOOGLE_IOS_CLIENT_ID) return ["apple"];
  return ["apple", "google"];
};

export const socialProviders = providersForThisBuild();

export const socialProviderLabel: Record<SocialProvider, string> = {
  apple: "Apple",
  google: "Google",
};

const requestAppleCredential = async (): Promise<SocialCredential | null> => {
  let credential: AppleAuthentication.AppleAuthenticationCredential;
  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL],
    });
  } catch (err) {
    if ((err as { code?: string }).code === "ERR_REQUEST_CANCELED") return null;
    throw err;
  }
  if (!credential.identityToken) {
    throw new Error("Apple did not return a sign-in token. Please try again.");
  }
  return {
    identityToken: credential.identityToken,
    authorizationCode: credential.authorizationCode ?? undefined,
  };
};

const requestGoogleCredential = async (): Promise<SocialCredential | null> => {
  if (!GOOGLE_IOS_CLIENT_ID) {
    throw new Error("Google sign-in is not set up in this version of the app.");
  }
  GoogleSignin.configure({ iosClientId: GOOGLE_IOS_CLIENT_ID });
  const response = await GoogleSignin.signIn();
  if (!isSuccessResponse(response)) return null;
  if (!response.data.idToken) {
    throw new Error("Google did not return a sign-in token. Please try again.");
  }
  return { identityToken: response.data.idToken };
};

// Runs the provider's native sign-in sheet. Resolves to the credential the
// backend verifies, or null when the user dismisses the sheet.
export const requestSocialCredential = (
  provider: SocialProvider,
): Promise<SocialCredential | null> =>
  provider === "apple"
    ? requestAppleCredential()
    : requestGoogleCredential();
