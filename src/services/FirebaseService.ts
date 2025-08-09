import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc, onSnapshot, collection, query, Firestore } from 'firebase/firestore';
import Constants from 'expo-constants';

type QueueLevelSimple = 'lite' | 'middels' | 'mye';

export interface QueueUpdateDoc {
  clubId: string;
  level: QueueLevelSimple;
  timestamp: number; // epoch ms
}

class FirebaseServiceImpl {
  private app?: FirebaseApp;
  private db?: Firestore;

  private getDb(): Firestore | undefined {
    if (this.db) return this.db;
    try {
      const existing = getApps();
      this.app = existing.length ? existing[0] : undefined;
      if (!this.app) {
        const cfg = (Constants.expoConfig?.extra as any)?.firebase || (Constants.manifest as any)?.extra?.firebase;
        if (!cfg) {
          console.warn('Firebase config missing (app.json -> expo.extra.firebase). Skipping remote storage.');
          return undefined;
        }
        this.app = initializeApp(cfg);
      }
      this.db = getFirestore(this.app);
      return this.db;
    } catch (err) {
      console.warn('Failed to initialize Firebase. Running without remote storage.', err);
      return undefined;
    }
  }

  async saveQueueUpdate(update: QueueUpdateDoc): Promise<void> {
    const db = this.getDb();
    if (!db) return; // no-op if not configured
    const ref = doc(db, 'queueUpdates', `${update.clubId}`);
    await setDoc(ref, update, { merge: true });
  }

  async getQueueUpdate(clubId: string): Promise<QueueUpdateDoc | null> {
    const db = this.getDb();
    if (!db) return null;
    const ref = doc(db, 'queueUpdates', clubId);
    const snap = await getDoc(ref);
    return snap.exists() ? (snap.data() as QueueUpdateDoc) : null;
  }

  onQueueUpdates(callback: (updates: Record<string, QueueUpdateDoc>) => void) {
    const db = this.getDb();
    if (!db) {
      // return no-op unsubscribe
      return () => {};
    }
    const q = query(collection(db, 'queueUpdates'));
    return onSnapshot(q, (snapshot) => {
      const result: Record<string, QueueUpdateDoc> = {};
      snapshot.docs.forEach((d) => {
        const data = d.data() as QueueUpdateDoc;
        result[data.clubId] = data;
      });
      callback(result);
    });
  }
}

export const FirebaseService = new FirebaseServiceImpl();


