# RideSplit (Investor/Beta Overview)

RideSplit is a role-aware rideshare prototype built with Expo (React Native) for a polished, investor-ready beta. It supports two personas:

- Passenger: find and request rides fast
- Driver: create rides, manage requests, and track lightweight metrics

The app ships in Demo Mode by default, so it always boots with fresh mock data and works fully offline.

## Key Concepts

- Demo Mode: ephemeral state with auto-seeded rides, notifications, and profile; no login required
- Role-Aware UI: global role toggle (Passenger/Driver) changes color accents, CTAs, and screen content
- Canonical Home: `/(tabs)/home` is the landing for daily usage; the landing screen routes here
- Chat Simulation: canned responses and persona-based replies for quick demos
- Create Ride Wizard: a 3–4 step flow (role dependent) with progress and validations
- Notifications: demo seeding, contextual deep links, and per-item delete

## Tech Stack

- Expo + React Native + TypeScript
- Expo Router (tabbed navigation)
- Zustand for global state
- Moti for lightweight motion
- Expo Haptics and LinearGradient for polish

## Project Structure (key paths)

- `app/(tabs)/home.tsx` — Home (role-aware)
- `app/(tabs)/create/index.tsx` — Create Ride Wizard
- `app/(tabs)/trips.tsx` — Trips for both roles
- `app/notifications/index.tsx` — Notifications
- `app/profile/edit.tsx` — Profile editing (role-specific fields)
- `store/index.ts` — Global store (demo seeding, role, rides, notifications)
- `theme/ThemeProvider.tsx` — Theme system (light by default)

## Roles and Global Role Propagation

The global user role is stored in Zustand (store/index.ts). Changing the role from any screen updates:

- `useStore().role` — global reactive value
- `lastRoleByScreen` — Home, Trips, Results remember last-used role

Header toggles and the Create screen segmented control both call `setRole(role)`.

## Profile Editing (Role-Specific)

- Passenger fields: name, bio, phone, simple preferences
- Driver fields: adds vehicle make/model/color
- Save triggers haptics + success toast; updates reflect immediately

## Notifications

- Auto-seeded demo items (rides, messages, payouts)
- Tap navigates to the most relevant screen (ride details or trips)
- Swipe to mark read; per-item delete with confirmation

## Home Screen (Polish Highlights)

- Role segment control in header; accent color changes
- Passenger: quick filters, ride previews; empty state with CTA
- Driver: consolidated stats, primary “Create Ride” button, pending badge

## Create Ride (Wizard)

- Steps differ by role: Passenger (Where, When, Review), Driver adds Rules/Price
- Animated transitions, bottom action bar, validations
- Post ride shows success sheet and optional reminder toggle

## How to Run

1. Install dependencies
2. Start the app

```bash
npm install
npx expo start
```

Scan the QR or run on iOS/Android simulator. Because Demo Mode is on, everything is ready without sign-in.

## Beta Scope and Notes

- No real backend; seed data is randomized and resets
- Payments, verification, and chat are simulated
- Feature flags and polish focused on investor demos and user testing

## Troubleshooting

- If bundler errors after edits, clear cache:

```bash
npx expo start -c
```

## License

For demo and evaluation only.
# 🚗 RideSplit MVP++

A fully-featured ride-sharing app built with React Native and Expo, featuring a comprehensive design system, intuitive navigation, and polished user experience.

## ✨ Features Completed

### 🎨 Design System
- **Design tokens**: Complete color palette, typography, spacing, shadows, and motion
- **UI Component library**: Button, Card, Chip, SegmentedControl, Toast, FAB, SearchBar, FilterChips
- **Consistent theming**: Light theme with dark theme support ready
- **Glass dock navigation**: Blur effect bottom navigation with safe area handling

### 🏠 Home Screen
- **Debounced search**: 200ms delay for smooth searching
- **Filter chips**: Today, Week, Seats≥2, < $15, Verified filters
- **Pull-to-refresh**: Simulates fresh data with random seat changes
- **Empty states**: Clear messaging when no rides match filters
- **Random error simulation**: 10% chance of join failures for realistic demo

### 🎯 Create Ride Wizard
- **5-step process**: Route → Schedule → Seats & Price → Review → Publish
- **Progress indicators**: Visual progress dots showing current step
- **Inline validation**: Real-time form validation
- **Review screen**: Complete ride summary before publishing

### 🚗 Ride Details
- **Mini-map placeholder**: Static map visualization ready for integration
- **Driver information**: Profile, rating, verification status
- **Passenger list**: Current passengers with verification badges
- **Actions**: Join ride, cancel request, duplicate (driver), close ride (driver)

### 📋 Trips Management
- **Segmented control**: Active vs Past trips
- **Status simulator**: Advance status button for demo (Requested→Matched→En route→Completed)
- **Trip details**: Complete ride information with status badges

### 👤 Profile & Settings
- **User profile**: Avatar, name, rating, verification status
- **Demo switcher**: Toggle between Demo Passenger and Demo Driver
- **Theme settings**: System, Light, Dark options
- **SOS functionality**: Emergency message configuration
- **Safety contacts**: Add/remove emergency contacts with swipe actions

