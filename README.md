# Orbit — Space & Science

Orbit is a mobile app for exploring space and science news. Browse the latest articles, read their summaries and save your favourite discoveries in one place.

Add your own thoughts and photos to saved articles, revisit them in Notes and keep your collection organised with search and filters. Orbit also includes a personal profile and a choice of light or dark mode.

## Features

- DummyJSON login and simulated registration with input validation, secure session storage and logout.
- Live Spaceflight News articles with loading, error, retry and empty states.
- Article Details fetched by ID, a favourite toggle and a link to the original article.
- Account-specific favourites saved locally and restored when the account signs in again.
- Personal notes and camera/gallery photos displayed on Details, with editing and removal.
- A Notes tab with search, sorting and filters. Removing a favourite keeps its personal content.
- Home search and keyword categories, pull-to-refresh and Next/Previous page buttons.
- Profile information and saved-content counts, plus dark/light mode remembered on the device.

## Technologies used

Expo 58, React Native 0.88, React 19, TypeScript, React Navigation 7, Redux Toolkit, RTK Query, AsyncStorage, SecureStore, FileSystem, ImagePicker and Feather icons. Testing uses Jest and React Native Testing Library, with TypeScript and ESLint checks. Exact versions are in [package.json](package.json).

## Installation and setup

Use Node.js 22, npm and an Android/iOS device with an Expo client compatible with **SDK 58**, or a compatible development build. Login and live news require internet. No API key or .env file is needed.

```sh
git clone --branch dev https://github.com/Dinithi1625403/Orbit.git
cd Orbit
npm ci
npm start
```

Connect the phone and computer to the same Wi-Fi network. On Android, scan the terminal QR code using a compatible Expo Go client. If there is an SDK mismatch, use a compatible client or development build. On Windows, use `npm.cmd` if PowerShell blocks npm scripts.

`npm run android` opens an Android development target; it does not create a release APK. Install additional Expo packages with `npx expo install <package>`.

## Demo login

- Username: `emilys`
- Password: `emilyspass`

DummyJSON registration is simulated. The form is validated and submitted to `/users/add`, then returns to Login. New accounts are not saved by DummyJSON and cannot sign in; use an existing demo account.

## Screenshots

### Login

<img src="screenshots/sign-in.jpeg" alt="Login screen" width="280" />

### Home

<img src="screenshots/home.jpeg" alt="Home greeting, search and categories" width="280" />

### Details

<img src="screenshots/discovery.jpeg" alt="Article summary and original article link" width="280" />

### Favourites

<img src="screenshots/favourites.jpeg" alt="Saved article collection" width="280" />

### Notes

<img src="screenshots/notes.jpeg" alt="Notes screen with saved-content counts and filters" width="280" />

The current captures do not show a complete Home article card, the Details title/favourite toggle, or the saved note text and photo. The Notes image shows counts and controls only.

## Architecture overview

```text
App.tsx                  Providers and startup
src/navigation/          Auth flow, protected tabs and typed stacks
src/store/               Redux store, typed hooks and middleware
src/features/auth/       Forms, validation and secure sessions
src/features/discovery/  News API, Home and Details
src/features/favourites/ Saved articles and persistence
src/features/notes/      Notes, photos and storage services
src/features/profile/    Account details and statistics
src/components/          Reusable controls
src/theme/               Colours, typography, spacing and theme preference
```

RootNavigator checks the saved session before showing Login/Register or the protected Home, Favourites, Notes and Profile tabs. Details receives an article ID and loads its own data. Feature folders keep screens, state, services and tests together.

## State management choice

Redux Toolkit holds the shared profile, favourites, notes metadata and theme. RTK Query handles news requests, caching, loading, errors and refetching. Thunks coordinate multi-step note/photo operations, while listeners handle persistence. Form inputs and unsaved drafts stay in component state.

AsyncStorage saves favourites and notes metadata under account-specific keys, plus the device-wide theme preference. The access token is stored only in SecureStore. Photos are copied to app-owned document storage; their relative paths are stored in the metadata.

## Key Decisions

### 1. Redux Toolkit and RTK Query

My app needs to show the same favourites and notes on different screens. Redux Toolkit keeps this information in one place, so a change on one screen is reflected on the others. RTK Query handles fetching space news and provides loading, error and retry states without repeating the same request code. This makes the app easier to maintain, although understanding the store, actions and middleware adds some complexity.

### 2. Organising the code by feature

My project groups related code into features such as authentication, discovery, favourites and notes. This makes it easier for me to find a screen together with its state, services and tests when making a change. Common buttons, inputs and theme values are kept separately so different screens can reuse them. Some features still need information from others, so their connections must be handled carefully.

### 3. Storing notes and photos separately

My app saves note text and photo references in AsyncStorage, while the actual photos are copied into the app's document storage. This avoids putting large image data in Redux or JSON and keeps attachments available after the image picker closes. When a photo is removed, only the app's copy is deleted, leaving the gallery original untouched. This needs extra file cleanup code, and the saved content has no cloud backup.

## Testing

```sh
npm run typecheck
npm run lint
npm test -- --watch=false --runInBand
npx expo-doctor
```

Verified on **13 December 2026**: TypeScript and ESLint passed, **26 Jest suites / 185 tests passed**, and Expo Doctor passed **20/20 checks**.

Tests cover input validation, authentication/logout, favourites add/remove/restoration, account separation, notes CRUD, photo handling, storage failures, API errors/retry and theme persistence. The favourites integration tests also check removal followed by a fresh store and switching between two accounts with saved articles.

Native services and network responses are mocked. Fresh-store tests verify persistence logic, not a physical phone restart or native permission dialogs.

## Important limitations

- DummyJSON is a public demo service. Registration is simulated and expired sessions require login again. SecureStore authentication is native-focused; browser login is unsupported.
- Live news requires internet. Saved metadata can appear if live Details fails, but this is not a full offline-first app. Search filters the loaded page only.
- Notes/photos are local, without cloud sync or app-managed encryption. Clearing app data can remove them. Public demo accounts are unsuitable for private production use.
- Notes are limited to 1,000 characters. Photos support JPG/PNG/WebP, up to four per article, 40 per account and 8 MB each.
- Conflicting legacy/current notes are preserved and reported; there is no conflict-merging screen. Slow native writes can delay queued operations.
- Camera/gallery permissions, restart persistence and layouts still need physical-device verification. No signed release APK is included.

## Image credits

Bundled Saturn artwork: NASA/JPL/Space Science Institute, PIA11141, [Saturn … Four Years On](https://science.nasa.gov/photonotes/saturn-four-years-on/). Article images belong to their respective publishers. No NASA endorsement is implied.
