plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "online.luxwash.jarvis"
    compileSdk = 35

    defaultConfig {
        applicationId = "online.luxwash.jarvis"
        minSdk = 29
        targetSdk = 35
        versionCode = 1
        versionName = "0.1.0-mvp"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            // Release-signing komt pas als de app verder gaat dan sideload-debug.
            // Signing key zet Gert-Jan zelf als repo-secret, nooit via chat.
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
    // Fase 2: Vosk offline wakeword (Apache-2.0), nog niet actief in fase 1.
    // implementation("com.alphacephei:vosk-android:0.3.47")
}
