import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc, onSnapshot, collection, query, Firestore, addDoc, serverTimestamp, orderBy, limit, getDocs, where, Timestamp } from 'firebase/firestore';
import Constants from 'expo-constants';

type QueueLevelSimple = 'lite' | 'middels' | 'mye';

export interface QueueUpdateDoc {
  clubId: string;
  level: QueueLevelSimple;
  timestamp: number; // epoch ms
}

export interface QueueVoteDoc {
  clubId: string;
  level: QueueLevelSimple;
  createdAt?: any; // Firestore Timestamp | serverTimestamp
  deviceId?: string;
}

class FirebaseServiceImpl {
  private app?: FirebaseApp;
  private db?: Firestore;

  private getDb(): Firestore | undefined {
    if (this.db) {
      console.log('[Firebase] getDb(): reuse existing Firestore instance');
      return this.db;
    }
    try {
      const existing = getApps();
      console.log('[Firebase] getDb(): existing apps count =', existing.length);
      this.app = existing.length ? existing[0] : undefined;
      if (!this.app) {
        const cfg = (Constants.expoConfig?.extra as any)?.firebase || (Constants.manifest as any)?.extra?.firebase;
        if (!cfg) {
          console.warn('[Firebase] Missing config (app.json -> expo.extra.firebase). Skipping remote storage.');
          return undefined;
        }
        console.log('[Firebase] initializeApp with projectId =', cfg?.projectId);
        this.app = initializeApp(cfg);
      }
      console.log('[Firebase] getFirestore start');
      this.db = getFirestore(this.app);
      console.log('[Firebase] getFirestore success');
      return this.db;
    } catch (err) {
      console.warn('[Firebase] Failed to initialize. Running without remote storage.', err);
      return undefined;
    }
  }

