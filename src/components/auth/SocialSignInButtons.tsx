import type { ReactNode } from "react";
import { Image, Linking, StyleSheet, Text, View } from "react-native";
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

// Apple's own logo glyph, which the iOS system font carries at this code point.
const APPLE_LOGO = "\uF8FF";

type SocialButtonProps = {
  label: string;
  labelColor: string;
  logo: ReactNode;
  disabled: boolean;
  onPress: () => void;
};

// Sized like the form's primary button. Apple requires its button to be black
// on white here and no smaller than the others, so every provider shares this.
const SocialButton = ({ label, labelColor, logo, disabled, onPress }: SocialButtonProps) => (
  <AppPressable
    onPress={onPress}
    disabled={disabled}
    style={[styles.button, disabled && styles.disabled]}
    accessibilityRole="button"
    accessibilityLabel={label}
    accessibilityState={{ disabled }}
  >
    <View style={styles.lockup}>
      <View style={styles.logo}>{logo}</View>
      <AppText variant="bodyLg" family="heading" style={{ color: labelColor }}>
        {label}
      </AppText>
    </View>
  </AppPressable>
);

const SocialSignInButtons = ({ providers, disabled, onPress }: Props) => (
  <View style={styles.wrapper}>
    <View style={styles.divider}>
      <View style={styles.rule} />
      <AppText variant="caption" color="muted">
        or
      </AppText>
      <View style={styles.rule} />
    </View>

    <View style={styles.buttons}>
      {providers.includes("apple") ? (
        <SocialButton
          label="Continue with Apple"
          labelColor={theme.social.appleText}
          logo={
            <Text style={styles.appleLogo} allowFontScaling={false}>
              {APPLE_LOGO}
            </Text>
          }
          disabled={disabled}
          onPress={() => onPress("apple")}
        />
      ) : null}
      {providers.includes("google") ? (
        <SocialButton
          label="Continue with Google"
          labelColor={theme.social.googleText}
          logo={
            <Image
              source={require("../../../assets/auth/google-g.png")}
              style={styles.googleLogo}
            />
          }
          disabled={disabled}
          onPress={() => onPress("google")}
        />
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
  button: {
    minHeight: 52,
    borderRadius: radius.lg,
    backgroundColor: theme.social.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  // Wide enough for the longest label, so both logos start at the same point.
  lockup: {
    minWidth: 188,
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
  },
  logo: {
    width: 24,
    alignItems: "center",
  },
  appleLogo: {
    fontFamily: "System",
    fontSize: 22,
    lineHeight: 26,
    color: theme.social.appleText,
  },
  googleLogo: {
    width: 20,
    height: 20,
  },
  consent: {
    textAlign: "center",
  },
});

export default SocialSignInButtons;
