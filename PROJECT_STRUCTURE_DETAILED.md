# Project Structure & Build Overview

A production-ready Android roster management application built with **Jetpack Compose**, **Room Database**, **Retrofit**, and **WorkManager** for smart shift scheduling with commute-aware alarms.

---

## 📁 Directory Tree (Complete)

```
Roster/
├─ app/                                      # Android Application Module
│   ├─ src/main/
│   │   ├─ AndroidManifest.xml              # App permissions & component declarations
│   │   ├─ kotlin/com/roster/app/
│   │   │   ├─ MainActivity.kt              # Entry point; initializes DI & ViewModel
│   │   │   │
│   │   │   ├─ api/
│   │   │   │   ├─ GoogleSheetApi.kt        # Retrofit interface for Google Apps Script endpoints
│   │   │   │   └─ DistanceMatrixApi.kt    # Google Maps Distance Matrix API client
│   │   │   │
│   │   │   ├─ data/                        # Data Layer: Persistence, Networking, Configuration
│   │   │   │   ├─ AppDatabase.kt           # Room database singleton; houses RosterDao
│   │   │   │   ├─ RosterDao.kt             # Room DAO for CRUD operations on RosterEntry
│   │   │   │   ├─ RosterRepository.kt      # Repository pattern; syncs with API & local DB
│   │   │   │   ├─ ExcelParser.kt           # Parses .xlsx files into RosterEntry objects
│   │   │   │   ├─ SettingsManager.kt       # DataStore wrapper for persistent user preferences
│   │   │   │   └─ [Other data files]       # Additional data utilities
│   │   │   │
│   │   │   ├─ model/
│   │   │   │   └─ Models.kt                # Data classes: RosterEntry, User, SportsEvent, SheetResponse
│   │   │   │
│   │   │   ├─ ui/                          # UI Layer: Screens, Components, ViewModel
│   │   │   │   ├─ RosterViewModel.kt       # Central ViewModel; manages state & business logic
│   │   │   │   ├─ MainScreen.kt            # Root navigation container with bottom bar
│   │   │   │   ├─ MainApp.kt               # App entry composable
│   │   │   │   ├─ OnboardingScreen.kt      # Initial setup UI (Google Sheet, API key config)
│   │   │   │   ├─ SettingsScreen.kt        # Settings UI (Google Drive, shift times, rotation config)
│   │   │   │   ├─ RotationSettingsScreen.kt # UI for shift rotation patterns
│   │   │   │   ├─ components/
│   │   │   │   │   ├─ GlassComponents.kt   # Reusable glass-morphism UI primitives
│   │   │   │   │   ├─ ShiftCard.kt         # Card UI for single shift entry with avatar & pill
│   │   │   │   │   ├─ EditShiftDialog.kt   # Modal for shift editing
│   │   │   │   │   └─ [Other components]   # Additional UI components
│   │   │   │   ├─ theme/
│   │   │   │   │   ├─ Color.kt             # Color palette (accents, glass colors, text colors)
│   │   │   │   │   ├─ Type.kt              # Typography definitions (Material 3 hierarchy)
│   │   │   │   │   └─ Theme.kt             # Dark-mode MaterialTheme combining colors & typography
│   │   │   │   └─ views/
│   │   │   │       ├─ RosterViews.kt       # Daily/Weekly/Monthly roster view composables
│   │   │   │       ├─ SportsEventsView.kt  # Sports event calendar UI
│   │   │   │       └─ [Other view screens] # Additional screen composables
│   │   │   │
│   │   │   ├─ logic/
│   │   │   │   ├─ RotationCalculator.kt    # Calculates shift type based on rotation pattern
│   │   │   │   ├─ AlarmScheduler.kt        # Schedules alarms with commute awareness
│   │   │   │   └─ [Other business logic]   # Additional algorithms & helpers
│   │   │   │
│   │   │   └─ alarm/
│   │   │       ├─ AlarmReceiver.kt         # BroadcastReceiver for shift alarms
│   │   │       ├─ SportsAlarmReceiver.kt  # BroadcastReceiver for sports event alarms
│   │   │       └─ BootReceiver.kt          # Reschedules alarms on device boot
│   │   │
│   │   ├─ res/                             # Android resources
│   │   │   ├─ drawable/                   # Vector drawables, images (logo, icons)
│   │   │   ├─ values/                     # Colors, strings, dimensions
│   │   │   ├─ layout/                     # XML layouts (if any legacy UI exists)
│   │   │   └─ xml/                        # Backup rules, data extraction policy
│   │   │
│   │   └─ assets/
│   │       └─ roster.xlsx                 # Default roster Excel file for seeding
│   │
│   ├─ build/                               # Build output directory (auto-generated)
│   └─ build.gradle.kts                    # Module-level Gradle configuration
│
├─ gradle/                                  # Gradle wrapper configuration
│   └─ wrapper/
│       └─ gradle-wrapper.properties        # Gradle version specification
│
├─ gradle-8.2/                             # Local Gradle distribution
│   ├─ bin/                                # Gradle executables
│   ├─ lib/                                # Gradle libraries & plugins
│   └─ [Other Gradle files]
│
├─ backend/
│   └─ Code.gs                             # Google Apps Script for Google Sheets integration
│
├─ build.gradle.kts                        # Project-level Gradle build configuration
├─ settings.gradle.kts                     # Gradle settings & module inclusion
├─ gradlew / gradlew.bat                   # Gradle wrapper executables (Linux/Windows)
├─ gradle.properties                       # Gradle properties (build timeout, memory, etc.)
├─ local.properties                        # Local SDK paths (ignored in version control)
├─ README.md                               # Quick start guide
├─ PROJECT_STRUCTURE.md                    # This file
└─ sony.jfif                               # Reference image or test asset
```

---

