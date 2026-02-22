/* ============================================
   QUINTYX CAPITAL — FIREBASE CONFIGURATION
   ============================================ */

// Firebase v9 compat SDK (loaded via CDN in HTML)
const firebaseConfig = {
  apiKey: "AIzaSyD7xf0-ozrg3QM4KwGjSzq-RwX0sWDLemM",
  authDomain: "quintyx-c6bb3.firebaseapp.com",
  projectId: "quintyx-c6bb3",
  storageBucket: "quintyx-c6bb3.firebasestorage.app",
  messagingSenderId: "870830729191",
  appId: "1:870830729191:web:4c29b86fd1d15093f3ff42",
  measurementId: "G-GTEG44SCVY"
};

// Initialize Firebase (guard against double-init)
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const db = firebase.firestore();
const auth = firebase.auth();
