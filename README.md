# Real-Time Team Roster Management App

A production-ready Android application for managing team rosters with smart, commute-aware alarms.

## Core Features
- **Real-time Sync**: Bi-directional sync with Google Sheets via Apps Script.
- **Smart Alarms**: Auto-calculated based on shift start and predicted commute time.
- **Commute Awareness**: Uses Device GPS and Google Distance Matrix API for travel time.
- **Offline Support**: Local caching using Room database.
- **Modern UI**: Jetpack Compose with Material 3 and rich animations.

## Architecture
- **MVVM**: StateFlow for reactive UI updates.
- **Retrofit**: Networking for Google Sheets and Maps APIs.
- **Room**: Persistent local cache.
- **WorkManager**: Background sync and alarm rescheduling.
- **AlarmManager**: Exact alarms compatible with Doze mode.

## Setup Instructions

### 1. Google Sheets Setup
1. Create a new Google Sheet.
2. Create a sheet named **Roster** with headers: `Date, Name, Role, Shift, ShiftStart, AlarmOffset, AlarmEnabled, CommuteMode, SwapWith, UpdatedBy, Timestamp`.
3. Create a sheet named **Users** with headers: `Email, Name, Role`.
4. Open **Extensions > Apps Script**.
5. Copy the code from `./backend/Code.gs` into the script editor.
6. Click **Deploy > New Deployment**.
7. Select **Web App**, set Access to **Anyone**, and Deploy.
8. Copy the **Web App URL** and paste it into `RosterRepository` or your config file.

### 2. Google Maps API
1. Enable **Distance Matrix API** in your Google Cloud Console.
2. Generate an API Key and restrict it to your app's package name.

### 3. Local Excel/CSV
- The app supports loading a local roster from `./local_roster.csv`.

### 4. Build Instructions
1. Open this project in **Android Studio Hedgehog** or newer.
2. Sync Project with Gradle Files.
3. Build the APK using `Build > Build Bundle(s) / APK(s) > Build APK(s)`.

## Alarm Logic
- **Shift Start**: 09:00 (Day), 21:00 (Night).
- **Alarm Time**: `ShiftStart - Max(AlarmOffset, CommuteTime + 15m Buffer)`.
- **Leave**: Information alarm at 09:00 AM.

## Permissions Required
- `ACCESS_FINE_LOCATION`: For commute calculation.
- `POST_NOTIFICATIONS`: For shift reminders.
- `SCHEDULE_EXACT_ALARM`: For precise wake-ups.