## 🔄 Data Flow & Component Architecture

### System Overview
```
┌─────────────────────────────────────────────────────────────────┐
│                     Android App (Roster)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              UI Layer (Compose)                          │   │
│  │  ┌─────────────────────────────────────────────────────┐ │   │
│  │  │ MainScreen (NavHost + Bottom Navigation)            │ │   │
│  │  │  ├─ RosterViews (Daily/Weekly/Monthly)             │ │   │
│  │  │  ├─ SettingsScreen                                 │ │   │
│  │  │  ├─ OnboardingScreen                               │ │   │
│  │  │  └─ RotationSettingsScreen                         │ │   │
│  │  │     ↓ collects state from ↓                        │ │   │
│  │  │ RosterViewModel (StateFlows, Business Logic)       │ │   │
│  │  └─────────────────────────────────────────────────────┘ │   │
│  │        ↓ manages           ↓ communicates              │   │
│  └──────────┼─────────────────┼──────────────────────────────┘   │
│             │                 │                                   │
│  ┌──────────┴──────┐  ┌──────┴─────────────────────────────────┐│
│  │   Data Layer    │  │      Business Logic Layer             ││
│  ├─────────────────┤  ├─────────────────────────────────────────┤
│  │ RosterRepository│  │ RotationCalculator                      ││
│  │  ├─ allRoster   │  │ AlarmScheduler                          ││
│  │  ├─ insertAll   │  │ ExcelParser                             ││
│  │  └─ updateEntry │  │                                         ││
│  │     ↓           │  │                                         ││
│  │ AppDatabase     │  └─────────────────────────────────────────┘
│  │ (Room DAO)      │           ↓ uses                           │
│  │                 │  SettingsManager (DataStore)              │
│  │ SettingsManager │   └─ User preferences                     │
│  │ (DataStore)     │   └─ API keys & URLs                      │
│  │                 │   └─ Shift configuration                  │
│  └─────────────────┘   └─ Rotation settings                    │
│        ↓                                                         │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              External APIs / Services                   │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │ Retrofit                                                │   │
│  │  ├─ GoogleSheetApi (Apps Script endpoint)              │   │
│  │  └─ DistanceMatrixApi (Google Maps)                    │   │
│  │                                                         │   │
│  │ AlarmManager                                            │   │
│  │  ├─ Shift reminders                                    │   │
│  │  └─ Sports event alerts                                │   │
│  │                                                         │   │
│  │ WorkManager                                             │   │
│  │  └─ Background sync & rescheduling                     │   │
│  │                                                         │   │
│  │ Location Services                                       │   │
│  │  └─ GPS commute time calculation                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
       ↓                           ↓
   ┌──────────────────┐    ┌──────────────────┐
   │  Google Sheets   │    │ Google Maps      │
   │  (via Apps       │    │ Distance Matrix  │
   │   Script)        │    │ API              │
   └──────────────────┘    └──────────────────┘
```

### Data Flow: Loading & Displaying Roster

1. **App Launch** (`MainActivity.onCreate`)
   - Initialize Room database singleton
   - Initialize SettingsManager (DataStore)
   - Create RosterRepository & RosterViewModel
   - Seed data from `assets/roster.xlsx` if database is empty

2. **ViewModel State Management** (`RosterViewModel`)
   - Expose `rosterEntries: StateFlow<List<RosterEntry>>`
   - Collect from `repository.allRoster` (Room DAO continuous query)
   - Expose user preferences: `selectedUser`, `googleDriveLink`, `userImagesJson`

3. **UI Rendering** (Compose)
   - `MainScreen` hosts NavHost with navigation destinations
   - `RosterViews` (Daily/Weekly/Monthly) subscribe to `viewModel.rosterEntries`
   - `ShiftCard` component renders each `RosterEntry` with:
     - Avatar image from `userImagesJson` or `globalImage`
     - Shift type pill (`Day`, `Night`, `Leave`, `Swap`)
     - Name, shift time, and alarm status

4. **User Interaction** (Edit Shift)
   - User opens `EditShiftDialog` → calls `viewModel.updateEntry(updatedEntry)`
   - ViewModel calls `repository.updateEntry()` → updates local database & syncs to Google Sheets
   - Database change triggers Room's `Flow` → UI recomposes automatically

### Data Flow: Alarm Scheduling

1. **Rotation Logic** (`RotationCalculator`)
   - If rotation is enabled in settings, calculate shift type for date: `(date - startDate) % cycleLength`
   - Determines which segment in rotation pattern applies

2. **Alarm Scheduling** (`AlarmScheduler` / `RosterViewModel`)
   - For each roster entry on the selected date:
     - If `commuteMode = "GPS"`: Query Google Distance Matrix API with user's location
     - Fetch commute time + add 15-min buffer
     - Calculate alarm time: `shiftStart - max(alarmOffset, commuteTime + 15min)`
   - Schedule exact alarm via `AlarmManager` with `PendingIntent`

3. **Alarm Trigger** (Runtime)
   - `AlarmReceiver` (BroadcastReceiver) fires at scheduled time
   - Post notification via `NotificationManager`
   - `BootReceiver` listens for `BOOT_COMPLETED` and reschedules all alarms

### Settings Persistence (`SettingsManager`)

- **DataStore Keys**:
  - `googleDriveLink`: Base URL for Google Sheet
  - `googleApiKey`: For Distance Matrix API
  - `userImagesJson`: JSON map of `name -> imageUri`
  - `rotationEnabled / rotationStartDate / rotationPatternJson`: Rotation config
  - `dayShiftStart, dayShiftEnd, nightShiftStart, nightShiftEnd`: Shift times
  - `is3ShiftSystem`: Toggle 2-shift vs 3-shift system

- All settings are exposed as reactive `Flow<T>` → converted to `StateFlow` in ViewModel → consumed by UI

