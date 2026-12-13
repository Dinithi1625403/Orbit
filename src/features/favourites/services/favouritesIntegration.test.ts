// Verify a fresh store restores favourites from persisted JSON metadata.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';
import authReducer, { setAuthenticatedUser } from '../../auth/authSlice';
import favouritesReducer, { removeFavourite, toggleFavourite } from '../favouritesSlice';
import { createFavouritesPersistence } from './favouritesPersistence';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true, default: { getItem: jest.fn(), setItem: jest.fn() },
}));
beforeEach(() => { jest.resetAllMocks(); });
function makeStore() {
  const listener = createFavouritesPersistence();
  return configureStore({
    reducer: { auth: authReducer, favourites: favouritesReducer },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listener.middleware),
  });
}
function until(store: ReturnType<typeof makeStore>, predicate: () => boolean) {
  if (predicate()) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const unsubscribe = store.subscribe(() => {
      if (predicate()) { unsubscribe(); resolve(); }
    });
  });
}

test('fresh application store restores account metadata through JSON storage after restart', async () => {
  const disk = new Map<string, string>();
  jest.mocked(AsyncStorage.getItem).mockImplementation(async (key) => disk.get(key) ?? null);
  jest.mocked(AsyncStorage.setItem).mockImplementation(async (key, value) => { disk.set(key, value); });
  const user = { id: 1, username: 'emilys', firstName: 'Emily' };
  const article = { id: 42, title: 'Saved across restarts', news_site: 'Science Desk', image_url: null };
  const first = makeStore();
  first.dispatch(setAuthenticatedUser(user));
  await until(first, () => first.getState().favourites.hydration === 'ready');
  first.dispatch(toggleFavourite(article));
  await until(first, () => first.getState().favourites.savedRevision === 1);
  expect(JSON.parse(disk.get('@orbit/favourites/1') ?? 'null')).toEqual([article]);

  // A genuinely new Redux store has no in-memory favourites or query cache.
  const restarted = makeStore();
  expect(restarted.getState().favourites.articles).toEqual([]);
  restarted.dispatch(setAuthenticatedUser(user));
  await until(restarted, () => restarted.getState().favourites.hydration === 'ready');
  expect(restarted.getState().favourites.articles).toEqual([article]);

  const otherAccount = makeStore();
  otherAccount.dispatch(setAuthenticatedUser({ ...user, id: 2 }));
  await until(otherAccount, () => otherAccount.getState().favourites.hydration === 'ready');
  expect(otherAccount.getState().favourites.articles).toEqual([]);
});

test('removal survives a fresh store and account switching preserves each saved collection', async () => {
  const disk = new Map<string, string>();
  jest.mocked(AsyncStorage.getItem).mockImplementation(async (key) => disk.get(key) ?? null);
  jest.mocked(AsyncStorage.setItem).mockImplementation(async (key, value) => { disk.set(key, value); });
  const userA = { id: 1, username: 'emilys', firstName: 'Emily' };
  const userB = { id: 2, username: 'michaelw', firstName: 'Michael' };
  const removed = { id: 42, title: 'Remove this article' };
  const retained = { id: 43, title: 'Keep this article' };
  const otherArticle = { id: 99, title: 'Other account article' };
  const app = makeStore();
  app.dispatch(setAuthenticatedUser(userA));
  await until(app, () => app.getState().favourites.hydration === 'ready');
  app.dispatch(toggleFavourite(removed));
  app.dispatch(toggleFavourite(retained));
  await until(app, () => app.getState().favourites.savedRevision === 2);

  app.dispatch(setAuthenticatedUser(userB));
  expect(app.getState().favourites.articles).toEqual([]);
  await until(app, () => app.getState().favourites.hydration === 'ready');
  app.dispatch(toggleFavourite(otherArticle));
  await until(app, () => app.getState().favourites.savedRevision === 1);

  app.dispatch(setAuthenticatedUser(userA));
  expect(app.getState().favourites.articles).toEqual([]);
  await until(app, () => app.getState().favourites.hydration === 'ready');
  expect(app.getState().favourites.articles).toEqual([removed, retained]);
  app.dispatch(removeFavourite(removed.id));
  await until(app, () => app.getState().favourites.savedRevision === 1);
  expect(JSON.parse(disk.get('@orbit/favourites/1') ?? 'null')).toEqual([retained]);
  expect(JSON.parse(disk.get('@orbit/favourites/2') ?? 'null')).toEqual([otherArticle]);

  const restarted = makeStore();
  restarted.dispatch(setAuthenticatedUser(userA));
  await until(restarted, () => restarted.getState().favourites.hydration === 'ready');
  expect(restarted.getState().favourites.articles).toEqual([retained]);
  restarted.dispatch(setAuthenticatedUser(userB));
  expect(restarted.getState().favourites.articles).toEqual([]);
  await until(restarted, () => restarted.getState().favourites.hydration === 'ready');
  expect(restarted.getState().favourites.articles).toEqual([otherArticle]);
  // Restoration must not rewrite either account's saved data.
  expect(AsyncStorage.setItem).toHaveBeenCalledTimes(4);
});
