

## 📁 Quick Directory Reference (high‑level)
```
Roster/
├─ app/                     # Android module
│   ├─ src/main/
│   │   ├─ java/            # (empty, we use Kotlin)
│   │   └─ kotlin/com/roster/app/
│   │       ├─ data/                # Persistence & settings
│   │       │   ├─ ExcelParser.kt    # Parses local Excel files into `RosterEntry`
│   │       │   ├─ RosterRepository.kt # CRUD for roster entries (Room/Datastore placeholder)
│   │       │   └─ SettingsManager.kt   # DataStore wrapper for user prefs (Google‑Drive link, image map, shift config)
│   │       ├─ model/               # Data models
│   │       │   └─ Models.kt        # `RosterEntry` data class (includes `userImageUri`)
│   │       ├─ ui/                  # UI layer (Compose)
│   │       │   ├─ components/       # Re‑usable glass‑morphism UI primitives
│   │       │   │   ├─ GlassComponents.kt   # `GlassBackground`, `GlassCard`, `GlassPill`
│   │       │   │   └─ ShiftCard.kt        # Card UI for a single shift entry (avatar, name, shift pill, time)
│   │       │   ├─ theme/            # Styling
│   │       │   │   ├─ Color.kt        # Color palette (primary, secondary accents, glass colors)
│   │       │   │   ├─ Type.kt         # Typography definitions (SF Pro/Inter‑style)
│   │       │   │   └─ Theme.kt        # Dark‑mode MaterialTheme using the glass palette
│   │       │   ├─ views/            # Screen‑level composables
│   │       │   │   ├─ RosterViews.kt   # Daily, Weekly, Monthly roster screens
│   │       │   │   └─ ... (other view files)
│   │       │   ├─ MainScreen.kt      # Entry point – navigation host, bottom bar, container composables
│   │       │   ├─ SettingsScreen.kt  # App settings UI (Google Sheet, API key, shift config)
│   │       │   ├─ RotationSettingsScreen.kt # UI for rotation‑logic configuration
│   │       │   └─ RosterViewModel.kt # Central ViewModel – state flows, business logic, image handling
│   └─ build.gradle.kts      # Module Gradle script (Compose, Material3, Gson, DataStore, etc.)
├─ gradle/                  # Gradle wrapper files
├─ gradlew / gradlew.bat     # Wrapper executables
├─ build.gradle.kts          # Project‑level Gradle script (plugins, repositories)
└─ settings.gradle.kts       # Includes the `app` module
```

---

## 🎯 Key Components at a Glance

### **Data Layer**
- **AppDatabase.kt** – Room database singleton
- **RosterRepository.kt** – Repository pattern; syncs API ↔ local DB
- **ExcelParser.kt** – Parses `.xlsx` → `RosterEntry` objects
- **SettingsManager.kt** – DataStore wrapper for persistent preferences

### **Model**
- **Models.kt** – `RosterEntry`, `User`, `SportsEvent`, `SheetResponse`

### **Business Logic**
- **RotationCalculator.kt** – Calculates shift type (Day/Night/Off) based on rotation pattern
- **AlarmReceiver.kt** – BroadcastReceiver for shift reminders

### **UI – Screens**
- **MainScreen.kt** – Root NavHost + bottom navigation bar
- **RosterViews.kt** – Daily/Weekly/Monthly roster views
- **SettingsScreen.kt** – User preferences & configuration
- **RotationSettingsScreen.kt** – Shift rotation setup
- **OnboardingScreen.kt** – Initial app setup

### **UI – Components & Theme**
- **GlassComponents.kt** – Reusable glass-morphism UI primitives
- **ShiftCard.kt** – Card component for shift display
- **Color.kt, Type.kt, Theme.kt** – Design system

### **ViewModel**
- **RosterViewModel.kt** – Central state management; coordinates all layers

---

## 🏗️ Architecture & Data Flow

### **MVVM with Clean Architecture**
```
Compose UI ← (StateFlow)
    ↓
RosterViewModel (Business Logic & State)
    ↓
RosterRepository (Data Access)
    ├─ Room Database (Local Cache)
    └─ Retrofit API (Google Sheets)
```

### **Loading & Displaying Roster**
1. App starts → `MainActivity` initializes: Room DB, SettingsManager, ViewModel
2. Seed data from `assets/roster.xlsx` if DB empty
3. ViewModel exposes `rosterEntries: StateFlow<List<RosterEntry>>`
4. UI subscribes to StateFlow → **auto-recomposes on changes**
5. User edits shift → ViewModel updates DB & syncs to API
6. DB change triggers Room's Flow → UI updates reactively