---

## 📊 File-by-File Detailed Reference

### **Core Application Entry**

#### MainActivity.kt
- **Purpose**: Application entry point for the Android runtime
- **Responsibilities**:
  - Initialize Room database singleton
  - Create SettingsManager for DataStore access
  - Instantiate ExcelParser for roster loading
  - Setup manual dependency injection (no Hilt for simplicity)
  - Create RosterViewModel with all dependencies
  - Seed database from `assets/roster.xlsx` if empty
  - Call `setContent { Theme { MainApp() } }` to render Compose UI
- **Key Components**: `ComponentActivity`, `lifecycleScope.launch`, `Retrofit` setup

---

### **Data Layer**

#### AppDatabase.kt
- **Purpose**: Room database abstraction layer
- **Functionality**:
  - Defines `@Database` annotation with entities (`RosterEntry`)
  - Provides `RosterDao` abstract interface
  - Implements singleton pattern with `getDatabase()` companion function
  - Thread-safe using `synchronized` block
  - Enables `fallbackToDestructiveMigration()` for dev convenience
- **Database Tables**: `roster` (primary keys: `date`, `name`)

#### RosterDao (in AppDatabase.kt)
- **Purpose**: Data Access Object for roster CRUD operations
- **Query Methods**:
  - `getAllRoster(): Flow<List<RosterEntry>>` → reactive updates
  - `getAllRosterOneShot(): List<RosterEntry>` → synchronous snapshot
  - `insertAll(entries: List<RosterEntry>)` → batch insert/update
  - `clearAll()` → delete all entries

#### RosterRepository.kt
- **Purpose**: Repository pattern; bridges UI, ViewModel, and data sources
- **Key Flows**:
  - `allRoster: Flow<List<RosterEntry>>` → exposes all entries from DAO
- **Methods**:
  - `refreshRoster()` → fetch from Google Sheets API, update local DB
  - `seedFromAssets()` → load default roster from `assets/roster.xlsx`
  - `updateEntry()` → sync single entry to API & local DB
  - `insertAll()` → batch persist entries
- **External Dependencies**: `GoogleSheetApi` (Retrofit), `RosterDao` (Room)

#### ExcelParser.kt
- **Purpose**: Parse Excel (`.xlsx`) files into `RosterEntry` objects
- **Algorithm**:
  1. Open file from URI using `ContentResolver`
  2. Read date row (row 0) → extract column-to-date mapping
  3. Iterate through employee rows (starting row 2)
  4. Extract shift data from cells, parse cell background colors for shift type
  5. Create `RosterEntry` objects with parsed data
- **Key Extractions**: 
  - Date from cell value or header row
  - Employee name from first column
  - Shift type from cell content & color
  - Shift start time from predefined map or extraction
- **Dependencies**: Apache POI (WorkbookFactory, Cell parsing)

#### SettingsManager.kt
- **Purpose**: Persistent user preferences via DataStore
- **Exposed Flows**:
  - `selectedUser`, `googleDriveLink`, `googleApiKey`: User config
  - `userImagesJson`: JSON map of employee name → image URI
  - `rotationEnabled`, `rotationStartDate`, `rotationPatternJson`: Shift rotation
  - `dayShiftStart`, `dayShiftEnd`, `nightShiftStart`, `nightShiftEnd`: Shift times
  - `is3ShiftSystem`: System configuration
  - `teamMappingsJson`, `teamLeadsJson`, `globalImage`: Team metadata
- **Save Methods**: `saveSelectedUser()`, `saveRotationSettings()`, etc.
- **DataStore Backend**: Protobuf-based key-value store (thread-safe, atomic writes)

---

### **Model Layer**

#### Models.kt
- **RosterEntry** Data Class
  - Fields: `date`, `name`, `role`, `shift`, `shiftStart`, `alarmOffset`, `alarmEnabled`, `commuteMode`, `swapWith`, `updatedBy`, `timestamp`, `shiftColor`, `userImageUri`
  - Room entity with composite primary key (`date`, `name`)
  - Color field stored as ARGB integer
  - Image URI optional (null if no avatar)
  
- **User** Data Class
  - Fields: `email`, `name`, `role`, `team`, `isLead`
  - Represents user profile from Google Sheets

- **SportsEvent** Data Class
  - Fields: `id`, `startTime`, `durationHours`, `description`, `channel`, `source`, `circuitId`, `telecast`, `excelVersion`
  - IST epoch millis for time
  - Computed `endTime` property

- **SheetResponse<T>** Generic Data Class
  - Wrapper for Google Apps Script API responses
  - Fields: `status`, `data`, `message`

---

### **Business Logic Layer**

#### RotationCalculator.kt
- **Purpose**: Calculates shift type based on rotation pattern
- **Data Classes**:
  - `RotationSegment`: `type` (Day/Night/Off), `days` (duration)
  - `RotationSettingsData`: `enabled`, `startDate`, `pattern`
  
- **Algorithm** (`calculateShift`):
  1. If rotation disabled or invalid → return null
  2. Parse start date from YYYY-MM-DD string
  3. Calculate cycle length = sum of all segment days
  4. Calculate `dayInCycle = (date - startDate) % cycleLength`
  5. Iterate segments, accumulate days → find matching segment
  6. Return segment type (Day/Night/Off/etc.)

- **Handles**:
  - Negative dates (dates before rotation start) via `Math.floorMod`
  - Invalid date formats gracefully
  - Cyclic wrapping for ongoing rotation

---

### **UI Layer: ViewModel**

#### RosterViewModel.kt **(427 lines)**
- **Purpose**: Central state management & business logic orchestration
- **Exposed StateFlows** (UI-subscribed):
  - `rosterEntries`: Current roster data from database
  - `selectedUser`, `googleDriveLink`, `userImagesJson`, `teamMappingsJson`, `globalImage`: Settings
  - `viewType` (DAY/WEEK/MONTH), `selectedDate`, `currentScreen`, `showAppSwitcher`: UI state
  
