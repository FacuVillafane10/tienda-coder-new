// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// Versión "lite": lee y escribe igual, pero pesa mucho menos porque no trae la sincronización
// en tiempo real, que el sitio no usa. No mezclar con imports de "firebase/firestore".
import { getFirestore } from "firebase/firestore/lite";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB6IBvFtUNgRdgJWge15yWDjMtgnWdoxIk",
  authDomain: "tienda-coder-app.firebaseapp.com",
  projectId: "tienda-coder-app",
  storageBucket: "tienda-coder-app.firebasestorage.app",
  messagingSenderId: "556891285175",
  appId: "1:556891285175:web:48b52ee1bb739310744f32"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
