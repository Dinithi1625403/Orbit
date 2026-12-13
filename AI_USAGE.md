# AI Usage

## How I Used AI

I used OpenAI Codex for help with unfamiliar implementations, difficult errors and time-sensitive development tasks. It helped implement and debug authentication, API requests, favourites, notes/photos and shared UI, as well as write tests and documentation. I remain responsible for understanding and checking the submitted code.

## Improvement of AI-Assisted Work

I asked AI to review favourites persistence, particularly when restarting the application or switching user accounts. The implementation already saved favourites in AsyncStorage using a key containing the user's ID, so each account had a separate saved collection.

During this review, a gap was identified in the integration tests: they did not check that removing a favourite remained effective after creating a fresh Redux store and switching between two accounts with saved articles. AI added a regression test that saves articles for both users, removes one article, creates a fresh store and verifies that each user's remaining favourites are restored separately.

I requested this verification because Redux Toolkit manages the current application state, while AsyncStorage preserves favourites after the app closes. This improvement strengthened the tests without changing the working persistence implementation. AI implemented the test following my request.

## Verification

All 30 favourites tests passed, along with TypeScript and ESLint checks. The tests use mocked AsyncStorage; they verify restoration logic rather than a physical device restart.
