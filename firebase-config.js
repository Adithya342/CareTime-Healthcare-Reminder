
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAQrVYxE5MU4g8NxA7wEmEASB2rXvsJb6Y",
  authDomain: "caretime-healthcare.firebaseapp.com",
  projectId: "caretime-healthcare",
  storageBucket: "caretime-healthcare.firebasestorage.app",
  messagingSenderId: "429414806084",
  appId: "1:429414806084:web:6c12d6d254500416464211"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
