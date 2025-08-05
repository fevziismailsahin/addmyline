
import type { User, Novel, Line } from '@/types';
import { app } from './firebase';
import { getFirestore, collection, getDocs, doc, getDoc, setDoc, addDoc, query, where, orderBy, increment } from 'firebase/firestore';

const db = getFirestore(app);

export async function addUser(user: Omit<User, 'likes'>): Promise<void> {
  const userDocRef = doc(db, 'users', user.id);
  // Using setDoc with merge: true will create the doc if it doesn't exist,
  // or update it if it does, without overwriting existing fields like 'likes'.
  await setDoc(userDocRef, {
    name: user.name,
  }, { merge: true });
}

export async function getUsers(): Promise<User[]> {
  const usersCol = collection(db, 'users');
  const userSnapshot = await getDocs(usersCol);
  const users: User[] = [];
  userSnapshot.forEach((doc) => {
    const data = doc.data();
    users.push({
        id: doc.id,
        name: data.name,
    });
  });
  return users;
}

export async function getUserById(id: string): Promise<User | undefined> {
    const userDoc = doc(db, 'users', id);
    const userSnapshot = await getDoc(userDoc);
    if (userSnapshot.exists()) {
        const data = userSnapshot.data();
        return {
            id: userSnapshot.id,
            name: data.name,
        }
    }
    return undefined;
}

export async function getNovel(): Promise<Novel> {
  const linesCol = collection(db, 'lines');
  const q = query(linesCol, orderBy('timestamp', 'asc'));
  const lineSnapshot = await getDocs(q);
  const novel: Novel = [];
  lineSnapshot.forEach((doc) => {
    const data = doc.data();
    novel.push({
        id: doc.id,
        text: data.text,
        userId: data.userId,
        timestamp: data.timestamp
    });
  });
  return novel;
}

export async function addLine(line: Omit<Line, 'id'>, author: User): Promise<Line> {
    // Add or update the user document to ensure it exists
    const userDocRef = doc(db, 'users', author.id);
    const userSnapshot = await getDoc(userDocRef);

    // If the user doesn't exist in the 'users' collection, create them.
    if (!userSnapshot.exists()) {
      await setDoc(userDocRef, { name: author.name }, { merge: true });
    }

    // Add the new line document
    const linesCol = collection(db, 'lines');
    const docRef = await addDoc(linesCol, {
        text: line.text,
        userId: line.userId,
        timestamp: line.timestamp,
    });
    
    return {
        ...line,
        id: docRef.id,
    };
}

export async function getLinesByUserId(userId: string): Promise<Line[]> {
    const linesCol = collection(db, 'lines');
    const q = query(linesCol, where('userId', '==', userId));
    const lineSnapshot = await getDocs(q);
    const lines: Line[] = [];
    lineSnapshot.forEach((doc) => {
        const data = doc.data();
        lines.push({
            id: doc.id,
            text: data.text,
            userId: data.userId,
            timestamp: data.timestamp
        });
    });
    // Sort lines by timestamp descending in the code to avoid a composite index
    return lines.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}