### **Alarm Scheduling with Commute Awareness**
```
User enables alarm on shift
    ↓
ViewModel.scheduleAlarm(entry) called
    ↓
If GPS mode:
  - Get device location
  - Query Google Distance Matrix API
  - Fetch commute time (+ 15 min buffer)
    ↓
Calculate alarm time:
  alarm_time = shift_start - max(offset, commute_time)
    ↓
Schedule via AlarmManager.setExactAndAllowWhileIdle()
    ↓
At alarm_time: AlarmReceiver fires → posts notification
```

### **Settings Persistence (DataStore)**
```
User modifies setting in UI
    ↓
ViewModel.saveSetting() → SettingsManager.saveSetting()
    ↓
DataStore atomically writes to disk
    ↓
DataStore Flow emits new value
    ↓
ViewModel StateFlow updates
    ↓
UI recomposes with new setting
```

---

## 🛠️ How to Build

### **Debug Build**
```bash
./gradlew assembleDebug
# Output: app/build/outputs/apk/debug/app-debug.apk
```

### **Release Build**
```bash
./gradlew assembleRelease
# Output: app/build/outputs/apk/release/app-release.apk
```

**Build Pipeline**: Kotlin Compile → Compose IR → DEX → APK Package → Sign

---

## 📦 Key Dependencies
1. **Gradle Wrapper** (`gradlew` / `gradlew.bat`) guarantees a reproducible Gradle version (8.2).  
2. Running `./gradlew assembleDebug` triggers the **debug** build variant:
   * **Kotlin compilation** → `app:compileDebugKotlin`
   * **Resource merging** → `app:mergeDebugResources`
   * **Compose UI compilation** (including the glass‑morphism components)
   * **Packaging** → `app:packageDebug` creates `app-debug.apk`
3. The final APK is emitted at:
   `app/build/outputs/apk/debug/app-debug.apk`

---

## 📦 Key Dependencies (declared in `app/build.gradle.kts`)
| Dependency | Purpose |
|------------|---------|
| `androidx.compose.ui:ui` | Core Jetpack Compose runtime |
| `androidx.compose.material3:material3` | Material‑3 components & theming |
| `androidx.activity:activity-compose` | `ComponentActivity` with Compose support |
| `androidx.lifecycle:lifecycle-viewmodel-compose` | ViewModel integration |
| `androidx.datastore:datastore-preferences` | Simple key‑value storage for settings |
| `com.google.code.gson:gson` | JSON serialization for rotation pattern & image map |
| `androidx.navigation:navigation-compose` | Navigation host & composable destinations |
| `androidx.compose.foundation:foundation` | LazyColumn, LazyRow, scrolling utilities |
| **(optional)** `io.coil‑kt:coil-compose` | Image loading – referenced in comments for future avatar support |

---

## 📄 File‑by‑File Quick Reference
### Data Layer
- **`ExcelParser.kt`** – Reads an Excel (`.xlsx`) file via `androidx.activity.result` URI and returns a list of `RosterEntry` objects.
- **`RosterRepository.kt`** – Holds an in‑memory list of entries (placeholder for Room/SQL). Provides `allRoster` flow and CRUD helpers.
- **`SettingsManager.kt`** – Wraps `DataStore<Preferences>`; exposes flows for:
  * `selectedUser`
  * `googleDriveLink`
  * `userImagesJson`
  * rotation‑related settings (`rotationEnabled`, `rotationStartDate`, `rotationPatternJson`, `rotationApplyToAll`).
  * Helper `save*` functions to persist values.

### Model
- **`Models.kt`** – Defines `RosterEntry` (date, name, role, shift, shiftStart, alarm flags, `userImageUri`).

### UI – Core Components
- **`GlassComponents.kt`** – Implements the glass‑morphism look:
  * `GlassBackground` – full‑screen blurred surface.
  * `GlassCard` – frosted card with rounded corners and subtle border.
  * `GlassPill` – small rounded label for shift types.
- **`ShiftCard.kt`** – Uses `GlassCard` + `GlassPill` to display a roster entry. Includes placeholder for Coil `AsyncImage`.

### Theme
- **`Color.kt`** – Palette constants (`PrimaryAccent`, `SecondaryAccentDay`, `SecondaryAccentNight`, `SecondaryAccentLeave`, `SecondaryAccentOff`, `GlassWhite`, `GlassBorder`, `DarkIndigo`, `DeepViolet`, `SoftPurple`, `TextPrimary`, `TextSecondary`).
- **`Type.kt`** – Typography hierarchy (displayLarge, headlineMedium, titleLarge, bodyLarge, labelMedium, etc.) using a sans‑serif font family.
- **`Theme.kt`** – Provides a dark‑mode `MaterialTheme` that swaps in the custom color scheme and the typography defined above.