### 🔧 Technical Features
- **Expo Router**: File-based routing with tab navigation
- **TypeScript**: Full type safety throughout the app
- **State management**: Custom hooks for rides, trips, and profile data
- **Accessibility**: Proper labels, roles, and minimum touch targets (44×44)
- **Toast notifications**: Success, error, and info messages
- **Demo data**: Realistic seed data with multiple users and rides

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- Expo CLI
- iOS Simulator or Android Emulator (or Expo Go app)

### Installation
1. Install dependencies:
   ```bash
   npm install expo-router expo-blur react-native-safe-area-context
   ```

2. Start the development server:
   ```bash
   npm start
   ```

3. Scan the QR code with Expo Go or press `i` for iOS simulator / `a` for Android

## 📁 Project Structure

```
ride-app/
├── app/                    # Expo Router screens
│   ├── (tabs)/            # Tab navigation screens
│   │   ├── index.tsx      # Home screen
│   │   ├── trips.tsx      # Trips screen
│   │   └── profile.tsx    # Profile screen
│   ├── create/            # Create ride wizard
│   ├── ride/              # Ride detail screen
│   └── _layout.tsx        # Root layout with navigation
├── components/ui/         # Reusable UI components
├── lib/                   # Core utilities and state
│   ├── theme.ts          # Design tokens
│   ├── motion.ts         # Animation constants
│   ├── ui.ts             # UI helpers
│   ├── types.ts          # TypeScript types
│   ├── store.ts          # State management
│   └── demo.ts           # Demo utilities
└── assets/               # Static assets
```

## 🎯 Key Design Decisions

### Design System
- **Consistent spacing**: 8px grid system
- **Color semantics**: Primary, success, danger, warning, info
- **Typography scale**: H1, H2, Body, Caption with consistent line heights
- **Shadow system**: Light and dark variants for depth
- **Border radius**: XS to Pill for different component types

### User Experience
- **Glass dock**: Modern blur effect for bottom navigation
- **Feedback**: Press animations (scale 0.97) for all interactive elements
- **Debounced search**: Prevents excessive API calls
- **Progressive disclosure**: Multi-step creation wizard
- **Error handling**: Graceful failure states with clear messaging

### State Management
- **Simple hooks**: Custom hooks for different data domains
- **Optimistic updates**: Immediate UI feedback with fallback
- **Demo mode**: Easy switching between passenger and driver perspectives
- **Persistence ready**: Structure supports easy integration with AsyncStorage

## 🔮 Ready for Enhancement

The app is architected for easy extension:

- **Map integration**: Replace mini-map placeholders with real maps
- **Real-time features**: WebSocket integration for live updates
- **Push notifications**: Infrastructure ready for ride notifications
- **Authentication**: User system can be easily integrated
- **Payment**: Price display ready for payment integration
- **Chat**: Driver-passenger communication system
- **Advanced filtering**: Location-based and preference filters

## 🎨 Design Tokens

All styling uses the centralized design system:

```typescript
// Colors
colors.primary      // Main brand color
colors.success      // Success states
colors.danger       // Error states
colors.surfaceLight // Card backgrounds

// Spacing
spacing(1)          // 8px
spacing(2)          // 16px
spacing(3)          // 24px

// Typography
type.h1             // 24px, 600 weight
type.body           // 16px, 400 weight
type.caption        // 13px, 500 weight
```

## 📱 Screenshots & Demo

The app includes:
- 📱 **Home**: Search and filter rides with real-time results
- ➕ **Create**: Step-by-step ride creation with validation
- 🚗 **Details**: Complete ride information with actions
- 📋 **Trips**: Active and past rides with status management
- 👤 **Profile**: Settings and demo mode switching

All screens are fully functional with realistic demo data and smooth animations.

---

**Built with ❤️ using React Native, Expo, and TypeScript**

## 🛣 Roadmap / Advanced UX Layer

Recently added (this session):
- Role-based adaptive accent theming (driver vs passenger colors)
- Animated role mode pill in header (Moti transitions)
- Offline mode simulation: queue actions while offline, sync & notification on reconnect
- Global offline banner with queued action count + manual sync trigger
- Ride lifecycle notifications: creation, scheduled reminders, driver arriving, payment stubs
- Automatic scheduling of reminder + driver-arriving mock when creating a ride

Planned next (not yet implemented):
- Double-tap active tab to scroll-to-top & refresh
- Scroll-linked header collapse / expand transitions (context-aware)
- Animated car / person icon transition when switching roles (Lottie or Reanimated)
- Micro-interactions: subtle parallax on cards, press ripple unification, springy tab transitions
- Skeleton loaders for rides & profile stats (some present; expand coverage)
- Advanced pull-to-refresh animation with progress morph
- Offline diff viewer (show which rides/requests were staged while offline)
- Undo snackbar for destructive/bulk notification actions

Exploration ideas:
- Background sync & low-data mode
- Intelligent filtering suggestions (recent origin/destination pairs)
- Accessibility motion preferences (reduce motion toggles)
- Handoff of scheduled notifications to backend when real API integrated
