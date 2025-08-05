
// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAAmbnXKvHMtbCTOxheAfxsImr7WEcvsP0",
  authDomain: "addmyline.firebaseapp.com",
  projectId: "addmyline",
  storageBucket: "addmyline.appspot.com",
  messagingSenderId: "1030664134330",
  appId: "1:1030664134330:web:ce6cfe0398f28174016c83",
  measurementId: "G-NS2TV36Z78"
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const analytics = isSupported().then(yes => yes ? getAnalytics(app) : null);

export { app, analytics };