- **Key Methods**:
  - `setViewType()`, `setSelectedDate()`, `setCurrentScreen()`: Update UI state
  - `uploadExcelFile()`: Trigger Excel file picker, parse, insert to DB
  - `saveGoogleSheetUrl()`, `saveRotationSettings()`: Persist user config
  - `scheduleAlarm()`: Calculate commute time (GPS) → schedule AlarmManager
  - `updateShift()`: Update single entry → sync to API & DB
  - `getFilteredRoster()`: Filter by date, view type, user selection
  
- **Integration**:
  - Collects from `RosterRepository.allRoster`
  - Uses `SettingsManager` for preferences
  - Calls `ExcelParser.parseRoster()` on user files
  - Queries `DistanceMatrixApi` for commute times
  - Posts alarms via `AlarmManager`

---

### **UI Layer: Screens & Components**

#### MainScreen.kt **(794 lines)**
- **Purpose**: Root navigation container
- **Architecture**:
  - `NavHost` with routes: `onboarding`, `roster`, `settings`, `rotationSettings`, `shiftDetails`
  - `GlassBottomNavigation` floating bar with icons
  - Drawer or navigation panel for quick access
  
- **Composables**:
  - `MainApp()`: Entry point → route based on settings
  - Navigation event handling & state updates
  - Transition animations between screens

#### OnboardingScreen.kt
- **Purpose**: Initial setup wizard
- **Steps**:
  1. Google Sheet URL input
  2. Google API key configuration
  3. Shift times customization (2-shift vs 3-shift)
  4. Commute preferences (GPS/manual)
  
- **Outputs**: Saves to SettingsManager

#### SettingsScreen.kt
- **Purpose**: User preferences & configuration
- **Sections**:
  - Google integration (Sheet URL, API keys)
  - Image mapping (upload user avatars)
  - Shift configuration (times, 2-shift/3-shift toggle)
  - Alarm preferences
  - Notification settings
  
- **Interactions**:
  - File pickers for images
  - Text input fields for URLs/keys
  - Toggle switches for features

#### RotationSettingsScreen.kt
- **Purpose**: Configure shift rotation patterns
- **Inputs**:
  - Enable/disable rotation
  - Start date (YYYY-MM-DD)
  - Add/remove rotation segments (type + days)
  - Apply to all users toggle
  
- **Output**: Serializes `RotationSettingsData` to JSON → saves via SettingsManager

#### GlassComponents.kt
- **Purpose**: Reusable glass-morphism UI primitives
- **Components**:
  - `GlassBackground()`: Full-screen blurred background with gradient overlay
  - `GlassCard()`: Frosted card with semi-transparent background, rounded corners, border
  - `GlassPill()`: Small rounded label for shift types (Day/Night/Leave/Off)
  
- **Styling**:
  - Blur effect via `blurBackground()`
  - Semi-transparent white (`GlassWhite` with alpha)
  - Subtle border in `GlassBorder` color

#### ShiftCard.kt
- **Purpose**: Composable card for single roster entry
- **Displays**:
  - Employee avatar (AsyncImage from URI or placeholder)
  - Employee name
  - Shift pill (colored badge: Day/Night/Leave/Off)
  - Shift start time
  - Alarm status (icon if enabled)
  
- **Interactions**:
  - Click to open shift details/edit dialog
  - Long-press for context menu

#### EditShiftDialog.kt
- **Purpose**: Modal for editing shift entry
- **Fields**:
  - Shift type selector
  - Start time picker
  - Alarm enabled toggle
  - Commute mode (GPS/manual)
  - Notes/swapWith field
  
- **Submit**: Calls `viewModel.updateShift()`

#### RosterViews.kt
- **Purpose**: Three roster view types
- **DailyView**:
  - List of ShiftCard items for selected date
  - Sticky header with date
  - LazyColumn for scrolling
  
- **WeeklyView**:
  - Grid layout (7 columns for days of week)
  - 4-6 rows for weeks
  - Mini cards for each shift
  - Clickable to view/edit
  
- **MonthlyView**:
  - Calendar grid (7 columns × ~5 rows)
  - Day cells with colored background (shift type)
  - Tap to drill down to daily view

#### SportsEventsView.kt
- **Purpose**: Display sports events calendar
- **Features**:
  - List/grid of sports events
  - Event details (time, channel, description)
  - Alarm scheduling for events

---

### **UI Layer: Theme**

#### Color.kt
- **Purpose**: Centralized color palette
- **Colors**:
  - **Accents**: `PrimaryAccent`, `SecondaryAccentDay`, `SecondaryAccentNight`, `SecondaryAccentLeave`, `SecondaryAccentOff`
  - **Glass**: `GlassWhite`, `GlassBorder`, `GlassButtonBackground`
  - **Background**: `DarkIndigo`, `DeepViolet`, `SoftPurple`
  - **Text**: `TextPrimary`, `TextSecondary`
  - **Status**: `ErrorRed`, `SuccessGreen`, `WarningYellow`

#### Type.kt
- **Purpose**: Typography definitions (Material 3)
- **Hierarchy**:
  - Display: Large, Medium, Small
  - Headline: Large, Medium, Small
  - Title: Large, Medium, Small
  - Body: Large, Medium, Small
  - Label: Large, Medium, Small
- **Font Family**: Sans-serif (system default or custom)

#### Theme.kt
- **Purpose**: Applies color scheme & typography
- **Dark Mode**: Material3 dark scheme with custom colors
- **Components**: Provides `MaterialTheme` for all composables

---

### **Alarm & Scheduling**

