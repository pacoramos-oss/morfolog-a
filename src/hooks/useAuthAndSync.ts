import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGooglePopup,
  signOutFirebase
} from '../firebase';
import type {
  AccessPreference,
  CategoryId,
  StudyPlanState,
  StudySessionRecord,
  UserProgressState
} from '../types/morphology';
import {
  createEmptySession,
  createSessionId,
  loadAccessPreference,
  recordSessionActivity,
  resolveSignedInProgress,
  sanitizeProfileFields,
  sanitizeProgressState,
  sanitizeStudyPlan,
  sanitizeStudySessionForFirestore,
  saveAccessPreference,
  sortSessionsByRecent,
  type SessionActivityEvent
} from '../utils/sessionTracking';

interface UseAuthAndSyncOptions {
  userState: UserProgressState;
  studyPlan: StudyPlanState;
  onHydrateFromCloud: (progress: UserProgressState, plan: StudyPlanState) => void;
}

function timestampToIso(ts: unknown, fallbackIso: string): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toISOString();
  }
  if (typeof ts === 'string') return ts;
  return fallbackIso;
}

export function useAuthAndSync({
  userState,
  studyPlan,
  onHydrateFromCloud
}: UseAuthAndSyncOptions) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [accessPreference, setAccessPreference] = useState<AccessPreference>(() =>
    loadAccessPreference(typeof window !== 'undefined' ? window.localStorage : null)
  );

  const [activeSession, setActiveSession] = useState<StudySessionRecord>(() =>
    createEmptySession(createSessionId(), 'guest')
  );
  const [sessionsHistory, setSessionsHistory] = useState<StudySessionRecord[]>([]);

  const latestUserStateRef = useRef(userState);
  latestUserStateRef.current = userState;
  const latestStudyPlanRef = useRef(studyPlan);
  latestStudyPlanRef.current = studyPlan;
  const latestActiveSessionRef = useRef(activeSession);
  latestActiveSessionRef.current = activeSession;
  const onHydrateRef = useRef(onHydrateFromCloud);
  onHydrateRef.current = onHydrateFromCloud;

  const cloudReadyUidRef = useRef<string | null>(null);
  const sessionCreatedInCloudRef = useRef<string | null>(null);

  useEffect(() => {
    saveAccessPreference(
      typeof window !== 'undefined' ? window.localStorage : null,
      accessPreference
    );
  }, [accessPreference]);

  const ensureCloudSessionCreated = useCallback(
    async (uid: string, session: StudySessionRecord) => {
      if (sessionCreatedInCloudRef.current === `${uid}:${session.id}`) return;
      const sessionPath = `users/${uid}/sessions/${session.id}`;
      try {
        const cleanSession = sanitizeStudySessionForFirestore(session, uid);
        await setDoc(doc(db, 'users', uid, 'sessions', session.id), {
          ...cleanSession,
          status: 'active',
          startedAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        sessionCreatedInCloudRef.current = `${uid}:${session.id}`;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, sessionPath);
      }
    },
    []
  );

  // Listen to Firebase Auth state changes
  useEffect(() => {
    let unsubSessions: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async currentUser => {
      if (unsubSessions) {
        unsubSessions();
        unsubSessions = null;
      }

      setUser(currentUser);
      setAuthReady(true);

      if (!currentUser) {
        cloudReadyUidRef.current = null;
        sessionCreatedInCloudRef.current = null;
        setSessionsHistory([]);
        return;
      }

      setAccessPreference('google');
      setAuthError(null);

      const uid = currentUser.uid;
      const userDocPath = `users/${uid}`;

      try {
        const userRef = doc(db, 'users', uid);
        const snap = await getDoc(userRef);
        const profile = sanitizeProfileFields({
          displayName: currentUser.displayName,
          email: currentUser.email,
          photoURL: currentUser.photoURL
        });

        if (!snap.exists()) {
          const cleanProgress = sanitizeProgressState(latestUserStateRef.current);
          const cleanPlan = sanitizeStudyPlan(latestStudyPlanRef.current);
          await setDoc(userRef, {
            uid,
            displayName: profile.displayName,
            email: profile.email,
            photoURL: profile.photoURL,
            progress: cleanProgress,
            studyPlan: cleanPlan,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
          cloudReadyUidRef.current = uid;
        } else {
          const data = snap.data() as {
            progress?: UserProgressState;
            studyPlan?: StudyPlanState;
          };
          const mergedProgress = resolveSignedInProgress(
            latestUserStateRef.current,
            data.progress ?? null
          );
          const mergedPlan = sanitizeStudyPlan(
            data.studyPlan ?? latestStudyPlanRef.current
          );
          onHydrateRef.current(mergedProgress, mergedPlan);
          cloudReadyUidRef.current = uid;

          // Keep profile metadata and resolved state synchronized
          await updateDoc(userRef, {
            displayName: profile.displayName,
            email: profile.email,
            photoURL: profile.photoURL,
            progress: mergedProgress,
            studyPlan: mergedPlan,
            updatedAt: serverTimestamp()
          });
        }

        // Start or bind an active cloud session for this authenticated visit
        const currentLocalSession = latestActiveSessionRef.current;
        const boundSession: StudySessionRecord = {
          ...currentLocalSession,
          id:
            currentLocalSession.uid === uid && currentLocalSession.status === 'active'
              ? currentLocalSession.id
              : createSessionId(),
          uid,
          status: 'active'
        };
        setActiveSession(boundSession);
        latestActiveSessionRef.current = boundSession;
        await ensureCloudSessionCreated(uid, boundSession);

        // Subscribe to this user's sessions list ONLY after auth + user doc are ready
        const sessionsQuery = query(
          collection(db, 'users', uid, 'sessions'),
          where('uid', '==', uid),
          limit(50)
        );
        unsubSessions = onSnapshot(
          sessionsQuery,
          snapshot => {
            const list: StudySessionRecord[] = snapshot.docs.map(d => {
              const raw = d.data();
              const nowIso = new Date().toISOString();
              return {
                id: typeof raw.id === 'string' ? raw.id : d.id,
                uid: typeof raw.uid === 'string' ? raw.uid : uid,
                status: raw.status === 'completed' ? 'completed' : 'active',
                mode: raw.mode ?? 'explore',
                exercisesCompleted:
                  typeof raw.exercisesCompleted === 'number' ? raw.exercisesCompleted : 0,
                correctAnswers:
                  typeof raw.correctAnswers === 'number' ? raw.correctAnswers : 0,
                xpEarned: typeof raw.xpEarned === 'number' ? raw.xpEarned : 0,
                categoriesPracticed: Array.isArray(raw.categoriesPracticed)
                  ? (raw.categoriesPracticed as CategoryId[])
                  : [],
                activities: Array.isArray(raw.activities)
                  ? (raw.activities as string[])
                  : [],
                lastActivitySummary:
                  typeof raw.lastActivitySummary === 'string'
                    ? raw.lastActivitySummary
                    : '',
                startedAtIso: timestampToIso(raw.startedAt, nowIso),
                updatedAtIso: timestampToIso(raw.updatedAt, nowIso)
              };
            });
            setSessionsHistory(sortSessionsByRecent(list));
          },
          error => {
            handleFirestoreError(error, OperationType.LIST, `users/${uid}/sessions`);
          }
        );
      } catch (error) {
        if (error instanceof Error && error.message.includes('Quota exceeded')) {
          setAuthError(
            'Se ha alcanzado el límite diario de base de datos gratuita. Tu progreso sigue guardándose en este dispositivo.'
          );
          return;
        }
        handleFirestoreError(error, OperationType.GET, userDocPath);
      }
    });

    return () => {
      unsubAuth();
      if (unsubSessions) unsubSessions();
    };
  }, [ensureCloudSessionCreated]);

  const syncProgressToCloud = useCallback(
    async (nextProgress: UserProgressState) => {
      const uid = auth.currentUser?.uid;
      if (!uid || cloudReadyUidRef.current !== uid) return;
      const clean = sanitizeProgressState(nextProgress);
      try {
        await updateDoc(doc(db, 'users', uid), {
          progress: clean,
          updatedAt: serverTimestamp()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
      }
    },
    []
  );

  const syncStudyPlanToCloud = useCallback(async (nextPlan: StudyPlanState) => {
    const uid = auth.currentUser?.uid;
    if (!uid || cloudReadyUidRef.current !== uid) return;
    const clean = sanitizeStudyPlan(nextPlan);
    try {
      await updateDoc(doc(db, 'users', uid), {
        studyPlan: clean,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
    }
  }, []);

  const logSessionEvent = useCallback(
    async (event: SessionActivityEvent) => {
      const updated = recordSessionActivity(latestActiveSessionRef.current, event);
      latestActiveSessionRef.current = updated;
      setActiveSession(updated);

      const uid = auth.currentUser?.uid;
      if (!uid || cloudReadyUidRef.current !== uid) return;

      const sessionPath = `users/${uid}/sessions/${updated.id}`;
      try {
        await ensureCloudSessionCreated(uid, updated);
        const clean = sanitizeStudySessionForFirestore(updated, uid);
        await updateDoc(doc(db, 'users', uid, 'sessions', updated.id), {
          mode: clean.mode,
          exercisesCompleted: clean.exercisesCompleted,
          correctAnswers: clean.correctAnswers,
          xpEarned: clean.xpEarned,
          categoriesPracticed: clean.categoriesPracticed,
          activities: clean.activities,
          lastActivitySummary: clean.lastActivitySummary,
          updatedAt: serverTimestamp()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, sessionPath);
      }
    },
    [ensureCloudSessionCreated]
  );

  const handleSignInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithGooglePopup();
      setAccessPreference('google');
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Inicio de sesión cancelado. Puedes seguir practicando sin registro o intentarlo de nuevo.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('El navegador bloqueó la ventana de Google. Permite las ventanas emergentes e inténtalo de nuevo.');
      } else {
        setAuthError('No se pudo iniciar sesión con Google en este momento. Puedes seguir usando la app sin registro.');
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleContinueAsGuest = useCallback(() => {
    setAuthError(null);
    setAccessPreference('guest');
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      const uid = auth.currentUser?.uid;
      const curSession = latestActiveSessionRef.current;
      if (uid && cloudReadyUidRef.current === uid && curSession.status === 'active') {
        const clean = sanitizeStudySessionForFirestore(curSession, uid);
        try {
          await ensureCloudSessionCreated(uid, curSession);
          await updateDoc(doc(db, 'users', uid, 'sessions', curSession.id), {
            status: 'completed',
            mode: clean.mode,
            exercisesCompleted: clean.exercisesCompleted,
            correctAnswers: clean.correctAnswers,
            xpEarned: clean.xpEarned,
            categoriesPracticed: clean.categoriesPracticed,
            activities: clean.activities,
            lastActivitySummary: clean.lastActivitySummary,
            updatedAt: serverTimestamp()
          });
        } catch (error) {
          handleFirestoreError(
            error,
            OperationType.UPDATE,
            `users/${uid}/sessions/${curSession.id}`
          );
        }
      }
      await signOutFirebase();
      setAccessPreference('guest');
      const freshGuestSession = createEmptySession(createSessionId(), 'guest');
      latestActiveSessionRef.current = freshGuestSession;
      setActiveSession(freshGuestSession);
    } finally {
      setAuthBusy(false);
    }
  }, [ensureCloudSessionCreated]);

  return {
    user,
    authReady,
    authBusy,
    authError,
    accessPreference,
    activeSession,
    sessionsHistory,
    handleSignInWithGoogle,
    handleContinueAsGuest,
    handleSignOut,
    syncProgressToCloud,
    syncStudyPlanToCloud,
    logSessionEvent
  };
}
