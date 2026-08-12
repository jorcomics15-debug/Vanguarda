export type UserRole = 'talent' | 'producer';

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  avatar: string | null;
  bio?: string;
  city?: string;
  languages?: string;
  height?: string;
  availability?: string;
  cachet?: string;
  category?: string; // e.g. "Atriz", "Ator", "Apresentadora"
  coverImage?: string | null;
  companyDescription?: string;
  followers?: number;
  following?: number;
  projects?: number;
  rating?: number;
  
  // Custom professional profile fields
  artisticName?: string;
  gender?: string;
  birthDate?: string;
  country?: string;
  nationality?: string;
  contact?: string;
  website?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  facebookUrl?: string;
  profession?: string;
  artisticCategories?: string[];
  experiences?: Experience[];
  education?: Education[];
  skillsList?: SkillItem[];
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  location: string;
  jobType: string; // e.g. "Presencial", "Remoto", "Híbrido"
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  institution: string;
  course: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface SkillItem {
  id: string;
  name: string;
  proficiency: 'iniciante' | 'intermédio' | 'avançado' | 'especialista';
}

export interface PostComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string | null;
  text: string;
  createdAt: string; // ISO string
  parentId?: string | null; // For replies (nested comments)
}

export interface Casting {
  id: string;
  title: string;
  publisherName: string;
  publisherId: string;
  category: string;
  location: string;
  date: string; // e.g., "25 MAI" or "2026-05-25"
  recordingDate: string; // e.g., "01 a 05 de Junho"
  cachet: string;
  vacancies: number;
  isPresencial: boolean;
  isPago: boolean;
  isUrgente: boolean;
  description: string;
  requirements: string[];
}

export interface Application {
  id: string;
  castingId: string;
  talentId: string;
  step: number; // e.g., 2
  status: 'all' | 'preselected' | 'interview' | 'selected' | 'hired' | 'rejected';
  compatibility: number;
  videoUrl: string | null;
  appliedAt: string;
}

export interface PortfolioItem {
  id: string;
  talentId: string;
  title: string;
  category: string; // e.g. "Showreel", "Comerciais", "Filmes", "Novelas", "Fotografias", "Catálogo"
  duration: string; // e.g. "00:45"
  mediaType: 'video' | 'image';
  mediaUrl: string;
}

export interface FeedPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string | null;
  authorCategory: string;
  text: string;
  mediaUrl: string | null;
  mediaType: 'video' | 'image' | null;
  likesCount: number;
  likedByMe: boolean;
  commentsCount: number;
  sharesCount: number;
  savedByMe: boolean;
  createdAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
  isRead: boolean;
  isSent?: boolean;
  isDelivered?: boolean;
  deletedFor?: string[]; // IDs of users who deleted this message for themselves
  deletedForEveryone?: boolean; // Whether deleted for both
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  attachmentType?: 'image' | 'document' | 'other' | null;
}

export interface ContactConnection {
  id: string;
  senderId: string;
  receiverId: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export interface BlockedUser {
  id: string;
  blockerId: string;
  blockedId: string;
  createdAt: string;
}

export interface AbuseReport {
  id: string;
  reporterId: string;
  reportedId: string;
  reason: string;
  details: string;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  userId: string;
  title: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:MM"
  color: 'yellow' | 'blue' | 'green' | 'purple';
}

export interface FollowerRelation {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string; // The user who receives the notification
  senderId: string; // The user who triggered the notification
  senderName: string;
  senderAvatar: string | null;
  type: 'friend_request' | 'friend_accept' | 'friend_reject' | 'message' | 'new_chat' | 'follower' | 'like' | 'apply' | 'comment' | 'other';
  title: string;
  content: string;
  relatedId?: string; // e.g. messageId, connectionId, followerId, postId, etc.
  isRead: boolean;
  createdAt: string; // ISO String
}

