import os
import shutil
import zipfile

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST_DIR = os.path.join(BASE_DIR, 'dist')
ANDROID_DIR = os.path.join(BASE_DIR, 'android-project')
OUTPUT_ZIP = os.path.join(BASE_DIR, 'public', 'HostelPass-Android-Studio-Project.zip')

print(f"Building Android project from: {BASE_DIR}")

# 1. Clean previous build
if os.path.exists(ANDROID_DIR):
    shutil.rmtree(ANDROID_DIR)

# 2. Create directory structure
dirs_to_create = [
    'gradle/wrapper',
    'app',
    'app/src/main/java/com/smart/hostelpass',
    'app/src/main/res/layout',
    'app/src/main/res/values',
    'app/src/main/res/xml',
    'app/src/main/res/mipmap-hdpi',
    'app/src/main/res/mipmap-mdpi',
    'app/src/main/res/mipmap-xhdpi',
    'app/src/main/res/mipmap-xxhdpi',
    'app/src/main/res/mipmap-xxxhdpi',
    'app/src/main/assets/www'
]

for d in dirs_to_create:
    os.makedirs(os.path.join(ANDROID_DIR, d), exist_ok=True)

# 3. Create root build.gradle
with open(os.path.join(ANDROID_DIR, 'build.gradle'), 'w') as f:
    f.write('''// Top-level build file for Hostel Pass Management System Android App
buildscript {
    repositories {
        google()
        mavenCentral()
    }
    dependencies {
        classpath 'com.android.tools.build:gradle:8.2.2'
    }
}

allprojects {
    repositories {
        google()
        mavenCentral()
    }
}

task clean(type: Delete) {
    delete rootProject.buildDir
}
''')

# 4. Create settings.gradle
with open(os.path.join(ANDROID_DIR, 'settings.gradle'), 'w') as f:
    f.write('''pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "HostelPass"
include ':app'
''')

# 5. Create gradle.properties
with open(os.path.join(ANDROID_DIR, 'gradle.properties'), 'w') as f:
    f.write('''org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.nonTransitiveRClass=true
''')

# 6. Create gradle/wrapper/gradle-wrapper.properties
with open(os.path.join(ANDROID_DIR, 'gradle', 'wrapper', 'gradle-wrapper.properties'), 'w') as f:
    f.write('''distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.2-bin.zip
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
''')

# 7. Create app/build.gradle
with open(os.path.join(ANDROID_DIR, 'app', 'build.gradle'), 'w') as f:
    f.write('''plugins {
    id 'com.android.application'
}

android {
    namespace 'com.smart.hostelpass'
    compileSdk 34

    defaultConfig {
        applicationId "com.smart.hostelpass"
        minSdk 24
        targetSdk 34
        versionCode 1
        versionName "1.0.0"

        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
    compileOptions {
        sourceCompatibility JavaVersion.VERSION_1_8
        targetCompatibility JavaVersion.VERSION_1_8
    }
}

dependencies {
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'com.google.android.material:material:1.11.0'
    implementation 'androidx.swiperefreshlayout:swiperefreshlayout:1.1.0'
    implementation 'androidx.webkit:webkit:1.10.0'
}
''')

# 8. Create app/proguard-rules.pro
with open(os.path.join(ANDROID_DIR, 'app', 'proguard-rules.pro'), 'w') as f:
    f.write('''# Add project specific ProGuard rules here.
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
''')

# 9. Create app/src/main/AndroidManifest.xml
with open(os.path.join(ANDROID_DIR, 'app', 'src', 'main', 'AndroidManifest.xml'), 'w') as f:
    f.write('''<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Essential permissions for modern web app in Android -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="true"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:fullBackupContent="@xml/backup_rules"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher"
        android:supportsRtl="true"
        android:theme="@style/Theme.HostelPass"
        android:usesCleartextTraffic="true"
        android:hardwareAccelerated="true"
        android:networkSecurityConfig="@xml/network_security_config"
        tools:targetApi="31">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:windowSoftInputMode="adjustResize"
            android:theme="@style/Theme.HostelPass">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>

</manifest>
''')

