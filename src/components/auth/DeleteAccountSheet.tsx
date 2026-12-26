import { useRef, useState } from "react";
import { Alert, Linking, ScrollView, StyleSheet } from "react-native";
import { AppText, Button, Input, Sheet } from "../ui";
import { useBackendAuth } from "../../hooks/useBackendAuth";
import { requestSocialCredential, socialProviderLabel } from "../../lib/auth/socialIdentity";
import { backendClient } from "../../lib/backend/client";
import type { AccountDeletionProof, SocialCredential, SocialProvider } from "../../lib/backend/types";
import { space } from "../../theme/tokens";

type Props = { onClose: () => void };

export default function DeleteAccountSheet({ onClose }: Props) {
  const { session } = useBackendAuth();
  // Sessions stored before Apple/Google sign-in shipped list no methods; every
  // such account has a password. Empty while the session is still loading.
  const signInMethods = session ? session.user.signInMethods ?? ["password"] : [];
  const hasPassword = signInMethods.includes("password");
  const linkedProviders = signInMethods.filter((method): method is SocialProvider => method !== "password");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitting = useRef(false);

  const remove = async (proof: AccountDeletionProof) => {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError(null);
    try {
      const result = await backendClient.auth.deleteAccount(proof);
      if (result.error) throw result.error;
      setPassword("");
      onClose();
      Alert.alert(
        "Account deleted",
        result.cleanupError
          ? "Your account and its private data were deleted. Some data could not be cleared from this device, but saved credentials can no longer access the deleted account. Apple subscription billing is not canceled."
          : "Your account and its private data were deleted. Remember: any Apple subscription must be canceled separately in App Store settings.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete your account. Please try again.");
      setBusy(false);
      submitting.current = false;
    }
  };

  // Passwordless accounts prove ownership by signing in with the linked provider again.
  const removeWithProvider = async (provider: SocialProvider) => {
    setError(null);
    let credential: SocialCredential | null;
    try {
      credential = await requestSocialCredential(provider);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Unable to confirm with ${socialProviderLabel[provider]}. Please try again.`);
      return;
    }
    if (credential === null) return;
    await remove({ provider, identityToken: credential.identityToken });
  };

  const confirm = (onConfirmed: () => void) => {
    if (submitting.current) return;
    Alert.alert("Permanently delete account?", "This cannot be undone. Your Apple subscription will not be canceled.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete account", style: "destructive", onPress: onConfirmed },
    ]);
  };

  const confirmWithPassword = () => {
    if (!password) return;
    confirm(() => { void remove({ password }); });
  };

  return (
    <Sheet visible keyboard title="Delete account" onClose={() => { if (!submitting.current) onClose(); }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <AppText color="secondary">
          Permanently delete your account, teams, rosters, games, saved lineups, and personal requests. This cannot be undone. Shared leagues and rules remain without your personal data or creator attribution.
        </AppText>
        <AppText color="secondary">
          Deleting your account does not cancel your Apple subscription. Cancel it in your App Store subscription settings to stop future billing.
        </AppText>
        <Button label="Manage Apple subscription" variant="secondary" disabled={busy} onPress={() => {
          Linking.openURL("https://apps.apple.com/account/subscriptions").catch(() => {
            setError("Unable to open subscriptions. Open Settings > your name > Subscriptions to cancel your Apple plan.");
          });
        }} />
        {hasPassword ? (
          <Input label="Current password" accessibilityLabel="Current password" value={password}
            onChangeText={setPassword} secureTextEntry textContentType="password" autoComplete="current-password"
            autoCapitalize="none" autoCorrect={false} editable={!busy} returnKeyType="done" onSubmitEditing={confirmWithPassword} />
        ) : null}
        {error ? <AppText color="danger" accessibilityLiveRegion="polite">{error}</AppText> : null}
        {hasPassword ? (
          <Button label="Delete account" variant="danger" disabled={!password} loading={busy} onPress={confirmWithPassword} />
        ) : linkedProviders.map((provider) => (
          <Button key={provider} label={`Confirm with ${socialProviderLabel[provider]} and delete`} variant="danger" loading={busy}
            onPress={() => confirm(() => { void removeWithProvider(provider); })} />
        ))}
        <Button label="Cancel" variant="ghost" disabled={busy} onPress={onClose} />
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({ content: { gap: space.md, paddingBottom: space.sm } });
