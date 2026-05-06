# WellCare

WellCare is a mobile application for daily mood and energy tracking; built with Expo and React Native, backed by Supabase. 

## Tech Stack

- **Framework:** [Expo](https://expo.dev/) (SDK 54) + React Native 0.81
- **Navigation:** React Navigation (native stack + bottom tabs)
- **Backend & Auth:** [Supabase](https://supabase.com/)
- **Local storage:** `expo-sqlite`, `expo-secure-store`, AsyncStorage
- **Notifications:** `expo-notifications`
- **Charts:** `react-native-chart-kit`
- **Icons & fonts:** `lucide-react-native`, Google Fonts (Inter, Playfair Display)
- **Cryptography:** `tweetnacl`, `@stablelib/hkdf`, `@stablelib/sha256`


### Prerequisites

- Node.js
- npm or yarn
- [Expo Go](https://expo.dev/client) app on your device or an iOS/Android simulator
- A Supabase project (URL + anon key)

### Installation

```bash
git clone https://github.com/melikeyigitt/WellCare_Final.git
cd WellCare_Final
npm install
```

### Configuration

Create the appropriate environment configuration with your Supabase credentials:

```
SUPABASE_URL=your-project-url
SUPABASE_ANON_KEY=your-anon-key
```

> Check `src/` for the exact location where these values are read.

### Running the app

```bash
npm start          # Start the Expo dev server
npm run android    # Open on Android emulator/device
npm run ios        # Open on iOS simulator/device
npm run web        # Run in the browser
```

## Project Structure

```
WellCare_Final/
├── assets/         # Images and other static assets
├── src/            # App source code
├── supabase/       # Supabase config / migrations
├── App.js          # Root component
├── index.js        # Entry point
├── app.json        # Expo configuration
└── package.json
```
