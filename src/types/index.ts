export interface Club {
  id: string;
  name: string;
  city: string;
  address: string;
  description?: string;
  imageUrl?: string;
  tags: string[];
  coordinates: {
    latitude: number;
    longitude: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface MoodReport {
  id: string;
  clubId: string;
  userId: string;
  username: string;
  timestamp: Date;
  queueLevel: 'none' | 'short' | 'medium' | 'long' | 'very-long';
  atmosphere: 'dead' | 'quiet' | 'lively' | 'pumping' | 'insane';
  crowdLevel: 'empty' | 'sparse' | 'moderate' | 'crowded' | 'packed';
  musicQuality: 1 | 2 | 3 | 4 | 5;
  overallRating: 1 | 2 | 3 | 4 | 5;
  note?: string;
}

export interface Comment {
  id: string;
  clubId: string;
  userId: string;
  username: string;
  content: string;
  timestamp: Date;
  likes: number;
  parentId?: string; // For nested comments
}

export interface User {
  id: string;
  username: string;
  avatar?: string;
  joinedAt: Date;
}

export type QueueLevel = MoodReport['queueLevel'];
export type Atmosphere = MoodReport['atmosphere'];
export type CrowdLevel = MoodReport['crowdLevel'];

// Tab Navigator types
export type MainTabParamList = {
  HomeTab: undefined;
  ExploreTab: undefined;
};

// Stack Navigator types  
export type RootStackParamList = {
  MainTabs: undefined;
  ClubDetail: { clubId: string };
  AddMoodReport: { clubId: string };
}; 