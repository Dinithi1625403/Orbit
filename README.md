# Orbit — Space & Science

Orbit is my IN3210 Mobile Applications Development Assignment 2 project. It lets users browse space news, save favourite articles and attach personal notes and photos.

My last index digit is **2**, so the domain is **Space & Science**. My second-last digit is **4**, so the required twist is **Personal Notes & Photos**.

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
git clone https://github.com/Dinithi1625403/SpaceVerse.git
cd SpaceVerse
npm ci
npm start
```

Connect the phone and computer to the same Wi-Fi network. On Android, scan the terminal QR code using a compatible Expo Go client. If there is an SDK mismatch, use a compatible client or development build. On Windows, use `npm.cmd` if PowerShell blocks npm scripts.

The repository is named SpaceVerse; the application is named Orbit. `npm run android` opens an Android development target; it does not create a release APK. Install additional Expo packages with `npx expo install <package>`.

## Demo login

- Username: `emilys`
- Password: `emilyspass`

DummyJSON registration is simulated. The form is validated and submitted to `/users/add`, then returns to Login. New accounts are not saved by DummyJSON and cannot sign in; use an existing demo account.

## Screenshots

### Login

![Login screen](screenshots/sign-in.jpeg)

### Home

![Home greeting, search and categories](screenshots/home.jpeg)

### Details

![Article summary and original article link](screenshots/discovery.jpeg)

### Favourites

![Saved article collection](screenshots/favourites.jpeg)

### Notes

![Notes screen with saved-content counts and filters](screenshots/notes.jpeg)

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

1. **Redux Toolkit and RTK Query:** My app needs favourites and notes to stay consistent across screens. Shared state and API hooks reduce repeated code and provide consistent request status. The trade-off is extra concepts such as reducers, middleware and caching. Query caching alone does not make the news feed fully available offline.
2. **Feature-based folders:** Keeping each feature's screens, state, services and tests together makes the project easier to navigate. Shared controls and theme values can be reused. Features still depend on account and article information, so those connections need to stay clear.
3. **Separate note metadata and photo files:** My app stores note text and photo references as JSON, while the actual photos are copied into document storage. This avoids relying on temporary picker files and keeps image data out of Redux. Metadata is saved before unused copies are removed, protecting saved attachments. The trade-off is extra cleanup logic and no cloud backup.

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