#### AlarmReceiver.kt
- **Purpose**: BroadcastReceiver for shift alarm trigger
- **onReceive()** Logic:
  1. Extract shift data from Intent extras
  2. Build shift reminder notification
  3. Post notification via `NotificationManager`
  4. Sound & vibration based on settings

#### SportsAlarmReceiver.kt
- **Purpose**: BroadcastReceiver for sports event alarms
- **Behavior**: Similar to AlarmReceiver but for sports events

#### BootReceiver.kt
- **Purpose**: Reschedule alarms after device reboot
- **onReceive()**:
  1. Listen for `BOOT_COMPLETED` action
  2. Fetch all roster entries
  3. Reschedule alarms for upcoming shifts
  4. Persist alarm state via WorkManager

---

### **APIs & Networking**

#### GoogleSheetApi.kt *(Assumed)*
- **Purpose**: Retrofit interface for Google Apps Script endpoints
- **Methods** (typical):
  - `getRoster()`: Fetch all roster entries
  - `updateRoster(entry: RosterEntry)`: Sync single entry
  - `getUsers()`: Fetch user list
  - `syncSportsEvents()`: Get sports calendar

#### DistanceMatrixApi.kt *(Assumed)*
- **Purpose**: Google Maps Distance Matrix API client
- **Methods**:
  - `getDistanceMatrix(origins: String, destinations: String, key: String)`: Query commute times
- **Returns**: Distance & duration in matrix format

---

### **Backend Integration**

#### Code.gs (backend/)
- **Purpose**: Google Apps Script for Google Sheets integration
- **Functions** (typical):
  - `doGet()`: Handle GET requests (return roster data)
  - `doPost()`: Handle POST requests (sync updates from app)
  - `getRosterData()`: Query Sheets API, format response
  - `updateRosterEntry()`: Insert/update rows in Sheets
  - `getUsers()`: Return user list
  - CORS & error handling

---

### **Build Configuration**

#### build.gradle.kts (app/)
- **Plugins**: `android.application`, `kotlin.android`, `kotlin-kapt`
- **Compilation**: Kotlin 17, Compose 1.5.8
- **Key Dependencies**:
  - Compose: `ui`, `material3`, `navigation`, `activity-compose`
  - Database: Room 2.6.1
  - Networking: Retrofit 2.9.0, Gson 2.9.0
  - Location: Google Play Services (location, auth)
  - Permissions: Accompanist 0.34.0
  - Images: Coil 2.5.0
  - Async: WorkManager 2.9.0, Coroutines 1.7.3

#### build.gradle.kts (root)
- **Plugins**: Gradle plugins for Android, Kotlin, Hilt (unused)
- **Repositories**: Google, Maven Central

#### settings.gradle.kts
- **Repositories**: Google, Maven Central
- **Modules**: Includes `app`

#### gradle.properties
- **Build Config**: Memory, timeout, SDK paths
- **Optimization**: ProGuard rules for release builds

#### gradlew / gradlew.bat
- **Gradle Wrapper**: Ensures reproducible builds with Gradle 8.2

---

## 🛠️ Build Process & APK Generation

### Development Build
```bash
./gradlew assembleDebug
```

**Steps**:
1. **Gradle Dependency Resolution**: Download libraries from Maven Central, Google repo
2. **Kotlin Compilation**: `app:compileDebugKotlin` → `.class` files
3. **Resource Processing**: Merge resources, compile XML → binary format
4. **Compose Compilation**: Generate Compose IR from `@Composable` functions
5. **Desugaring** (optional): Convert Java 17 features to Android-compatible bytecode
6. **DEX Compilation**: Convert `.class` files → DEX (Dalvik Executable)
7. **APK Packaging**: Bundle DEX, resources, assets, manifest into APK
8. **Signing** (debug only): Sign with default debug keystore
9. **Output**: `app/build/outputs/apk/debug/app-debug.apk`

### Release Build
```bash
./gradlew assembleRelease
```

**Differences**:
- ProGuard/R8 obfuscation enabled → smaller DEX
- Sign with production keystore (must be provided)
- Minify enabled → removes unused code
- Output: `app/build/outputs/apk/release/app-release.apk`

---

## 📦 Dependencies Breakdown

| Category | Dependency | Version | Purpose |
|----------|-----------|---------|---------|
| **Core** | androidx.core:core-ktx | 1.12.0 | Android KTX extensions |
| | androidx.lifecycle:lifecycle-runtime-ktx | 2.7.0 | Lifecycle-aware coroutines |
| | androidx.activity:activity-compose | 1.8.2 | Compose ComponentActivity |
| **Compose UI** | androidx.compose:compose-bom | 2023.10.01 | BOM (dependency management) |
| | androidx.compose.ui:ui | Latest | Core Compose runtime |
| | androidx.compose.material3:material3 | Latest | Material Design 3 components |
| | androidx.compose.foundation:foundation | Latest | Layout, scrolling, gestures |
| **Navigation** | androidx.navigation:navigation-compose | 2.7.7 | NavController, NavHost |
| **Database** | androidx.room:room-runtime | 2.6.1 | Room persistence library |
| | androidx.room:room-ktx | 2.6.1 | Coroutines support for Room |
| **Networking** | com.squareup.retrofit2:retrofit | 2.9.0 | HTTP client |
| | com.squareup.retrofit2:converter-gson | 2.9.0 | JSON serialization |
| | com.google.code.gson:gson | (via converter) | JSON parsing |
| **Location** | com.google.android.gms:play-services-location | 21.1.0 | GPS, location services |
| | com.google.android.gms:play-services-auth | 20.7.0 | Google Sign-In |
| **Permissions** | com.google.accompanist:accompanist-permissions | 0.34.0 | Runtime permission helpers |
| **Images** | io.coil-kt:coil-compose | 2.5.0 | Async image loading |
| **Async** | androidx.work:work-runtime-ktx | 2.9.0 | WorkManager for background tasks |
| | org.jetbrains.kotlinx:kotlinx-coroutines-play-services | 1.7.3 | Coroutines for Play Services |
| **Settings** | androidx.datastore:datastore-preferences | 1.0.0 | Persistent preferences (Proto) |
| **Excel** | org.apache.poi:poi | (implicit) | Excel file parsing (via POI) |
| **Compose Extras** | androidx.compose.material:material-icons-extended | Latest | Material icons |
| | androidx.compose.ui:ui-tooling-preview | Latest | @Preview annotation support |
| **Material** | com.google.android.material:material | 1.11.0 | Material Design components |