### Screens / Views
- **`RosterViews.kt`** – Contains composables for the three roster screens:
  * `DailyView` – vertical list of `ShiftCard`s for a selected date.
  * `WeeklyView` – grid‑like week view with sticky day headers.
  * `MonthlyView` – calendar layout with day tiles.
- **`MainScreen.kt`** – Root composable:
  * Sets up `NavHost` (onboarding, main roster, settings, rotation settings, shift details).
  * Provides a floating glass bottom navigation bar.
  * Hosts the `MainContainer` which switches between roster, analytics, profile, and menu screens.
- **`SettingsScreen.kt`** – UI for Google Sheet URL, API key, and shift‑system configuration. Uses `GlassBackground`/`GlassCard` for a premium look.
- **`RotationSettingsScreen.kt`** – UI to enable/disable rotation, set anchor date, edit pattern sequence, and apply to all users. Utilises `GlassBackground`, `GlassCard`, and custom `TimeRangeRow`/`SettingsTextField` helpers.
- **`ShiftDetailsScreen`** (inside `MainScreen.kt`) – Bottom‑sheet showing detailed shift info.

### ViewModel
- **`RosterViewModel.kt`** – Central state holder:
  * Flows for roster entries, selected user, Google‑Drive link, user‑image map.
  * Navigation state (`currentScreen`).
  * Functions to import Excel, save images, toggle rotation, and update shift configuration.
  * Provides derived `displayedEntries` that merges rotation logic (not shown in this summary but used by the views).

---

