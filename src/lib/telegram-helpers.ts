'use client';

import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  limit,
  getDocs,
  Timestamp,
} from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';

const { firestore } = initializeFirebase();

/**
 * Creates or retrieves a user from Firestore based on their Telegram info.
 * @param from - The 'from' object from the Telegram message.
 * @returns The user's document data.
 */
export async function getOrCreateUser(from: any) {
  const userRef = doc(firestore, 'telegram_users', String(from.id));
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    const newUser = {
      id: String(from.id),
      telegramId: String(from.id),
      username: from.username || '',
      firstName: from.first_name,
      lastName: from.last_name || '',
      registrationDate: new Date().toISOString(),
    };
    await setDoc(userRef, newUser);
    return newUser;
  }
  return userSnap.data();
}

/**
 * Saves a message to the user's conversation history in Firestore.
 * @param telegramUserId - The user's Telegram ID.
 * @param message - The text of the message.
 * @param isUserMessage - True if the message is from the user, false if from the bot.
 */
export async function saveMessageToHistory(telegramUserId: string, message: string, isUserMessage: boolean) {
    const historyRef = collection(firestore, `telegram_users/${telegramUserId}/conversation_history`);
    await addDoc(historyRef, {
        telegramUserId,
        message,
        timestamp: new Date().toISOString(),
        isUserMessage,
    });
}


/**
 * Retrieves the recent conversation history for a user from Firestore.
 * @param telegramUserId - The user's Telegram ID.
 * @returns A formatted string of the last 10 messages.
 */
export async function getHistoryFromFirestore(telegramUserId: string): Promise<string> {
    const historyRef = collection(firestore, `telegram_users/${telegramUserId}/conversation_history`);
    const q = query(historyRef, orderBy('timestamp', 'desc'), limit(10));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        return '';
    }
    
    const history: string[] = [];
    querySnapshot.docs.reverse().forEach(doc => {
        const data = doc.data();
        const prefix = data.isUserMessage ? 'User:' : 'Bot:';
        history.push(`${prefix} ${data.message}`);
    });
    
    return history.join('\n');
}