---

## 🔐 Permissions & Security

### AndroidManifest.xml Permissions

```xml
<uses-permission android:name="android.permission.INTERNET" />
<!-- Fetch data from Google Sheets & Distance Matrix API -->

<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<!-- GPS for commute time calculation -->

<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<!-- Alarm notifications -->

<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
<uses-permission android:name="android.permission.USE_EXACT_ALARM" />
<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
<!-- Alarm Manager for shift reminders & boot reschedule -->
```

### Runtime Permissions

- **Location**: Required at runtime (Android 6.0+) for GPS commute calculation
- **Notification**: Required at runtime (Android 13+) for posting alarms
- **Managed by**: `Accompanist` permissions composable in UI

---

## 🚀 How Each Component Connects

### Data Flow Example: User Updates Shift

```
1. User taps ShiftCard
   ↓
2. EditShiftDialog opens
   ↓
3. User modifies shift type & time
   ↓
4. User presses "Save"
   ↓
5. Dialog calls viewModel.updateShift(updatedEntry)
   ↓
6. ViewModel:
   - Calls repository.updateEntry(updatedEntry)
   - Repository: calls api.updateRoster() (sync to Google Sheets)
   - Repository: calls dao.insertAll(listOf(updatedEntry)) (update local DB)
   ↓
7. Room DB change triggers Flow emission
   ↓
8. ViewModel's rosterEntries StateFlow updates
   ↓
9. RosterView recomposes (Compose reactivity)
   ↓
10. UI reflects updated shift data
```

### Alarm Scheduling Flow

```
1. User sets shift & enables alarm
   ↓
2. viewModel.scheduleAlarm(entry) called
   ↓
3. If commuteMode = "GPS":
   - Get user's current location (LocationManager)
   - Query DistanceMatrixApi (officeLocation → current location)
   - Fetch commute time in minutes
   ↓
4. Calculate alarm time:
   alarm_time = shift_start - max(alarm_offset, commute_time + 15_min_buffer)
   ↓
5. Create PendingIntent → AlarmReceiver intent
   ↓
6. Register with AlarmManager.setExactAndAllowWhileIdle()
   ↓
7. At alarm_time:
   - AlarmManager triggers AlarmReceiver's onReceive()
   - Build notification
   - Post via NotificationManager
```

### Settings Persistence Flow

```
1. User modifies setting in SettingsScreen
   ↓
2. Composable calls viewModel.saveSetting(value)
   ↓
3. ViewModel calls settingsManager.saveSetting(value)
   ↓
4. SettingsManager:
   - dataStore.edit { preferences[KEY] = value }
   - Writes atomically to DataStore file
   ↓
5. DataStore emits new value to Flow
   ↓
6. ViewModel's StateFlow (converted from DataStore Flow) updates
   ↓
7. UI re-subscribes & recomposes with new setting
   ↓
8. On next startup, SettingsManager loads values from disk automatically
```

---

## 📋 Component Relationships (Dependency Graph)

```
MainActivity
    ↓
    ├─→ AppDatabase (Room)
    ├─→ SettingsManager (DataStore)
    ├─→ ExcelParser
    ├─→ Retrofit (GoogleSheetApi, DistanceMatrixApi)
    └─→ RosterViewModel
            ↓
            ├─→ RosterRepository
            │    ├─→ GoogleSheetApi
            │    └─→ RosterDao
            ├─→ SettingsManager
            ├─→ ExcelParser
            ├─→ DistanceMatrixApi
            └─→ Context (for alarms, location)
                    ↓
                    ├─→ AlarmManager
                    ├─→ LocationManager
                    ├─→ NotificationManager
                    └─→ NotificationChannel
```

---

## 🔄 State Management & Reactivity

### Compose State Flow Example

```kotlin
// ViewModel exposes reactive state
val rosterEntries: StateFlow<List<RosterEntry>> = repository.allRoster.stateIn(...)

// Composable subscribes
@Composable
fun RosterScreen(viewModel: RosterViewModel) {
    val entries by viewModel.rosterEntries.collectAsState()
    
    LazyColumn {
        items(entries) { entry ->
            ShiftCard(entry)  // Recomposes when 'entries' changes
        }
    }
}
```

- **No Manual Subscriptions**: Compose automatically handles subscription lifecycle
- **Memory Efficient**: `WhileSubscribed(5000)` stops collection if no collectors for 5 seconds
- **Safe Cancellation**: ViewModel scope cancels all flows on screen exit

---

## 🎨 UI Component Hierarchy

```
MainApp
├─ Theme
└─ MainScreen
    ├─ NavHost
    │   ├─ OnboardingScreen
    │   ├─ RosterScreen (NavGraph)
    │   │   ├─ DailyView
    │   │   │   └─ LazyColumn
    │   │   │       └─ ShiftCard(s)
    │   │   │           ├─ GlassCard
    │   │   │           │   ├─ AsyncImage (avatar)
    │   │   │           │   ├─ Text (name)
    │   │   │           │   ├─ GlassPill (shift type)
    │   │   │           │   └─ Text (time)
    │   │   │           └─ EditShiftDialog (if clicked)
    │   │   ├─ WeeklyView
    │   │   └─ MonthlyView
    │   ├─ SettingsScreen
    │   ├─ RotationSettingsScreen
    │   └─ SportsEventsView
    └─ GlassBottomNavigation
        ├─ NavIconButton
        ├─ NavIconButton
        └─ NavIconButton
```