# 10. Create app/src/main/res/xml/network_security_config.xml
with open(os.path.join(ANDROID_DIR, 'app', 'src', 'main', 'res', 'xml', 'network_security_config.xml'), 'w') as f:
    f.write('''<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="true">
        <trust-anchors>
            <certificates src="system" />
            <certificates src="user" />
        </trust-anchors>
    </base-config>
</network-security-config>
''')

# 11. Create backup rules
with open(os.path.join(ANDROID_DIR, 'app', 'src', 'main', 'res', 'xml', 'backup_rules.xml'), 'w') as f:
    f.write('''<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
    <include domain="sharedpref" path="."/>
</full-backup-content>
''')

with open(os.path.join(ANDROID_DIR, 'app', 'src', 'main', 'res', 'xml', 'data_extraction_rules.xml'), 'w') as f:
    f.write('''<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
    <cloud-backup>
        <include domain="sharedpref" path="."/>
    </cloud-backup>
</data-extraction-rules>
''')

# 12. Create values (strings, colors, styles)
with open(os.path.join(ANDROID_DIR, 'app', 'src', 'main', 'res', 'values', 'strings.xml'), 'w') as f:
    f.write('''<resources>
    <string name="app_name">Hostel Pass</string>
</resources>
''')

with open(os.path.join(ANDROID_DIR, 'app', 'src', 'main', 'res', 'values', 'colors.xml'), 'w') as f:
    f.write('''<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="primary_burgundy">#6b1d2f</color>
    <color name="primary_dark">#4a1220</color>
    <color name="accent_amber">#d97706</color>
    <color name="status_bar_color">#501421</color>
    <color name="background_light">#fcfbf9</color>
</resources>
''')

with open(os.path.join(ANDROID_DIR, 'app', 'src', 'main', 'res', 'values', 'styles.xml'), 'w') as f:
    f.write('''<resources>
    <style name="Theme.HostelPass" parent="Theme.MaterialComponents.Light.NoActionBar">
        <item name="colorPrimary">@color/primary_burgundy</item>
        <item name="colorPrimaryDark">@color/status_bar_color</item>
        <item name="colorAccent">@color/accent_amber</item>
        <item name="android:statusBarColor">@color/status_bar_color</item>
        <item name="android:windowBackground">@color/background_light</item>
    </style>
</resources>
''')

# 13. Create app/src/main/res/layout/activity_main.xml
with open(os.path.join(ANDROID_DIR, 'app', 'src', 'main', 'res', 'layout', 'activity_main.xml'), 'w') as f:
    f.write('''<?xml version="1.0" encoding="utf-8"?>
<androidx.coordinatorlayout.widget.CoordinatorLayout 
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#fcfbf9">

    <androidx.swiperefreshlayout.widget.SwipeRefreshLayout
        android:id="@+id/swipeRefreshLayout"
        android:layout_width="match_parent"
        android:layout_height="match_parent">

        <WebView
            android:id="@+id/webView"
            android:layout_width="match_parent"
            android:layout_height="match_parent" />

    </androidx.swiperefreshlayout.widget.SwipeRefreshLayout>

    <!-- Sleek Top Loading Bar -->
    <ProgressBar
        android:id="@+id/progressBar"
        style="?android:attr/progressBarStyleHorizontal"
        android:layout_width="match_parent"
        android:layout_height="3dp"
        android:indeterminate="false"
        android:max="100"
        android:progressDrawable="@android:drawable/progress_horizontal"
        android:visibility="gone" />

</androidx.coordinatorlayout.widget.CoordinatorLayout>
''')

