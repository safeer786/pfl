import admin from 'firebase-admin';
import { getAuth } from 'firebase-admin/auth';
import { getDatabase } from 'firebase-admin/database';
import serviceAccount from '../firebase_secret.json' with {type: 'json'};

// Initialize app only once
const firebase_app =
  admin.apps.length === 0
    ? admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        databaseURL: 'https://good2go-5759d-default-rtdb.firebaseio.com/'
      })
    : admin.app();

export const authFirebase = getAuth(firebase_app);
export const dbFirebase = getDatabase(firebase_app);
export default admin;