---

## 🗄️ Database Schema

### Roster Table
```sql
CREATE TABLE roster (
    date TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    shift TEXT NOT NULL,
    shiftStart TEXT NOT NULL,
    alarmOffset INTEGER NOT NULL,
    alarmEnabled INTEGER NOT NULL,
    commuteMode TEXT NOT NULL,
    swapWith TEXT,
    updatedBy TEXT NOT NULL,
    timestamp LONG NOT NULL,
    shiftColor INTEGER NOT NULL,
    userImageUri TEXT,
    PRIMARY KEY (date, name)
);
```

### DataStore Preferences
- File: `/data/data/com.roster.app/files/datastore/settings.preferences_pb`
- Format: Protocol Buffers (binary, atomic, encrypted support)
- Keys: String preferences (URLs, API keys), Boolean (toggles), Int/Long (timestamps)

---

## ✅ Quality Assurance & Testing

### Manual Testing Checklist
- [ ] Load roster from Excel (verify parsing)
- [ ] Display daily/weekly/monthly views
- [ ] Edit shift & sync to Google Sheets
- [ ] Schedule alarm with GPS commute calculation
- [ ] Verify alarm fires at correct time
- [ ] Restart device, verify alarms rescheduled
- [ ] Test rotation logic (cyclic shifts)
- [ ] Test settings persistence (close & reopen app)
- [ ] Test image loading (avatars display)
- [ ] Test offline mode (no internet connectivity)

---

## 🎯 Migration & Data Integrity

### First-Time Setup
1. App generates empty Room database
2. `MainActivity.lifecycleScope.launch { seedFromAssets() }`
3. Extracts `assets/roster.xlsx` → `cacheDir/roster_seed.xlsx`
4. ExcelParser reads → inserts into Room
5. Database populated with default roster

### Syncing
- Changes in app → local DB update → API call (async in ViewModel)
- API failure → retry logic in RoomRepository
- Conflict resolution: Timestamp-based (latest wins)

---

## 🚀 App Distribution & Release

### Debug APK
- Built with `./gradlew assembleDebug`
- Location: `app/build/outputs/apk/debug/app-debug.apk`
- Signed with default debug keystore
- For emulator/device testing only

### Release APK
- Built with `./gradlew assembleRelease`
- Location: `app/build/outputs/apk/release/app-release.apk`
- Signed with production keystore (must provide path & password)
- Obfuscated & minified
- Ready for Play Store distribution

---

## 📱 **PLAY STORE PUBLISHING CHECKLIST**

### Prerequisites Before Submission

#### 1. **App Signing & Keystore**
   - Generate or use existing keystore:
     ```bash
     keytool -genkey -v -keystore release.keystore \
       -keyalg RSA -keysize 2048 -validity 10000 -alias app_key
     ```
   - Store securely (not in version control)
   - Keystore password must be backed up (cannot be recovered if lost)
   - Same keystore must be used for all app updates

#### 2. **Build Configuration**
   - Update `versionCode` & `versionName` in `app/build.gradle.kts`:
     ```kotlin
     versionCode = 1  // Increment for each release
     versionName = "1.0.0"  // Semantic versioning
     ```
   - Set `minSdk = 26` (Android 8.0+) for compatibility
   - Set `targetSdk = 34` (latest Google Play requirement)

#### 3. **Manifest & Permissions**
   - Declare all used permissions in `AndroidManifest.xml`
   - Ensure declared permissions are actually used (Play Store checks)
   - Add required activities/receivers/services
   - Set proper `android:exported` attributes (required for Android 12+)

#### 4. **App Content**
   - **App Name**: Clear, no keyword stuffing
   - **Package Name**: Unique, cannot be changed after publish
   - **Icon**: 512×512 PNG, must fit safe zone (minimum 48 dp)
   - **Screenshots**: 2-8 per device type (phone, tablet, wear)
   - **Feature Graphic**: 1024×500 PNG (banner for store listing)
   - **App Description**: Clear, honest, mentions core features
   - **Privacy Policy**: Required; must be accessible URL
   - **Category**: Productivity or Business
   - **Content Rating**: Complete questionnaire

#### 5. **Localization**
   - English required; add other languages if targeting those regions
   - Translate strings in `res/values-{locale}/strings.xml`
   - Use proper RTL handling for Arabic, Hebrew, etc.

#### 6. **Testing & QA**
   - Test on multiple Android versions (6.0 through 14+)
   - Test on various screen sizes (phone, tablet)
   - Verify all features work offline (if applicable)
   - Test alarm functionality, notifications
   - Check battery consumption (location services)
   - Load-test with large Excel files
   - Verify GPS permissions request (runtime)

#### 7. **Device & API Permissions**
   - Justify every dangerous permission:
     - `ACCESS_FINE_LOCATION`: Commute calculation
     - `POST_NOTIFICATIONS`: Shift reminders
     - `SCHEDULE_EXACT_ALARM`: Precise alarm scheduling
   - Request only necessary permissions
   - Use `Accompanist` for runtime permission UI

#### 8. **Dependencies & Obfuscation**
   - Update all dependencies to latest stable versions
   - Enable ProGuard/R8 for release builds:
     ```kotlin
     buildTypes {
       release {
         isMinifyEnabled = true
         proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
       }
     }
     ```
   - Test release APK thoroughly (obfuscation can break reflection)

