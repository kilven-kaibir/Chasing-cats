import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
    getAuth,
    GoogleAuthProvider
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBMOkjBU3denYJyakwDiUVSCpEGY0tDLnc",
    authDomain: "kilven3mk.firebaseapp.com",
    projectId: "kilven3mk",
    storageBucket: "kilven3mk.firebasestorage.app",
    messagingSenderId: "207032942848",
    appId: "1:207032942848:web:640f3764e208d164aa73e5",
    measurementId: "G-SD8V9JG0G2"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

const db = getFirestore(app);

export {
    app,
    auth,
    googleProvider,
    db
};