  async saveQueueUpdate(update: QueueUpdateDoc): Promise<void> {
    const db = this.getDb();
    if (!db) {
      console.warn('[Firebase] saveQueueUpdate(): Firestore not available, skipping', update);
      return; // no-op if not configured
    }
    console.log('[Firebase] saveQueueUpdate(): writing document', update);
    const ref = doc(db, 'queueUpdates', `${update.clubId}`);
    await setDoc(ref, update, { merge: true });
    console.log('[Firebase] saveQueueUpdate(): write OK for clubId', update.clubId);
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
      console.warn('[Firebase] onQueueUpdates(): Firestore not available, returning no-op listener');
      return () => {};
    }
    console.log('[Firebase] onQueueUpdates(): subscribing to collection queueUpdates');
    const q = query(collection(db, 'queueUpdates'));
    return onSnapshot(q, (snapshot) => {
      console.log('[Firebase] onQueueUpdates(): snapshot size =', snapshot.size);
      const result: Record<string, QueueUpdateDoc> = {};
      snapshot.docs.forEach((d) => {
        const data = d.data() as QueueUpdateDoc;
        result[data.clubId] = data;
      });
      callback(result);
    }, (err) => {
      console.error('[Firebase] onQueueUpdates(): snapshot error', err);
    });
  }

  async fetchQueueUpdates(): Promise<Record<string, QueueUpdateDoc>> {
    const db = this.getDb();
    if (!db) return {};
    const snap = await getDocs(collection(db, 'queueUpdates'));
    const result: Record<string, QueueUpdateDoc> = {};
    snap.docs.forEach((d) => {
      const data = d.data() as QueueUpdateDoc;
      result[data.clubId] = data;
    });
    console.log('[Firebase] fetchQueueUpdates(): count =', snap.size);
    return result;
  }

  async saveQueueVote(vote: { clubId: string; level: QueueLevelSimple; deviceId?: string }): Promise<void> {
    const db = this.getDb();
    if (!db) {
      console.warn('[Firebase] saveQueueVote(): Firestore not available, skipping', vote);
      return;
    }
    const payload: QueueVoteDoc = {
      clubId: vote.clubId,
      level: vote.level,
      createdAt: serverTimestamp(),
      deviceId: vote.deviceId,
    } as QueueVoteDoc;
    console.log('[Firebase] saveQueueVote(): upserting document', payload);
    const docId = `${vote.clubId}__${vote.deviceId ?? 'anonymous'}`;
    await setDoc(doc(db, 'queueVotes', docId), payload, { merge: true });
    console.log('[Firebase] saveQueueVote(): write OK');
  }

  onRecentVotes(windowMinutes: number, callback: (stats: Record<string, { counts: Record<QueueLevelSimple, number>; total: number; lastTimestamp?: number }>) => void) {
    const db = this.getDb();
    if (!db) {
      console.warn('[Firebase] onRecentVotes(): Firestore not available');
      return () => {};
    }
    console.log('[Firebase] onRecentVotes(): subscribing to queueVotes');
    const qRef = query(collection(db, 'queueVotes'), orderBy('createdAt', 'desc'), limit(500));
    return onSnapshot(qRef, (snapshot) => {
      const now = Date.now();
      const cutoff = now - windowMinutes * 60 * 1000;
      const result: Record<string, { counts: Record<QueueLevelSimple, number>; total: number; lastTimestamp?: number }> = {};
      snapshot.docs.forEach((d) => {
        const data = d.data() as QueueVoteDoc;
        const ts = (data.createdAt?.toMillis ? data.createdAt.toMillis() : undefined) as number | undefined;
        if (!ts || ts < cutoff) return;
        if (!result[data.clubId]) {
          result[data.clubId] = { counts: { lite: 0, middels: 0, mye: 0 }, total: 0, lastTimestamp: ts };
        }
        result[data.clubId].counts[data.level] += 1;
        result[data.clubId].total += 1;
        if (!result[data.clubId].lastTimestamp || ts > (result[data.clubId].lastTimestamp as number)) {
          result[data.clubId].lastTimestamp = ts;
        }
      });
      console.log('[Firebase] onRecentVotes(): aggregated stats', result);
      callback(result);
    }, (err) => {
      console.error('[Firebase] onRecentVotes(): snapshot error', err);
    });
  }

  async fetchRecentVotes(windowMinutes: number): Promise<Record<string, { counts: Record<QueueLevelSimple, number>; total: number; lastTimestamp?: number }>> {
    const db = this.getDb();
    if (!db) return {};
    const cutoff = Date.now() - windowMinutes * 60 * 1000;
    const qRef = query(
      collection(db, 'queueVotes'),
      where('createdAt', '>=', Timestamp.fromMillis(cutoff)),
      orderBy('createdAt', 'desc'),
      limit(1000)
    );
    const snap = await getDocs(qRef);
    const result: Record<string, { counts: Record<QueueLevelSimple, number>; total: number; lastTimestamp?: number }> = {};
    snap.docs.forEach((d) => {
      const data = d.data() as QueueVoteDoc;
      const ts = data.createdAt?.toMillis ? data.createdAt.toMillis() : undefined;
      if (!ts) return;
      if (!result[data.clubId]) {
        result[data.clubId] = { counts: { lite: 0, middels: 0, mye: 0 }, total: 0, lastTimestamp: ts };
      }
      result[data.clubId].counts[data.level] += 1;
      result[data.clubId].total += 1;
      if (!result[data.clubId].lastTimestamp || ts > (result[data.clubId].lastTimestamp as number)) {
        result[data.clubId].lastTimestamp = ts;
      }
    });
    console.log('[Firebase] fetchRecentVotes(): aggregated stats', result);
    return result;
  }

  async seedVotes(
    clubId: string,
    distribution: { lite?: number; middels?: number; mye?: number }
  ): Promise<void> {
    const db = this.getDb();
    if (!db) return;
    const lite = distribution.lite ?? 0;
    const middels = distribution.middels ?? 0;
    const mye = distribution.mye ?? 0;
    const ops: Promise<any>[] = [];
    for (let i = 0; i < lite; i++) {
      ops.push(
        addDoc(collection(db, 'queueVotes'), {
          clubId,
          level: 'lite',
          createdAt: serverTimestamp(),
        } as QueueVoteDoc)
      );
    }
    for (let i = 0; i < middels; i++) {
      ops.push(
        addDoc(collection(db, 'queueVotes'), {
          clubId,
          level: 'middels',
          createdAt: serverTimestamp(),
        } as QueueVoteDoc)
      );
    }
    for (let i = 0; i < mye; i++) {
      ops.push(
        addDoc(collection(db, 'queueVotes'), {
          clubId,
          level: 'mye',
          createdAt: serverTimestamp(),
        } as QueueVoteDoc)
      );
    }
    console.log('[Firebase] seedVotes(): creating', ops.length, 'votes for', clubId, distribution);
    await Promise.all(ops);
    console.log('[Firebase] seedVotes(): done');
  }
}

export const FirebaseService = new FirebaseServiceImpl();


