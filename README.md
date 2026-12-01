# SalonMate (salon-near-you)

Salon booking app built with **Expo (React Native + Expo Router)** and **Firebase**, from the
"Salon Booking UI Kit" Figma design. Reference screenshots of the design are in `design/`.

## Do I need to create an Expo app?

No. This repo already **is** the Expo app. Just install the **Expo Go** app on your phone, run
`npx expo start`, and scan the QR code. You only need an expo.dev account later if you want to
build for the App Store / Play Store with EAS (`npx eas build`).

## Run it

```bash
npm install
cp .env.example .env   # then fill in your Firebase web app config
npx expo start         # press i / a / w for iOS, Android, web
```

## Firebase setup

1. Firebase console → create a project → add a **Web app** → copy the config into `.env`.
2. **Authentication** → Sign-in method → enable **Anonymous**.
3. **Firestore Database** → create database, then deploy the rules and index in this repo:
   `firebase deploy --only firestore:rules,firestore:indexes`

Data model:
- `users/{uid}`: `{ contact, updatedAt }`
- `users/{uid}/favourites/{salonId}`
- `bookings/{id}`: `{ userId, salonId, serviceIds, stylistId, date, time, total, paymentMethod, status, createdAt }`

## Screens

| Flow | Route |
|---|---|
| Splash | `/` |
| Sign-in, Verify code | `/sign-in`, `/verify` |
| Home, Bookings, Favourites, Profile (tabs) | `/home`, `/bookings`, `/favourites`, `/profile` |
| Salon details + services | `/salon/[id]` |
| Choose stylist | `/stylist` |
| Date & time (+ calendar popup) | `/datetime` |
| Checkout, payment, success/failed | `/checkout` |
| Receipt | `/receipt?id=` |
| Search location (+ first-time empty state) | `/search-location` |
| Map view + filters sheet | `/map` |
| Cancel booking / Remove favourite sheets | inside Bookings & Favourites |

## Animations

Built with `react-native-reanimated` (helpers in `components/motion.tsx`):
- **Press feedback**: buttons, cards, chips and date tiles spring down when pressed (`PressableScale`).
- **Entrances**: list items fade up in a stagger (`enterItem(i)`); splash logo zooms in; sign-in background slowly zooms out while the form slides up.
- **Feedback**: verify code boxes shake on error and digits pop in; favourite hearts and active tab icons pop (`Pop`); selected services show a bouncy check.
- **Layout**: lists animate reordering/removal (filters, removing a favourite, cancelling a booking); the map card slides up when a pin is tapped; the payment result popup zooms in.
- **Screens**: slide-from-right navigation, fade between auth and tabs, slide-up for search and receipt.

Entrance animations follow the phone's "Reduce motion" accessibility setting.

## Not production-ready yet
- **Verification code**: the 4-digit screen is UI only; sign-in uses Firebase Anonymous auth and stores the
  email/phone on the profile. For real codes use Firebase Phone Auth (needs an Expo dev build) or a Cloud Function that emails a code.
- **Apple / Google sign-in**: buttons show a notice; wire up `expo-apple-authentication` / Google OAuth.
- **Payments** are simulated; add Stripe via a Cloud Function.
- **Salon catalogue** is bundled in `lib/data.ts`; move it to a Firestore `salons` collection when you have real data.
- **Maps**: work in Expo Go out of the box. For a store build on Android, add a Google Maps API key
  (`android.config.googleMaps.apiKey` in `app.json`). On web the map shows a simple pin grid.
