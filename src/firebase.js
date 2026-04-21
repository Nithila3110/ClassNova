// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAGW5Qy-SK3NiHQSPVKySJdiBKZFAE7VKI",
  authDomain: "classnova-c51b2.firebaseapp.com",
  projectId: "classnova-c51b2",
  storageBucket: "classnova-c51b2.firebasestorage.app",
  messagingSenderId: "723292763333",
  appId: "1:723292763333:web:d624818ac7d63b6247ecac"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);


export { db };