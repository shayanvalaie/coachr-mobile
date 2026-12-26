# Coachr Mobile App

Run from this folder:

```bash
npm install
npm run start
```

Native targets:

```bash
npm run ios
npm run android
```

Backend switching is documented in `BACKEND_SWITCHING.md`.

## Before Production

### AdMob setup

Lineup generation interstitial ads require both AdMob app IDs and AdMob ad unit IDs.

App IDs are configured in `app.json` through the `react-native-google-mobile-ads` plugin:

- `androidAppId`
- `iosAppId`

These are not the same as the interstitial ad unit IDs used at runtime.

Before shipping a production build:

1. Create the iOS and Android apps in AdMob.
2. Create one `Interstitial` ad unit for iOS.
3. Create one `Interstitial` ad unit for Android.
4. Add the runtime ad unit IDs to `.env`:

```env
EXPO_PUBLIC_ENABLE_ADS=true
EXPO_PUBLIC_LINEUP_INTERSTITIAL_IOS=ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx
EXPO_PUBLIC_LINEUP_INTERSTITIAL_ANDROID=ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx
```

ID format reminder:

- App ID: `ca-app-pub-...~...`
- Ad unit ID: `ca-app-pub-.../...`

After changing `.env`, restart Expo and rebuild the native app.

## Apple and Google sign-in

Both are iOS-only and need a new native build (they add native modules).

Apple sign-in works once the build carries the Sign in with Apple entitlement, which `ios.usesAppleSignIn` and the `expo-apple-authentication` plugin in `app.json` add. EAS enables the capability on the App ID during the build.

Google sign-in stays hidden until an iOS OAuth client id is configured:

1. In Google Cloud Console, create an OAuth client of type iOS for bundle id `io.coachrapp.mobile`.
2. Add `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=<id>.apps.googleusercontent.com` to `.env` and to each build profile's `env` in `eas.json`.
3. Add the plugin to `app.json` with the reversed client id as the URL scheme:

```json
["@react-native-google-signin/google-signin", { "iosUrlScheme": "com.googleusercontent.apps.<id>" }]
```

4. Set `GOOGLE_CLIENT_IDS` on the backend to the same client id.
