import {getApp, getApps, initializeApp} from 'firebase/app';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FirebaseAuth from 'firebase/auth';
import {Dependencies, getAuth, initializeAuth, type Persistence} from 'firebase/auth';
import {getFirestore} from 'firebase/firestore';
import {Platform} from 'react-native';

const requiredEnvVars = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
} as const;

type AsyncStorageType = Pick<
    typeof AsyncStorage,
    'setItem' | 'getItem' | 'removeItem'
>;
type ReactNativePersistenceFactory = (storage: AsyncStorageType) => Persistence;

/**
 * Ensure firebase configs are present and set up correctly. This is especially important for React Native where missing
 * configs can lead to silent failures and hard-to-debug issues.
 */
function ensureFirebaseEnv() {
  const missing = Object.entries(requiredEnvVars)
      .filter(([, value]) => !value)
      .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(
        `Missing Firebase environment variables: ${missing.join(', ')} [/.env]`
    );
  }
}

/**
 * Return the runtime function `getReactNativePersistence` if it exists. This function was added in `firebase@9.22.0` to
 * support React Native AsyncStorage persistence.
 *
 * @param authModule - module to find the function on
 */
function getReactNativePersistenceFactory(authModule: typeof FirebaseAuth) {
  const authModuleRecord = authModule as Record<string, unknown>;
  const candidate = authModuleRecord['getReactNativePersistence'];
  return typeof candidate === 'function' ? candidate as ReactNativePersistenceFactory : null;
}

/**
 * Initialize Firebase auth by looking into async storage for an existing session
 */
function initializeFirebaseAuth() {
  if (Platform.OS === 'web') return getAuth(app);
  try {
    const reactNativePersistenceFactory = getReactNativePersistenceFactory(FirebaseAuth);
    if (reactNativePersistenceFactory) {
      const dependencies: Dependencies = {
        persistence: reactNativePersistenceFactory(AsyncStorage),
      };
      return initializeAuth(app, dependencies);
    }
    return getAuth(app);
  } catch (error) {
    if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'auth/already-initialized'
    ) {
      return getAuth(app);
    }

    throw error;
  }
}

// boostrap firebase/auth and firestore
ensureFirebaseEnv();
const app = getApps().length ? getApp() : initializeApp(requiredEnvVars);
export const auth = initializeFirebaseAuth();
export const firestore = getFirestore(app);
