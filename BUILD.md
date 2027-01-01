# Build the Kunuu Study App APK

Install first (on a computer): Node.js 20 or newer, and Android Studio (with its Android SDK and JDK 21).

Open a terminal in this folder and run:

    npm install @capacitor/core@7 @capacitor/android@7 @capacitor/local-notifications@7
    npm install -D @capacitor/cli@7
    npx cap add android
    npx cap sync android
    npx cap open android

In Android Studio, wait for Gradle sync, then choose Build > Build APK(s) (menu names vary by version).
The file is at android/app/build/outputs/apk/debug/app-debug.apk. Copy it to your phone and install it.

After changing www/index.html, run `npx cap sync android` and build again.

Notes
- The debug APK is for testing. Play Store needs a signed app bundle (Build > Generate Signed Bundle).
- Test on a real phone: notification permission, timer end with the app closed, focus sound, back button.
- The font loads from Google Fonts; offline, the phone's system font is used.
