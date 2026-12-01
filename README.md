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
npx expo start         # press i / a / w for iOS, Android, web
```

## Firebase setup

1. Firebase console → create a project → add a **Web app** → copy the config into `.env`.
2. **Authentication** → Sign-in method → enable **Email/Password** (free on the Spark plan).
3. **Firestore Database** → create database, then deploy the rules and index in this repo:
   `firebase deploy --only firestore:rules,firestore:indexes`

Data model:
- `users/{uid}`: `{ contact, updatedAt }`
- `users/{uid}/favourites/{salonId}`
- `bookings/{id}`: `{ userId, salonId, serviceIds, stylistId, date, time, total, paymentMethod, status, customerName, createdAt }`
- `salons/{ownerUid}`: `{ ownerId, name, phone, address, city, about, lat, lng, coverIndex, menu[], hours[7], status }`. One salon per barber account; registered salons appear for customers alongside the sample ones. Addresses are placed on the map with OpenStreetMap Nominatim (free).

## Screens

| Flow | Route |
|---|---|
| Splash | `/` |
| Sign-in (email), then sign in / create account / forgot password | `/sign-in`, `/password` |
| Home, Bookings, Favourites, Profile (tabs) | `/home`, `/bookings`, `/favourites`, `/profile` |
| Booking 1: salon + choose services (sticky booking bar) | `/salon/[id]` |
| Booking 2: stylist, date & time on one screen (+ calendar popup) | `/datetime` |
| Booking 3: review & pay | `/checkout` |
| Booking confirmed ticket (add to calendar, directions) | `/confirmed?id=` |
| Receipt | `/receipt?id=` |
| Search location (+ first-time empty state) | `/search-location` |
| Map view + filters sheet | `/map` |
| Barber / salon registration (account → salon → services → hours) | `/barber/register` |
| Barber dashboard (open/pause, today's bookings, mark done / cancel) | `/barber/dashboard` |
| Cancel booking / Remove favourite sheets | inside Bookings & Favourites |

## Website version (Vercel)

The same code builds a website: `npm run build:web` outputs a static site in `dist/`.
`vercel.json` is set up, so on vercel.com: **Add New → Project → import this GitHub repo → Deploy**.
Every push to `main` redeploys automatically. Maps use OpenStreetMap on the web too.

## Animations

Built with `react-native-reanimated` (helpers in `components/motion.tsx`):
- **Press feedback**: buttons, cards, chips and date tiles spring down when pressed (`PressableScale`).
- **Entrances**: list items fade up in a stagger (`enterItem(i)`); splash logo zooms in; sign-in background slowly zooms out while the form slides up.
- **Feedback**: the password form shakes on a wrong password; favourite hearts and active tab icons pop (`Pop`); selected services show a bouncy check.
- **Layout**: lists animate reordering/removal (filters, removing a favourite, cancelling a booking); the map card slides up when a pin is tapped; the payment result popup zooms in.
- **Screens**: slide-from-right navigation, fade between auth and tabs, slide-up for search and receipt.

Entrance animations follow the phone's "Reduce motion" accessibility setting.

## Not production-ready yet
- **Sign-in** uses Firebase Email/Password (free). New accounts get a free verification email; "Forgot password" sends a free reset email. The design's code screen was replaced by a password screen, because email/SMS codes need paid Firebase features.
- **Apple / Google sign-in**: buttons show a notice; wire up `expo-apple-authentication` / Google OAuth.
- **Payments** are simulated; add Stripe via a Cloud Function.
- **Salon catalogue** is bundled in `lib/data.ts`; move it to a Firestore `salons` collection when you have real data.
- **Maps** use **OpenStreetMap** tiles (free, no API key) via `react-native-maps` `UrlTile` on phones and a
  built-in tile renderer on web (`components/OsmMap*.tsx`). The public OSM tile server is fine for testing and small
  apps; for heavy traffic switch `OSM_TILE_URL` in `components/osm.ts` to a hosted provider (e.g. MapTiler, Stadia).
  Android store builds still need a Google Maps API key for `react-native-maps` itself.
