import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Release signing details live outside the repo, in ~/keys/route-planner/
// (created by setup-key.sh). Without that file the release build is unsigned.
val signingFile = File(System.getenv("HOME") ?: System.getProperty("user.home"), "keys/route-planner/signing.properties")
val signingProps = Properties().apply {
    if (signingFile.isFile) signingFile.inputStream().use { load(it) }
}

android {
    namespace = "io.github.newbroman.routeplanner"
    compileSdk = 36

    defaultConfig {
        applicationId = "io.github.newbroman.whichway"
        minSdk = 24
        targetSdk = 36
        versionCode = 13
        versionName = "0.8.1"
    }

    signingConfigs {
        if (signingFile.isFile) {
            create("release") {
                storeFile = File(signingProps.getProperty("storeFile"))
                storePassword = signingProps.getProperty("storePassword")
                keyAlias = signingProps.getProperty("keyAlias")
                keyPassword = signingProps.getProperty("keyPassword")
            }
        }
    }

    buildFeatures {
        buildConfig = true
    }

    buildTypes {
        debug {
            // Lets a sideloaded test build sit beside the Play build.
            applicationIdSuffix = ".debug"
            versionNameSuffix = "-debug"
        }
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.findByName("release")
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

// The web app is the single source of truth: copy it into the APK's assets
// before every build so the wrapper can never ship a stale page.
val syncAssets by tasks.registering(Exec::class) {
    workingDir = rootDir
    commandLine("bash", "sync-assets.sh")
}
tasks.named("preBuild") { dependsOn(syncAssets) }

dependencies {
    implementation("androidx.core:core-ktx:1.16.0")
    implementation("androidx.appcompat:appcompat:1.7.1")
    implementation("androidx.webkit:webkit:1.14.0")
    implementation("androidx.activity:activity-ktx:1.10.1")
    // Optional supporter payments (Supporter.kt), the same version as Forest Toolkit.
    implementation("com.android.billingclient:billing:8.3.0")
}