#### 9. **Build Release APK/AAB**
   - **Option A: APK** (for testing/manual install)
     ```bash
     ./gradlew assembleRelease
     ```
   - **Option B: AAB** (Android App Bundle, recommended for Play Store)
     ```bash
     ./gradlew bundleRelease
     ```
   - Output: `app/build/outputs/bundle/release/app-release.aab`

#### 10. **Google Play Developer Account**
   - Create account at [play.google.com/apps/publish](https://play.google.com/apps/publish)
   - Complete payment ($25 one-time fee)
   - Add payment method
   - Accept developer agreement & policies

#### 11. **Create App Listing**
   - Log in to Google Play Console
   - Click **Create App**
   - Fill in app name, category, content rating
   - Complete store listing with description, screenshots, graphics
   - Add privacy policy URL
   - Specify contact email

#### 12. **Upload & Review**
   - **Closed Testing Track** (optional):
     1. Invite internal testers to validate
     2. Gather feedback before public release
   - **Production Track**:
     1. Upload AAB or APK
     2. Review app content, rating, pricing
     3. Submit for Play Store review (typically 1-3 hours)
     4. Address any policy violations

#### 13. **Play Store Policies Compliance**
   - **No Malware**: Security scan must pass (Google checks)
   - **Privacy**: Clearly state data collection
   - **Ads**: If present, disclose in description
   - **Location**: Must have clear, user-triggered reason
   - **Notifications**: No spam, user-configurable
   - **Alarm Permissions**: Only for legitimate alarm use case
   - **Behavior**: No disguised ads, misleading claims

#### 14. **Post-Launch**
   - Monitor reviews & ratings
   - Fix bugs in updates (increment versionCode)
   - Respond to user feedback
   - Track crashes via Firebase Crashlytics (recommended)
   - Use Firebase Analytics to understand user behavior

### Release APK Signing

To sign release APK programmatically:

```bash
# Build and sign in one step
./gradlew bundleRelease \
  -Pandroid.injected.signing.store.file=/path/to/release.keystore \
  -Pandroid.injected.signing.store.password=<keystore_password> \
  -Pandroid.injected.signing.key.alias=app_key \
  -Pandroid.injected.signing.key.password=<key_password>
```

Or configure in `gradle.properties`:
```properties
RELEASE_STORE_FILE=release.keystore
RELEASE_STORE_PASSWORD=<password>
RELEASE_KEY_ALIAS=app_key
RELEASE_KEY_PASSWORD=<password>
```

Then:
```bash
./gradlew bundleRelease
```

### Important Play Store Requirements

1. **Minimum API Level**: 26+ (Google Play minimum)
2. **Target API Level**: 34+ (updated annually by Google)
3. **64-bit Support**: All apps must support ARM64 (Gradle handles auto)
4. **Java 17+**: Required compilation target
5. **Safe Browsing**: Google checks APK for malicious code
6. **Manifest Declarations**: All features must be declared

### Example Build Variant Configuration

```kotlin
android {
    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true  // Also remove unused resources
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = signingConfigs.release
        }
        
        debug {
            isDebuggable = true
            applicationIdSuffix = ".debug"
            versionNameSuffix = "-DEBUG"
        }
    }
    
    signingConfigs {
        release {
            storeFile = file(System.getenv("RELEASE_STORE_FILE") ?: "release.keystore")
            storePassword = System.getenv("RELEASE_STORE_PASSWORD")
            keyAlias = System.getenv("RELEASE_KEY_ALIAS") ?: "app_key"
            keyPassword = System.getenv("RELEASE_KEY_PASSWORD")
        }
    }
}
```

### Versioning Strategy

- **versionCode**: Must increment (integer) for every release (automatic rollout)
- **versionName**: User-visible version string (e.g., "1.0.0" → "1.0.1" → "1.1.0")
- Semantic Versioning: MAJOR.MINOR.PATCH
  - **MAJOR**: Large feature addition or breaking changes
  - **MINOR**: New features, backward compatible
  - **PATCH**: Bug fixes only

### Testing Before Release

```bash
# Build and install debug APK
./gradlew installDebug

# Build release APK (local testing)
./gradlew assembleRelease
# Install manually: adb install app/build/outputs/apk/release/app-release.apk

# Build AAB for Play Store testing
./gradlew bundleRelease
```

### Common Rejection Reasons

- **Location Permission**: Not justified or overused
- **Alarm Permission**: Used for other purposes
- **Notification Spam**: Excessive or intrusive alerts
- **Missing Privacy Policy**: Must link to external privacy page
- **Malware/Exploits**: Security scan flags suspicious code
- **Deceptive Ads**: Misleading download claims
- **Broken Functionality**: Core features don't work

### Rollout Strategy

1. **Staged Rollout**: Release to 5% of users first, monitor crashes
2. **Gradual Increase**: 10% → 25% → 50% → 100% over days/weeks
3. **Geographic Targeting**: Test in select countries first
4. **Device Testing**: Ensure compatibility on common devices

---

## 📚 Additional Resources

- **Android Developer Docs**: https://developer.android.com/
- **Compose Documentation**: https://developer.android.com/jetpack/compose
- **Google Play Console Help**: https://support.google.com/googleplay/android-developer
- **Material Design 3**: https://m3.material.io/
- **Room Database Guide**: https://developer.android.com/training/data-storage/room
- **Retrofit Documentation**: https://square.github.io/retrofit/

---

## 🔄 Continuous Integration & Deployment (Optional)

### GitHub Actions Example

```yaml
name: Build & Test

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-java@v3
        with:
          java-version: '17'
      - run: ./gradlew build
      - run: ./gradlew test
      - run: ./gradlew assembleRelease
      - uses: actions/upload-artifact@v3
        with:
          name: app-release.apk
          path: app/build/outputs/apk/release/app-release.apk
```

---
