export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  phoneNumber?: string;
  bio: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  orientation?: string;
  interestedIn?: 'male' | 'female' | 'everyone';
  lookingFor?: 'friendship' | 'serious' | 'casual' | 'not_sure';
  hasPets?: boolean;
  exercise?: 'often' | 'sometimes' | 'never';
  education?: string;
  hobbies: string[];
  interests: string[];
  location?: {
    lat: number;
    lng: number;
  };
  subscriptionTier: 'free' | 'plus' | 'gold' | 'platinum';
  boostUntil?: string;
  superLikesCount: number;
  blockedContacts?: string[]; // Array of emails to block
  blockedPhoneNumbers?: string[]; // Array of phone numbers to block
  
  // New Features
  intent: 'serious' | 'dating' | 'casual' | 'friendship' | 'today' | 'talk_first';
  responseRate: number; // 0-100
  verificationLevel: {
    selfie: boolean;
    voice: boolean;
    intent: boolean;
  };
  prompts: {
    question: string;
    answer: string;
  }[];
  lifestyle: {
    socialEnergy: 'introvert' | 'ambivert' | 'extrovert';
    communication: 'text' | 'call' | 'in_person';
    pace: 'slow' | 'fast';
    values: string[];
  };
  isAvailableToday: boolean;
  availabilityPlan?: 'coffee' | 'dinner' | 'walk' | 'drinks';
  qualityScore: number;
  ghostingCount: number;
  audioURL?: string;
  isVisible?: boolean;
  isIncognito?: boolean;
  
  createdAt: string;
}

export interface Swipe {
  id?: string;
  fromUid: string;
  toUid: string;
  type: 'like' | 'pass' | 'super';
  isChemistryFirst?: boolean;
  createdAt: string;
}

export interface Match {
  id: string;
  users: string[];
  createdAt: string;
  lastMessage?: string;
  lastMessageAt?: string;
  expiresAt?: string; // 48h limit
  isArchived?: boolean;
}

export interface Message {
  id?: string;
  matchId: string;
  senderId: string;
  text: string;
  createdAt: string;
}