# 14. Create MainActivity.java with robust WebView configurations
with open(os.path.join(ANDROID_DIR, 'app', 'src', 'main', 'java', 'com', 'smart', 'hostelpass', 'MainActivity.java'), 'w') as f:
    f.write('''package com.smart.hostelpass;

import android.annotation.SuppressLint;
import android.content.Context;
import android.graphics.Bitmap;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.ConsoleMessage;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.ProgressBar;
import android.widget.Toast;

import androidx.activity.OnBackPressedCallback;
import androidx.appcompat.app.AppCompatActivity;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;

/**
 * Hostel Pass Management System - Android Native Container
 * Powered by Android WebView with offline assets & live fallback
 */
public class MainActivity extends AppCompatActivity {

    private WebView webView;
    private SwipeRefreshLayout swipeRefreshLayout;
    private ProgressBar progressBar;
    private long backPressedTime = 0;

    // The live hosted cloud URL for the portal
    public static final String LIVE_URL = "https://ais-pre-hk7kp2gnfd4nu3555yqecb-276493606988.asia-northeast1.run.app";
    // Local offline bundled fallback path
    public static final String LOCAL_URL = "file:///android_asset/www/index.html";

    @Override
    @SuppressLint("SetJavaScriptEnabled")
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        webView = findViewById(R.id.webView);
        swipeRefreshLayout = findViewById(R.id.swipeRefreshLayout);
        progressBar = findViewById(R.id.progressBar);

        configureWebSettings();
        configureWebClients();
        configureSwipeRefresh();
        configureBackNavigation();

        // Load app
        loadHostelApp();
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void configureWebSettings() {
        WebSettings settings = webView.getSettings();

        // Enable JavaScript for interactive SPA logic
        settings.setJavaScriptEnabled(true);

        // Enable DOM Storage (localStorage) so sessions & student passes persist
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);

        // Viewport and responsiveness
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);

        // File access for local asset loading
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);

        // Cache mode: Prefer cache when offline
        if (isNetworkAvailable()) {
            settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        } else {
            settings.setCacheMode(WebSettings.LOAD_CACHE_ELSE_NETWORK);
        }

        // Mixed content handling for secure assets
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
    }

    private void configureWebClients() {
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                super.onPageStarted(view, url, favicon);
                progressBar.setVisibility(View.VISIBLE);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                progressBar.setVisibility(View.GONE);
                swipeRefreshLayout.setRefreshing(false);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                // If live URL failed, switch gracefully to local bundled assets
                if (request.isForMainFrame() && !view.getUrl().startsWith("file://")) {
                    view.loadUrl(LOCAL_URL);
                }
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int newProgress) {
                progressBar.setProgress(newProgress);
                if (newProgress == 100) {
                    progressBar.setVisibility(View.GONE);
                }
            }

            @Override
            public boolean onConsoleMessage(ConsoleMessage consoleMessage) {
                return super.onConsoleMessage(consoleMessage);
            }
        });
    }

    private void configureSwipeRefresh() {
        swipeRefreshLayout.setColorSchemeColors(
            getResources().getColor(R.color.primary_burgundy)
        );
        swipeRefreshLayout.setOnRefreshListener(() -> {
            webView.reload();
        });
    }

    private void configureBackNavigation() {
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack();
                } else {
                    if (System.currentTimeMillis() - backPressedTime < 2000) {
                        finish();
                    } else {
                        backPressedTime = System.currentTimeMillis();
                        Toast.makeText(MainActivity.this, "Press back again to exit Hostel Pass", Toast.LENGTH_SHORT).show();
                    }
                }
            }
        });
    }

    private void loadHostelApp() {
        if (isNetworkAvailable()) {
            webView.loadUrl(LIVE_URL);
        } else {
            webView.loadUrl(LOCAL_URL);
        }
    }

    private boolean isNetworkAvailable() {
        ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm == null) return false;
        NetworkCapabilities capabilities = cm.getNetworkCapabilities(cm.getActiveNetwork());
        return capabilities != null && (
            capabilities.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) ||
            capabilities.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) ||
            capabilities.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET)
        );
    }
}
''')

