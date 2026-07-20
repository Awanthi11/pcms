import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAbOOQGNtM26heon_fgFfCLVn3BzD5hELQ",
  authDomain: "pcms-8881b.firebaseapp.com",
  projectId: "pcms-8881b",
  storageBucket: "pcms-8881b.firebasestorage.app",
  messagingSenderId: "89102743457",
  appId: "1:89102743457:web:0c244b30ef98a501d87de0"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
