import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, getDocs, doc, setDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db, auth } from './firebase';
import { UserProfile, Swipe, Match, Message } from './types';
import { handleFirestoreError, OperationType } from './lib/errorHandlers';

export function useDiscovery(currentUserProfile: UserProfile | null, filters: { minAge: number, maxAge: number, maxDistance: number }) {
  const [potentialMatches, setPotentialMatches] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUserProfile) return;

    const fetchPotentialMatches = async () => {
      try {
        setLoading(true);
        // 1. Get UIDs of people already swiped
        const swipesRef = collection(db, 'swipes');
        const swipedQuery = query(swipesRef, where('fromUid', '==', currentUserProfile.uid));
        const swipedSnap = await getDocs(swipedQuery);
        const swipedUids = swipedSnap.docs.map(doc => doc.data().toUid);
        swipedUids.push(currentUserProfile.uid); // Don't show self

        // 2. Get other users
        const usersRef = collection(db, 'users');
        const usersSnap = await getDocs(query(usersRef));
        
        const filtered = usersSnap.docs
          .map(doc => doc.data() as UserProfile)
          .filter(u => {
            // Basic filters
            if (swipedUids.includes(u.uid)) return false;
            
            // Blocked contacts filter (by email)
            if (currentUserProfile.blockedContacts?.includes(u.email || '')) return false;

            // Blocked phone numbers filter
            if (currentUserProfile.blockedPhoneNumbers?.includes(u.phoneNumber || '')) return false;

            // Interested In filter
            if (currentUserProfile.interestedIn !== 'everyone') {
              if (u.gender !== currentUserProfile.interestedIn) return false;
            }

            // Age filter
            if (u.age < filters.minAge || u.age > filters.maxAge) return false;

            // Real Date Mode Filter
            if (currentUserProfile.isAvailableToday && !u.isAvailableToday) return false;
            
            // Distance filter (if both have location)
            if (filters.maxDistance < 500 && currentUserProfile.location && u.location) {
              const dist = calculateDistance(
                currentUserProfile.location.lat,
                currentUserProfile.location.lng,
                u.location.lat,
                u.location.lng
              );
              if (dist > filters.maxDistance) return false;
            }
            
            return true;
          })
          .sort((a, b) => {
            // Sort by Quality Score and Boost
            const scoreA = (a.qualityScore || 0) + (a.boostUntil && new Date(a.boostUntil) > new Date() ? 50 : 0);
            const scoreB = (b.qualityScore || 0) + (b.boostUntil && new Date(b.boostUntil) > new Date() ? 50 : 0);
            return scoreB - scoreA;
          });

        setPotentialMatches(filtered);
        setLoading(false);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'users');
        setLoading(false);
      }
    };

    fetchPotentialMatches();
  }, [currentUserProfile, filters.minAge, filters.maxAge, filters.maxDistance]);

  const swipe = async (targetUid: string, type: 'like' | 'pass' | 'super') => {
    if (!auth.currentUser) return;

    try {
      await addDoc(collection(db, 'swipes'), {
        fromUid: auth.currentUser.uid,
        toUid: targetUid,
        type: type === 'super' ? 'like' : type, // Super like is still a like in the DB for now
        isSuper: type === 'super',
        createdAt: new Date().toISOString()
      });

      if (type === 'like' || type === 'super') {
        const otherSwipeQuery = query(
          collection(db, 'swipes'),
          where('fromUid', '==', targetUid),
          where('toUid', '==', auth.currentUser.uid),
          where('type', '==', 'like')
        );
        const otherSwipeSnap = await getDocs(otherSwipeQuery);

        if (!otherSwipeSnap.empty) {
          const matchId = [auth.currentUser.uid, targetUid].sort().join('_');
          const expiresAt = new Date();
          expiresAt.setHours(expiresAt.getHours() + 48);

          await setDoc(doc(db, 'matches', matchId), {
            users: [auth.currentUser.uid, targetUid],
            createdAt: new Date().toISOString(),
            expiresAt: expiresAt.toISOString(),
            lastMessage: '¡Es un match! Saluda a tu nueva conexión.',
            lastMessageAt: new Date().toISOString()
          });
          return true;
        }
      }
      
      setPotentialMatches(prev => prev.filter(u => u.uid !== targetUid));
      return false;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'swipes');
    }
  };

  return { potentialMatches, loading, swipe };
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function useMatches(userId: string | undefined) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const matchesRef = collection(db, 'matches');
    const q = query(matchesRef, where('users', 'array-contains', userId));

    const unsubscribe = onSnapshot(q, (snap) => {
      const m = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Match));
      setMatches(m.sort((a, b) => (b.lastMessageAt || '').localeCompare(a.lastMessageAt || '')));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'matches');
    });

    return () => unsubscribe();
  }, [userId]);

  return { matches, loading };
}

export function useChat(matchId: string | undefined) {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    if (!matchId) return;

    const messagesRef = collection(db, 'matches', matchId, 'messages');
    const q = query(messagesRef); // In a real app, add orderBy('createdAt')

    const unsubscribe = onSnapshot(q, (snap) => {
      const msgs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
      setMessages(msgs.sort((a, b) => a.createdAt.localeCompare(b.createdAt)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `matches/${matchId}/messages`);
    });

    return () => unsubscribe();
  }, [matchId]);

  const sendMessage = async (text: string) => {
    if (!auth.currentUser || !matchId) return;

    try {
      const messageData = {
        matchId,
        senderId: auth.currentUser.uid,
        text,
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'matches', matchId, 'messages'), messageData);
      
      // Update match preview
      await updateDoc(doc(db, 'matches', matchId), {
        lastMessage: text,
        lastMessageAt: messageData.createdAt
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `matches/${matchId}/messages`);
    }
  };

  return { messages, sendMessage };
}
