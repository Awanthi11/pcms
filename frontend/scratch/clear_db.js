import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc, setDoc } from "firebase/firestore";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAbOOQGNtM26heon_fgFfCLVn3BzD5hELQ",
  authDomain: "pcms-8881b.firebaseapp.com",
  projectId: "pcms-8881b",
  storageBucket: "pcms-8881b.firebasestorage.app",
  messagingSenderId: "89102743457",
  appId: "1:89102743457:web:0c244b30ef98a501d87de0"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const collections = [
  'appointments',
  'notifications',
  'services',
  'bills',
  'pets',
  'staff',
  'feedback',
  'users',
  'reminders',
  'medical_records',
  'vaccinations'
];

async function run() {
  const email = `cleaner-${Date.now()}@pcms.com`;
  const password = "password123";
  
  try {
    console.log(`Registering temporary petowner user: ${email}...`);
    await createUserWithEmailAndPassword(auth, email, password);
    console.log("Registered in Auth successfully! Writing user document...");
    
    await setDoc(doc(db, 'users', email), {
      name: "Temporary Cleaner",
      email: email,
      phone: "0771234567",
      address: "123 Street",
      role: "petowner",
      createdAt: new Date().toISOString()
    });
    console.log("Petowner user document created!");
  } catch (regError) {
    console.error("Registration/setDoc failed:", regError.message);
    process.exit(1);
  }

  console.log("Starting database clear...");
  for (const collName of collections) {
    try {
      const colRef = collection(db, collName);
      const snapshot = await getDocs(colRef);
      console.log(`Deleting ${snapshot.size} documents from collection: ${collName}`);
      for (const document of snapshot.docs) {
        if (collName === 'users' && document.id === email) {
          continue;
        }
        await deleteDoc(doc(db, collName, document.id));
      }
      console.log(`Finished clearing collection: ${collName}`);
    } catch (error) {
      console.error(`Error clearing collection ${collName}:`, error.message);
    }
  }

  // Delete cleaner user doc
  try {
    await deleteDoc(doc(db, 'users', email));
    console.log("Cleaned up temporary user document.");
  } catch (e) {
    console.error("Failed to clean up temporary user document:", e.message);
  }

  console.log("Database clear completed!");
  process.exit(0);
}

run();