## 🚀 Building the APK yourself
```bash
# From the project root
./gradlew assembleDebug   # Windows: .\gradlew.bat assembleDebug
```
The command runs the full compile‑package pipeline and produces:
```
app/build/outputs/apk/debug/app-debug.apk
```
You can install it on a device or emulator with:
```bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

---

## � Database Schema

### **Roster Table**
```sql
CREATE TABLE roster (
    date TEXT,              -- YYYY-MM-DD
    name TEXT,              -- Employee name
    role TEXT,              -- Job title
    shift TEXT,             -- Day/Night/Leave/Off
    shiftStart TEXT,        -- HH:mm
    alarmOffset INT,        -- Minutes before shift
    alarmEnabled BOOL,      -- Notification enabled
    commuteMode TEXT,       -- GPS or Manual
    swapWith TEXT,          -- Swap partner (nullable)
    updatedBy TEXT,         -- Last editor
    timestamp LONG,         -- Epoch millis
    shiftColor INT,         -- ARGB color
    userImageUri TEXT,      -- Avatar URL
    PRIMARY KEY (date, name)
);
```

### **DataStore Preferences** (Encrypted key-value)
- `googleDriveLink`: Google Sheets base URL
- `googleApiKey`: Distance Matrix API key
- `userImagesJson`: JSON map of name → image URI
- `rotationEnabled/Pattern/StartDate`: Shift rotation config
- `dayShiftStart/End`, `nightShiftStart/End`: Shift times
- `is3ShiftSystem`: Toggle 2-shift vs 3-shift
- `teamMappingsJson`, `teamLeadsJson`: Team metadata

---

## 🔐 Permissions Required

| Permission | Purpose |
|-----------|---------|
| `INTERNET` | Google Sheets & Maps APIs |
| `ACCESS_FINE_LOCATION` | GPS for commute calculation |
| `ACCESS_COARSE_LOCATION` | Fallback location |
| `POST_NOTIFICATIONS` | Alarm reminders (Android 13+) |
| `SCHEDULE_EXACT_ALARM` | Precise alarm timing |
| `RECEIVE_BOOT_COMPLETED` | Reschedule alarms on reboot |

---

## 📱 **PLAY STORE PUBLISHING CHECKLIST**

### **Before You Submit**

1. **Generate Release Keystore** (one-time)
   ```bash
   keytool -genkey -v -keystore release.keystore \
     -keyalg RSA -keysize 2048 -validity 10000 -alias app_key
   ```
   ⚠️ **Store securely!** Password cannot be recovered if lost.

2. **Update Build Configuration** (`app/build.gradle.kts`)
   ```kotlin
   versionCode = 1          // Increment each release
   versionName = "1.0.0"    // Semantic versioning
   minSdk = 26              // Android 8.0+
   targetSdk = 34           // Latest Play Store requirement
   ```

3. **AndroidManifest.xml Compliance**
   - ✅ All permissions declared
   - ✅ All components exported properly (Android 12+)
   - ✅ Activities, receivers, services listed

4. **App Store Assets**
   - **Icon**: 512×512 PNG (safe zone: 48 dp minimum)
   - **Screenshots**: 2-8 per device type (phone, tablet)
   - **Feature Graphic**: 1024×500 PNG (banner)
   - **Short Description** (80 characters)
   - **Full Description** (4000 characters)
   - **Privacy Policy**: External URL required
   - **Contact Email**: Support contact

5. **Justify Permissions**
   - `ACCESS_FINE_LOCATION`: Commute time calculation
   - `POST_NOTIFICATIONS`: Shift reminders
   - `SCHEDULE_EXACT_ALARM`: Alarm functionality

6. **Testing**
   - ✅ Test on Android 8.0 through 14+
   - ✅ Multiple screen sizes (phone, tablet)
   - ✅ Offline functionality
   - ✅ Alarm notifications work
   - ✅ Location permissions request properly
   - ✅ Large Excel file loading

7. **Code Obfuscation** (`app/build.gradle.kts`)
   ```kotlin
   buildTypes {
       release {
           isMinifyEnabled = true
           proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
       }
   }
   ```
   - Test release APK locally before uploading
   - Obfuscation can break reflection if not configured properly

8. **Build Release Bundle**
   ```bash
   # Recommended: Android App Bundle (supports device-specific optimization)
   ./gradlew bundleRelease
   # Output: app/build/outputs/bundle/release/app-release.aab
   
   # Or traditional APK for manual install testing
   ./gradlew assembleRelease
   # Output: app/build/outputs/apk/release/app-release.apk
   ```

### **Submission Steps**

1. **Create Developer Account**
   - Go to [play.google.com/apps/publish](https://play.google.com/apps/publish)
   - Pay $25 one-time fee
   - Complete identity verification

2. **Log into Google Play Console**
   - Create new app
   - Fill in package name (cannot change later!)
   - Select category: Productivity / Business
   - Complete content rating questionnaire

3. **Create App Listing**
   - Add title, short description
   - Upload icon, screenshots, feature graphic
   - Write full description (justify permission usage)
   - Add privacy policy URL
   - Provide support contact email

4. **Upload & Review**
   - **Option A** (Recommended): Upload AAB to Production track
   - **Option B** (Optional): Test in Closed Testing track first
   - Click **Submit for Review**
   - Google reviews (typically 1-3 hours)

5. **Address Policy Violations**
   - If rejected, fix issues & resubmit
   - Common reasons:
     - ❌ Location permission not justified
     - ❌ Notification spam
     - ❌ Missing privacy policy
     - ❌ Misleading claims
     - ❌ Broken functionality

### **Play Store Compliance Requirements**

- ✅ **No Malware**: Google scans APK with VirusTotal
- ✅ **Privacy**: Clearly state data collection & usage
- ✅ **Location**: Only when user actively requests it
- ✅ **Notifications**: User-configurable, no spam
- ✅ **Alarm Permissions**: Only for shift reminders (legitimate use case)
- ✅ **Behavior**: No fake downloads, honest descriptions
- ✅ **Accessibility**: Minimum standards for screen readers

### **Post-Launch**

- 📊 Monitor reviews & ratings
- 🐛 Track crashes (recommend Firebase Crashlytics)
- 📱 Test on real devices from Play Console
- 🔄 Staged rollout: 5% → 10% → 25% → 100%
- 💬 Respond to user feedback
- 🔧 Push updates (increment `versionCode`)

### **Release Signing Configuration**

Store credentials securely (use environment variables or CI/CD secrets):

```bash
./gradlew bundleRelease \
  -Pandroid.injected.signing.store.file=/path/to/release.keystore \
  -Pandroid.injected.signing.store.password=<PASSWORD> \
  -Pandroid.injected.signing.key.alias=app_key \
  -Pandroid.injected.signing.key.password=<PASSWORD>
```

Or in `gradle.properties` (for CI/CD):
```properties
RELEASE_STORE_FILE=release.keystore
RELEASE_STORE_PASSWORD=<PASSWORD>
RELEASE_KEY_ALIAS=app_key
RELEASE_KEY_PASSWORD=<PASSWORD>
```

---

## 🚀 Quick Start

```bash
# Clone & navigate to project
cd Roster

# Build debug APK
./gradlew assembleDebug

# Install on device/emulator
adb install -r app/build/outputs/apk/debug/app-debug.apk

# View logs
adb logcat | grep "Roster"
```

---

## 📚 Project Summary

The **Roster** app is a production-ready Android application demonstrating modern Jetpack Compose development with:
- ✅ **Reactive State Management** (StateFlow, DataStore)
- ✅ **Local Persistence** (Room Database)
- ✅ **API Integration** (Retrofit with Google Sheets)
- ✅ **Smart Alarm Scheduling** (Commute-aware with GPS)
- ✅ **Glass-morphism UI** (Material Design 3)
- ✅ **Background Tasks** (WorkManager, AlarmManager)
- ✅ **Excel Parsing** (Apache POI)


