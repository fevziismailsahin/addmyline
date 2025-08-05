
import { initializeApp, getApp, getApps, cert } from 'firebase-admin/app';

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : undefined;

const appName = 'firebase-admin-app';

export function getFirebaseAdminApp() {
  if (getApps().find(app => app.name === appName)) {
    return getApp(appName);
  }

  if (!serviceAccount) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT environment variable is not set.');
  }

  return initializeApp(
    {
      credential: cert(serviceAccount),
    },
    appName
  );
}