# 15. Copy bundled web assets from dist/ to app/src/main/assets/www/
if os.path.exists(DIST_DIR):
    for item in os.listdir(DIST_DIR):
        s = os.path.join(DIST_DIR, item)
        d = os.path.join(ANDROID_DIR, 'app', 'src', 'main', 'assets', 'www', item)
        if os.path.isdir(s):
            shutil.copytree(s, d, dirs_exist_ok=True)
        else:
            shutil.copy2(s, d)
    print("Copied built web assets from /dist to Android assets/www/")

# 16. Copy icons to mipmap folders
icon_src = os.path.join(BASE_DIR, 'public', 'pwa-192x192.png')
if os.path.exists(icon_src):
    for folder in ['mipmap-hdpi', 'mipmap-mdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi']:
        target_file = os.path.join(ANDROID_DIR, 'app', 'src', 'main', 'res', folder, 'ic_launcher.png')
        shutil.copy2(icon_src, target_file)

# 17. Create Comprehensive README.md for Android Studio
with open(os.path.join(ANDROID_DIR, 'README.md'), 'w') as f:
    f.write('''# Hostel Pass Management System - Android Studio Project

This is a complete, pre-configured Android Studio project for the **Hostel Pass Management System**.

## 🚀 How to Build APK in Android Studio (3 Simple Steps)

### Step 1: Open the Project
1. Download & Extract this folder.
2. Launch **Android Studio** (Hedgehog, Iguana, Jellyfish, Ladybug, or any recent version).
3. Click **Open** (or `File > Open...`).
4. Select this folder (`HostelPass-Android-Studio-Project`).
5. Wait ~30 to 60 seconds while Gradle synchronizes all dependencies.

### Step 2: Test on Emulator or Physical Phone
- Connect your Android phone via USB (with **USB Debugging** enabled in Developer Options) OR create an Android Virtual Device (AVD).
- Click the green **Run (▶)** button in the top toolbar.
- The Hostel Pass app will launch immediately on your screen!

### Step 3: Generate the Installable APK File (.apk)
1. In Android Studio top menu, click:  
   **Build > Build Bundle(s) / APK(s) > Build APK(s)**
2. In the bottom right corner, click the **locate** link when the notification pops up:  
   `APK(s) generated successfully for 1 module. locate`
3. Your installable APK is located at:  
   `app/build/outputs/apk/debug/app-debug.apk`
4. Send this `app-debug.apk` via WhatsApp, Bluetooth, Google Drive, or USB to any Android phone and tap to install!

## 📱 Features Included in this Android App
- **Dual Offline & Online Engine**: Loads the cloud app when internet is active, falls back to high-speed local assets when offline.
- **Persistent LocalStorage**: All student passes, login sessions, warden approvals, and fine histories stay saved inside Android WebStorage.
- **Pull-To-Refresh**: Swipe down from top anytime to refresh passes.
- **Hardware Back Button**: Smooth back navigation with double-tap to exit confirmation.
- **Edge-to-Edge Responsive Layout**: Optimized for both phones and tablets.
''')

# 18. Zip the entire android-project directory into public/
print(f"Creating zip archive at: {OUTPUT_ZIP}")
with zipfile.ZipFile(OUTPUT_ZIP, 'w', zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk(ANDROID_DIR):
        for file in files:
            full_path = os.path.join(root, file)
            # Create a clean archive path with top folder name
            rel_path = os.path.relpath(full_path, os.path.dirname(ANDROID_DIR))
            zipf.write(full_path, rel_path)

zip_size_kb = os.path.getsize(OUTPUT_ZIP) / 1024
print(f"Successfully generated Android Studio ZIP: {OUTPUT_ZIP} ({zip_size_kb:.1f} KB)")
