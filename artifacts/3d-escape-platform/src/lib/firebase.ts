import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDIsPTKHNH1om2-qZPoSUKyczOw8cKwkPg",
  authDomain: "d-game-2919b.firebaseapp.com",
  projectId: "d-game-2919b",
  storageBucket: "d-game-2919b.firebasestorage.app",
  messagingSenderId: "441151597074",
  appId: "1:441151597074:web:aa01dfca266775d58686cb",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle(): Promise<string> {
  const result = await signInWithPopup(auth, googleProvider);
  const idToken = await result.user.getIdToken();
  return idToken;
}

export async function firebaseSignOut() {
  await signOut(auth);
}
