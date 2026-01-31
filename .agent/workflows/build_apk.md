---
description: Build an Android APK for the project using Capacitor
---

This workflow will help you set up Capacitor and prepare your project for Android APK generation.

1.  **Install Capacitor Dependencies**
    We need to install the Capacitor CLI and the Android platform.
    ```bash
    npm install @capacitor/core
    npm install -D @capacitor/cli @capacitor/android
    ```

2.  **Initialize Capacitor**
    Initialize Capacitor with your app name and package ID.
    ```bash
    npx cap init "Matematik Dünyası" "com.matematikdunyasi.app" --web-dir dist
    ```

3.  **Build the Web Project**
    Build your React application to generate the `dist` folder.
    ```bash
    npm run build
    ```

4.  **Add Android Platform**
    Add the Android platform to your Capacitor project.
    ```bash
    npx cap add android
    ```

5.  **Sync Project**
    Copy your web assets to the Android project.
    ```bash
    npx cap sync
    ```

6.  **Open in Android Studio**
    To generate the final APK, you need to open the project in Android Studio.
    ```bash
    npx cap open android
    ```
    *Once Android Studio opens:*
    1.  Wait for Gradle sync to finish.
    2.  Go to **Build** > **Build Bundle(s) / APK(s)** > **Build APK(s)**.
    3.  Locate the generated APK in `android/app/build/outputs/apk/debug/app-debug.apk`.

    > **Note:** You must have Android Studio installed on your computer to perform the final build step.
