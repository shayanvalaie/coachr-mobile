import * as AppleAuthentication from "expo-apple-authentication";
import { Image, Linking, StyleSheet, View } from "react-native";
import { AppPressable, AppText } from "../ui";
import type { SocialProvider } from "../../lib/backend/types";
import { PRIVACY_URL, TERMS_URL } from "../../lib/privacy/contracts";
import { theme } from "../../theme/colors";
import { radius, space } from "../../theme/tokens";

type Props = {
  providers: SocialProvider[];
  disabled: boolean;
  onPress: (provider: SocialProvider) => void;
};

const BUTTON_HEIGHT = 44;

const SocialSignInButtons = ({ providers, disabled, onPress }: Props) => (
  <View style={styles.wrapper}>
    <View style={styles.divider}>
      <View style={styles.rule} />
      <AppText variant="caption" color="muted">
        or
      </AppText>
      <View style={styles.rule} />
    </View>

    {/* The native Apple button has no disabled state, so the group blocks
        touches and dims as one. */}
    <View
      style={[styles.buttons, disabled && styles.disabled]}
      pointerEvents={disabled ? "none" : "auto"}
    >
      {providers.includes("apple") ? (
        <AppleAuthentication.AppleAuthenticationButton
          buttonType={
            AppleAuthentication.AppleAuthenticationButtonType.CONTINUE
          }
          buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
          cornerRadius={radius.lg}
          style={styles.appleButton}
          onPress={() => onPress("apple")}
        />
      ) : null}
      {providers.includes("google") ? (
        <AppPressable
          onPress={() => onPress("google")}
          style={styles.googleButton}
          accessibilityRole="button"
          accessibilityLabel="Continue with Google"
        >
          <Image
            source={require("../../../assets/auth/google-g.png")}
            style={styles.googleLogo}
          />
          <AppText style={styles.googleLabel}>Continue with Google</AppText>
        </AppPressable>
      ) : null}
    </View>

    <AppText variant="caption" color="muted" style={styles.consent}>
      By continuing, you agree to the{" "}
      <AppText
        variant="caption"
        family="heading"
        color="secondary"
        accessibilityRole="link"
        onPress={() => {
          void Linking.openURL(PRIVACY_URL);
        }}
      >
        Privacy Policy
      </AppText>{" "}
      and{" "}
      <AppText
        variant="caption"
        family="heading"
        color="secondary"
        accessibilityRole="link"
        onPress={() => {
          void Linking.openURL(TERMS_URL);
        }}
      >
        Terms of Use
      </AppText>
      .
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    gap: space.sm,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
  },
  rule: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.border.strong,
  },
  buttons: {
    gap: space.xs + 2,
  },
  disabled: {
    opacity: 0.5,
  },
  appleButton: {
    width: "100%",
    height: BUTTON_HEIGHT,
  },
  googleButton: {
    height: BUTTON_HEIGHT,
    borderRadius: radius.lg,
    backgroundColor: theme.social.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space.xs,
  },
  googleLogo: {
    width: 18,
    height: 18,
  },
  // Matches the system type Apple draws inside its own button so the two
  // read as a pair.
  googleLabel: {
    fontFamily: "System",
    fontSize: 19,
    lineHeight: 23,
    fontWeight: "500",
    color: theme.social.text,
  },
  consent: {
    textAlign: "center",
  },
});

export default SocialSignInButtons;
