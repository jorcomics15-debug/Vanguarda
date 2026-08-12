'use client';
/* eslint-disable react-hooks/set-state-in-effect */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, Casting, Application, PortfolioItem, FeedPost, Message, CalendarEvent,
  ContactConnection, BlockedUser, AbuseReport, FollowerRelation, Notification, PostComment
} from './types';

// Pure-compliant helper functions declared outside the AppProvider to follow React render-safety rules
const generateId = (prefix: string): string => {
  if (typeof Date !== 'undefined') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }
  return `${prefix}_${Math.random().toString(36).substring(2, 15)}`;
};

const getFormattedTime = (): string => {
  return new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
};

const getFormattedDateString = (): string => {
  return new Date().toISOString().split('T')[0];
};

const getLocaleDateString = (): string => {
  return new Date().toLocaleDateString('pt-PT');
};

interface AppContextType {
  activeUser: User | null;
  users: User[];
  castings: Casting[];
  applications: Application[];
  portfolioItems: PortfolioItem[];
  posts: FeedPost[];
  messages: Message[];
  events: CalendarEvent[];
  activeView: string;
  selectedCastingId: string | null;
  selectedChatUserId: string | null;

  // New States
  connections: ContactConnection[];
  blockedUsers: BlockedUser[];
  abuseReports: AbuseReport[];
  typingUsers: string[];
  onlineUsers: string[];
  followers: FollowerRelation[];
  notifications: Notification[];
  comments: PostComment[];
  
  // Actions
  login: (emailOrUsername: string, passwordOrRoleSimulated: string) => boolean;
  signup: (userData: Omit<User, 'id' | 'followers' | 'following' | 'projects' | 'rating'>) => boolean;
  logout: () => void;
  setView: (view: string) => void;
  setSelectedCastingId: (id: string | null) => void;
  setSelectedChatUserId: (id: string | null) => void;
  
  // Mutators
  publishCasting: (casting: Omit<Casting, 'id' | 'publisherId' | 'publisherName'>) => void;
  applyToCasting: (castingId: string, videoUrl: string | null) => void;
  updateApplicationStatus: (applicationId: string, status: Application['status']) => void;
  addPortfolioItem: (item: Omit<PortfolioItem, 'id' | 'talentId'>) => void;
  addFeedPost: (text: string, mediaUrl: string | null, mediaType: 'video' | 'image' | null) => void;
  editFeedPost: (postId: string, text: string) => void;
  deleteFeedPost: (postId: string) => void;
  likePost: (postId: string) => void;
  savePost: (postId: string) => void;
  addPostComment: (postId: string, text: string, parentId?: string | null) => void;
  editPostComment: (commentId: string, text: string) => void;
  deletePostComment: (commentId: string) => void;
  updateUserProfile: (profileData: Partial<User>) => void;
  sendMessage: (receiverId: string, text: string) => void;
  sendMessageWithAttachment: (
    receiverId: string, 
    text: string, 
    attachmentUrl?: string | null, 
    attachmentName?: string | null, 
    attachmentType?: 'image' | 'document' | 'other' | null
  ) => void;
  deleteMessage: (messageId: string, forEveryone: boolean) => void;
  addCalendarEvent: (event: Omit<CalendarEvent, 'id' | 'userId'>) => void;

  // Connection & Moderation Actions
  sendConnectionRequest: (receiverId: string) => void;
  acceptConnectionRequest: (requestId: string) => void;
  rejectConnectionRequest: (requestId: string) => void;
  removeConnection: (partnerId: string) => void;
  blockUser: (blockedId: string) => void;
  unblockUser: (blockedId: string) => void;
  reportAbuse: (reportedId: string, reason: string, details: string) => void;
  setTypingState: (receiverId: string, isTyping: boolean) => void;
  toggleOnlineStatus: (userId: string) => void;

  // Follower and Notification Actions
  followUser: (followingId: string) => void;
  unfollowUser: (followingId: string) => void;
  markNotificationAsRead: (notificationId: string) => void;
  markAllNotificationsAsRead: () => void;
  deleteNotification: (notificationId: string) => void;
  clearAllNotifications: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const saveToLocalStorage = (key: string, data: any) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
  }
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activeUser, setActiveUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [castings, setCastings] = useState<Casting[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  // New state hooks
  const [connections, setConnections] = useState<ContactConnection[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [abuseReports, setAbuseReports] = useState<AbuseReport[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [followers, setFollowers] = useState<FollowerRelation[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [comments, setComments] = useState<PostComment[]>([]);
  
  const [activeView, setActiveView] = useState<string>('login');
  const [selectedCastingId, setSelectedCastingId2] = useState<string | null>(null);
  const [selectedChatUserId, setSelectedChatUserId2] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Cross-tab real-time sync with BroadcastChannel
  useEffect(() => {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      const channel = new BroadcastChannel('vanguarda_chat_channel');
      channel.onmessage = (event) => {
        const { type, payload } = event.data;
        if (type === 'SYNC_STATE') {
          const storedUsers = localStorage.getItem('vanguarda_users');
          const storedCastings = localStorage.getItem('vanguarda_castings');
          const storedApps = localStorage.getItem('vanguarda_applications');
          const storedPortfolio = localStorage.getItem('vanguarda_portfolio');
          const storedPosts = localStorage.getItem('vanguarda_posts');
          const storedMessages = localStorage.getItem('vanguarda_messages');
          const storedEvents = localStorage.getItem('vanguarda_events');
          const storedConnections = localStorage.getItem('vanguarda_connections');
          const storedBlocked = localStorage.getItem('vanguarda_blocked_users');
          const storedReports = localStorage.getItem('vanguarda_abuse_reports');
          const storedOnline = localStorage.getItem('vanguarda_online_users');
          const storedFollowers = localStorage.getItem('vanguarda_followers');
          const storedNotifications = localStorage.getItem('vanguarda_notifications');
          const storedComments = localStorage.getItem('vanguarda_comments');

          if (storedUsers) setUsers(JSON.parse(storedUsers));
          if (storedCastings) setCastings(JSON.parse(storedCastings));
          if (storedApps) setApplications(JSON.parse(storedApps));
          if (storedPortfolio) setPortfolioItems(JSON.parse(storedPortfolio));
          if (storedPosts) setPosts(JSON.parse(storedPosts));
          if (storedMessages) setMessages(JSON.parse(storedMessages));
          if (storedEvents) setEvents(JSON.parse(storedEvents));
          if (storedConnections) setConnections(JSON.parse(storedConnections));
          if (storedBlocked) setBlockedUsers(JSON.parse(storedBlocked));
          if (storedReports) setAbuseReports(JSON.parse(storedReports));
          if (storedOnline) setOnlineUsers(JSON.parse(storedOnline));
          if (storedFollowers) setFollowers(JSON.parse(storedFollowers));
          if (storedNotifications) setNotifications(JSON.parse(storedNotifications));
          if (storedComments) setComments(JSON.parse(storedComments));
        } else if (type === 'TYPING_INDICATOR') {
          const { senderId, isTyping } = payload;
          setTypingUsers(prev => {
            if (isTyping) {
              if (!prev.includes(senderId)) return [...prev, senderId];
            } else {
              return prev.filter(id => id !== senderId);
            }
            return prev;
          });
        }
      };
      return () => {
        channel.close();
      };
    }
  }, []);

  const broadcastSync = () => {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      const channel = new BroadcastChannel('vanguarda_chat_channel');
      channel.postMessage({ type: 'SYNC_STATE' });
      channel.close();
    }
  };

  const updateLocalStates = (serverState: any) => {
    if (serverState.users) {
      setUsers(serverState.users);
      saveToLocalStorage('vanguarda_users', serverState.users);
    }
    if (serverState.castings) {
      setCastings(serverState.castings);
      saveToLocalStorage('vanguarda_castings', serverState.castings);
    }
    if (serverState.applications) {
      setApplications(serverState.applications);
      saveToLocalStorage('vanguarda_applications', serverState.applications);
    }
    if (serverState.portfolioItems) {
      setPortfolioItems(serverState.portfolioItems);
      saveToLocalStorage('vanguarda_portfolio', serverState.portfolioItems);
    }
    if (serverState.posts) {
      setPosts(serverState.posts);
      saveToLocalStorage('vanguarda_posts', serverState.posts);
    }
    if (serverState.messages) {
      setMessages(serverState.messages);
      saveToLocalStorage('vanguarda_messages', serverState.messages);
    }
    if (serverState.events) {
      setEvents(serverState.events);
      saveToLocalStorage('vanguarda_events', serverState.events);
    }
    if (serverState.connections) {
      setConnections(serverState.connections);
      saveToLocalStorage('vanguarda_connections', serverState.connections);
    }
    if (serverState.blockedUsers) {
      setBlockedUsers(serverState.blockedUsers);
      saveToLocalStorage('vanguarda_blocked_users', serverState.blockedUsers);
    }
    if (serverState.abuseReports) {
      setAbuseReports(serverState.abuseReports);
      saveToLocalStorage('vanguarda_abuse_reports', serverState.abuseReports);
    }
    if (serverState.onlineUsers) {
      setOnlineUsers(serverState.onlineUsers);
      saveToLocalStorage('vanguarda_online_users', serverState.onlineUsers);
    }
    if (serverState.followers) {
      setFollowers(serverState.followers);
      saveToLocalStorage('vanguarda_followers', serverState.followers);
    }
    if (serverState.notifications) {
      setNotifications(serverState.notifications);
      saveToLocalStorage('vanguarda_notifications', serverState.notifications);
    }
    if (serverState.comments) {
      setComments(serverState.comments);
      saveToLocalStorage('vanguarda_comments', serverState.comments);
    }
    if (serverState.typingUsers) {
      const activeTyping = serverState.typingUsers
        .filter((t: any) => t.receiverId === activeUser?.id)
        .map((t: any) => t.senderId);
      setTypingUsers(activeTyping);
    }
  };

  const runAction = async (type: string, payload: any) => {
    try {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: { type, payload } })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.state) {
          updateLocalStates(data.state);
          broadcastSync();
        }
      }
    } catch (err) {
      console.error('Error running sync action:', err);
    }
  };

  // Background polling for multi-device real-time sync
  useEffect(() => {
    if (!isInitialized) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/sync');
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.state) {
            updateLocalStates(data.state);
          }
        }
      } catch (err) {
        // quiet fail on background polling
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isInitialized, activeUser]);

  // Load from localStorage on mount & seed/synchronize default database
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUsers = localStorage.getItem('vanguarda_users');
      const storedSession = localStorage.getItem('vanguarda_session');
      const storedCastings = localStorage.getItem('vanguarda_castings');
      const storedApps = localStorage.getItem('vanguarda_applications');
      const storedPortfolio = localStorage.getItem('vanguarda_portfolio');
      const storedPosts = localStorage.getItem('vanguarda_posts');
      const storedMessages = localStorage.getItem('vanguarda_messages');
      const storedEvents = localStorage.getItem('vanguarda_events');
      const storedConnections = localStorage.getItem('vanguarda_connections');
      const storedBlocked = localStorage.getItem('vanguarda_blocked_users');
      const storedReports = localStorage.getItem('vanguarda_abuse_reports');
      const storedOnline = localStorage.getItem('vanguarda_online_users');
      const storedComments = localStorage.getItem('vanguarda_comments');

      // Sync with server state
      fetch('/api/sync')
        .then(res => res.json())
        .then(data => {
          if (data.success && data.state) {
            // Check if server state has data or is seed-only. If we have more local data, upgrade server
            const localHasData = storedUsers && JSON.parse(storedUsers).length > 5;
            if (localHasData && data.state.users.length <= 5) {
              fetch('/api/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  action: {
                    type: 'CLIENT_STATE_UPGRADE',
                    payload: {
                      clientsData: {
                        users: storedUsers ? JSON.parse(storedUsers) : undefined,
                        connections: storedConnections ? JSON.parse(storedConnections) : undefined,
                        messages: storedMessages ? JSON.parse(storedMessages) : undefined,
                        castings: storedCastings ? JSON.parse(storedCastings) : undefined,
                        applications: storedApps ? JSON.parse(storedApps) : undefined,
                        portfolioItems: storedPortfolio ? JSON.parse(storedPortfolio) : undefined,
                        posts: storedPosts ? JSON.parse(storedPosts) : undefined,
                        events: storedEvents ? JSON.parse(storedEvents) : undefined,
                        blockedUsers: storedBlocked ? JSON.parse(storedBlocked) : undefined,
                        abuseReports: storedReports ? JSON.parse(storedReports) : undefined,
                        followers: localStorage.getItem('vanguarda_followers') ? JSON.parse(localStorage.getItem('vanguarda_followers')!) : undefined,
                        notifications: localStorage.getItem('vanguarda_notifications') ? JSON.parse(localStorage.getItem('vanguarda_notifications')!) : undefined,
                        comments: storedComments ? JSON.parse(storedComments) : undefined,
                      }
                    }
                  }
                })
              })
              .then(res2 => res2.json())
              .then(data2 => {
                if (data2.success && data2.state) {
                  updateLocalStates(data2.state);
                }
              });
            } else {
              updateLocalStates(data.state);
            }
          }
        })
        .catch(() => {
          // Fallback to local storage if server is unreachable
          if (storedUsers) setUsers(JSON.parse(storedUsers));
          if (storedCastings) setCastings(JSON.parse(storedCastings));
          if (storedApps) setApplications(JSON.parse(storedApps));
          if (storedPortfolio) setPortfolioItems(JSON.parse(storedPortfolio));
          if (storedPosts) setPosts(JSON.parse(storedPosts));
          if (storedMessages) setMessages(JSON.parse(storedMessages));
          if (storedEvents) setEvents(JSON.parse(storedEvents));
          if (storedConnections) setConnections(JSON.parse(storedConnections));
          if (storedBlocked) setBlockedUsers(JSON.parse(storedBlocked));
          if (storedReports) setAbuseReports(JSON.parse(storedReports));
          if (storedOnline) setOnlineUsers(JSON.parse(storedOnline));
          const storedFollowers = localStorage.getItem('vanguarda_followers');
          const storedNotifications = localStorage.getItem('vanguarda_notifications');
          if (storedFollowers) setFollowers(JSON.parse(storedFollowers));
          if (storedNotifications) setNotifications(JSON.parse(storedNotifications));
          if (storedComments) setComments(JSON.parse(storedComments));
        })
        .finally(() => {
          // Apply active session
          if (storedSession) {
            const u = JSON.parse(storedSession);
            setActiveUser(u);
            setActiveView('dashboard');
            // Notify server that active user is online
            fetch('/api/sync', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                action: {
                  type: 'USER_LOGIN_UPDATE',
                  payload: { userId: u.id, isOnline: true }
                }
              })
            }).catch(() => {});
          }
          setIsInitialized(true);
        });
    }
  }, []);

  // Auth
  const login = (emailOrUsername: string, _: string): boolean => {
    const user = users.find(
      u => u.email.toLowerCase() === emailOrUsername.toLowerCase() || 
           u.username.toLowerCase() === emailOrUsername.toLowerCase()
    );
    if (user) {
      setActiveUser(user);
      saveToLocalStorage('vanguarda_session', user);
      setActiveView('dashboard');
      // Set online
      setOnlineUsers(prev => {
        const next = prev.includes(user.id) ? prev : [...prev, user.id];
        saveToLocalStorage('vanguarda_online_users', next);
        return next;
      });
      runAction('USER_LOGIN_UPDATE', { userId: user.id, isOnline: true });
      return true;
    }
    return false;
  };

  const signup = (userData: Omit<User, 'id' | 'followers' | 'following' | 'projects' | 'rating'>): boolean => {
    const exists = users.some(u => u.email.toLowerCase() === userData.email.toLowerCase() || u.username.toLowerCase() === userData.username.toLowerCase());
    if (exists) return false;

    const newUser: User = {
      ...userData,
      id: generateId('u'),
      followers: userData.role === 'talent' ? 0 : undefined,
      following: userData.role === 'talent' ? 0 : undefined,
      projects: userData.role === 'talent' ? 0 : undefined,
      rating: userData.role === 'talent' ? 0.0 : undefined,
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    saveToLocalStorage('vanguarda_users', updatedUsers);
    
    // Auto login
    setActiveUser(newUser);
    saveToLocalStorage('vanguarda_session', newUser);
    setActiveView('dashboard');
    
    setOnlineUsers(prev => {
      const next = prev.includes(newUser.id) ? prev : [...prev, newUser.id];
      saveToLocalStorage('vanguarda_online_users', next);
      return next;
    });

    runAction('USER_SIGNUP', { userData: newUser });
    runAction('USER_LOGIN_UPDATE', { userId: newUser.id, isOnline: true });
    return true;
  };

  const logout = () => {
    if (activeUser && typeof window !== 'undefined') {
      runAction('USER_LOGIN_UPDATE', { userId: activeUser.id, isOnline: false });
      // Remove online
      const nextOnline = onlineUsers.filter(id => id !== activeUser.id);
      localStorage.setItem('vanguarda_online_users', JSON.stringify(nextOnline));
      setOnlineUsers(nextOnline);
      localStorage.removeItem('vanguarda_session');
    }
    setActiveUser(null);
    setActiveView('login');
    setSelectedCastingId2(null);
    setSelectedChatUserId2(null);
    broadcastSync();
  };

  const setView = (view: string) => {
    setActiveView(view);
  };

  const setSelectedCastingId = (id: string | null) => {
    setSelectedCastingId2(id);
  };

  const setSelectedChatUserId = (id: string | null) => {
    setSelectedChatUserId2(id);
  };

  // Castings & Applications
  const publishCasting = (castingData: Omit<Casting, 'id' | 'publisherId' | 'publisherName'>) => {
    if (!activeUser) return;
    const newCasting: Casting = {
      ...castingData,
      id: generateId('c'),
      publisherId: activeUser.id,
      publisherName: activeUser.name,
    };
    const updatedCastings = [newCasting, ...castings];
    setCastings(updatedCastings);
    saveToLocalStorage('vanguarda_castings', updatedCastings);
    runAction('PUBLISH_CASTING', { casting: newCasting });
  };

  const applyToCasting = (castingId: string, videoUrl: string | null) => {
    if (!activeUser || activeUser.role !== 'talent') return;
    
    const alreadyApplied = applications.some(app => app.castingId === castingId && app.talentId === activeUser.id);
    if (alreadyApplied) return;

    const newApp: Application = {
      id: generateId('app'),
      castingId,
      talentId: activeUser.id,
      step: 2,
      status: 'all',
      compatibility: Math.floor(Math.random() * 30) + 70,
      videoUrl,
      appliedAt: getLocaleDateString(),
    };

    const updatedApps = [...applications, newApp];
    setApplications(updatedApps);
    saveToLocalStorage('vanguarda_applications', updatedApps);
    runAction('APPLY_TO_CASTING', { application: newApp });
  };

  const updateApplicationStatus = (applicationId: string, status: Application['status']) => {
    const updatedApps = applications.map(app => {
      if (app.id === applicationId) {
        return { ...app, status };
      }
      return app;
    });
    setApplications(updatedApps);
    saveToLocalStorage('vanguarda_applications', updatedApps);
    runAction('UPDATE_APPLICATION_STATUS', { applicationId, status });
  };

  const addPortfolioItem = (itemData: Omit<PortfolioItem, 'id' | 'talentId'>) => {
    if (!activeUser || activeUser.role !== 'talent') return;
    const newItem: PortfolioItem = {
      ...itemData,
      id: generateId('p'),
      talentId: activeUser.id,
    };
    const updatedPortfolio = [newItem, ...portfolioItems];
    setPortfolioItems(updatedPortfolio);
    saveToLocalStorage('vanguarda_portfolio', updatedPortfolio);
    runAction('ADD_PORTFOLIO_ITEM', { item: newItem });
  };

  const addFeedPost = (text: string, mediaUrl: string | null, mediaType: 'video' | 'image' | null) => {
    if (!activeUser) return;
    const newPost: FeedPost = {
      id: generateId('post'),
      authorId: activeUser.id,
      authorName: activeUser.name,
      authorAvatar: activeUser.avatar,
      authorCategory: activeUser.role === 'talent' ? (activeUser.category || 'Talento') : 'Produtora',
      text,
      mediaUrl,
      mediaType,
      likesCount: 0,
      likedByMe: false,
      commentsCount: 0,
      sharesCount: 0,
      savedByMe: false,
      createdAt: 'Agora mesmo',
    };
    const updatedPosts = [newPost, ...posts];
    setPosts(updatedPosts);
    saveToLocalStorage('vanguarda_posts', updatedPosts);
    runAction('ADD_FEED_POST', { post: newPost });
  };

  const editFeedPost = (postId: string, text: string) => {
    const updated = posts.map(post => post.id === postId ? { ...post, text } : post);
    setPosts(updated);
    saveToLocalStorage('vanguarda_posts', updated);
    runAction('EDIT_FEED_POST', { postId, text });
  };

  const deleteFeedPost = (postId: string) => {
    const postToDelete = posts.find(post => post.id === postId);
    if (postToDelete && postToDelete.mediaUrl) {
      fetch('/api/delete-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: postToDelete.mediaUrl }),
      }).catch(err => console.error('Error physically deleting post file:', err));
    }

    const updated = posts.filter(post => post.id !== postId);
    setPosts(updated);
    saveToLocalStorage('vanguarda_posts', updated);
    
    const updatedComments = comments.filter(c => c.postId !== postId);
    setComments(updatedComments);
    saveToLocalStorage('vanguarda_comments', updatedComments);

    runAction('DELETE_FEED_POST', { postId });
  };

  const addPostComment = (postId: string, text: string, parentId?: string | null) => {
    if (!activeUser) return;
    const newComment: PostComment = {
      id: generateId('comm'),
      postId,
      authorId: activeUser.id,
      authorName: activeUser.name,
      authorAvatar: activeUser.avatar,
      text,
      createdAt: new Date().toISOString(),
      parentId: parentId || null
    };

    const updatedComments = [...comments, newComment];
    setComments(updatedComments);
    saveToLocalStorage('vanguarda_comments', updatedComments);

    const updatedPosts = posts.map(p => p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p);
    setPosts(updatedPosts);
    saveToLocalStorage('vanguarda_posts', updatedPosts);

    runAction('ADD_POST_COMMENT', { comment: newComment });
  };

  const editPostComment = (commentId: string, text: string) => {
    const updated = comments.map(c => c.id === commentId ? { ...c, text } : c);
    setComments(updated);
    saveToLocalStorage('vanguarda_comments', updated);
    runAction('EDIT_POST_COMMENT', { commentId, text });
  };

  const deletePostComment = (commentId: string) => {
    const comment = comments.find(c => c.id === commentId);
    if (!comment) return;

    const idsToDelete = [commentId, ...comments.filter(c => c.parentId === commentId).map(c => c.id)];
    const updatedComments = comments.filter(c => !idsToDelete.includes(c.id));
    setComments(updatedComments);
    saveToLocalStorage('vanguarda_comments', updatedComments);

    const updatedPosts = posts.map(p => p.id === comment.postId ? { ...p, commentsCount: Math.max(0, p.commentsCount - idsToDelete.length) } : p);
    setPosts(updatedPosts);
    saveToLocalStorage('vanguarda_posts', updatedPosts);

    runAction('DELETE_POST_COMMENT', { commentId });
  };

  const updateUserProfile = (profileData: Partial<User>) => {
    if (!activeUser) return;
    const updatedUser = {
      ...activeUser,
      ...profileData
    };
    setActiveUser(updatedUser);
    saveToLocalStorage('vanguarda_session', updatedUser);

    const updatedUsers = users.map(u => u.id === activeUser.id ? updatedUser : u);
    setUsers(updatedUsers);
    saveToLocalStorage('vanguarda_users', updatedUsers);

    runAction('UPDATE_USER_PROFILE', { userId: activeUser.id, profileData });
  };

  const likePost = (postId: string) => {
    const updatedPosts = posts.map(post => {
      if (post.id === postId) {
        const likedByMe = !post.likedByMe;
        return {
          ...post,
          likedByMe,
          likesCount: likedByMe ? post.likesCount + 1 : post.likesCount - 1,
        };
      }
      return post;
    });
    setPosts(updatedPosts);
    saveToLocalStorage('vanguarda_posts', updatedPosts);
    runAction('LIKE_POST', { postId, userId: activeUser?.id });
  };

  const savePost = (postId: string) => {
    const updatedPosts = posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          savedByMe: !post.savedByMe,
        };
      }
      return post;
    });
    setPosts(updatedPosts);
    saveToLocalStorage('vanguarda_posts', updatedPosts);
    runAction('SAVE_POST', { postId });
  };

  // Contacts / Connections Actions
  const sendConnectionRequest = (receiverId: string) => {
    if (!activeUser) return;
    const exists = connections.some(c => 
      (c.senderId === activeUser.id && c.receiverId === receiverId) ||
      (c.senderId === receiverId && c.receiverId === activeUser.id)
    );
    if (exists) return;

    const newConn: ContactConnection = {
      id: generateId('conn'),
      senderId: activeUser.id,
      receiverId,
      status: 'pending',
      createdAt: getFormattedDateString()
    };
    const updated = [...connections, newConn];
    setConnections(updated);
    saveToLocalStorage('vanguarda_connections', updated);
    runAction('SEND_CONNECTION_REQUEST', { senderId: activeUser.id, receiverId });
  };

  const acceptConnectionRequest = (requestId: string) => {
    const updated = connections.map(c => c.id === requestId ? { ...c, status: 'accepted' as const } : c);
    setConnections(updated);
    saveToLocalStorage('vanguarda_connections', updated);
    runAction('ACCEPT_CONNECTION_REQUEST', { requestId });
  };

  const rejectConnectionRequest = (requestId: string) => {
    const updated = connections.map(c => c.id === requestId ? { ...c, status: 'rejected' as const } : c);
    setConnections(updated);
    saveToLocalStorage('vanguarda_connections', updated);
    runAction('REJECT_CONNECTION_REQUEST', { requestId });
  };

  const removeConnection = (partnerId: string) => {
    if (!activeUser) return;
    const updated = connections.filter(c => 
      !((c.senderId === activeUser.id && c.receiverId === partnerId) || 
        (c.senderId === partnerId && c.receiverId === activeUser.id))
    );
    setConnections(updated);
    saveToLocalStorage('vanguarda_connections', updated);
    runAction('REMOVE_CONNECTION', { userId: activeUser.id, partnerId });
  };

  const blockUser = (blockedId: string) => {
    if (!activeUser) return;
    const exists = blockedUsers.some(b => b.blockerId === activeUser.id && b.blockedId === blockedId);
    if (exists) return;

    const newBlock: BlockedUser = {
      id: generateId('block'),
      blockerId: activeUser.id,
      blockedId,
      createdAt: getFormattedDateString()
    };
    const updated = [...blockedUsers, newBlock];
    setBlockedUsers(updated);
    saveToLocalStorage('vanguarda_blocked_users', updated);
    
    // Automatically sever connection if blocked
    const updatedConns = connections.filter(c => 
      !((c.senderId === activeUser.id && c.receiverId === blockedId) || 
        (c.senderId === blockedId && c.receiverId === activeUser.id))
    );
    setConnections(updatedConns);
    saveToLocalStorage('vanguarda_connections', updatedConns);

    runAction('BLOCK_USER', { blockerId: activeUser.id, blockedId });
  };

  const unblockUser = (blockedId: string) => {
    if (!activeUser) return;
    const updated = blockedUsers.filter(b => !(b.blockerId === activeUser.id && b.blockedId === blockedId));
    setBlockedUsers(updated);
    saveToLocalStorage('vanguarda_blocked_users', updated);
    runAction('UNBLOCK_USER', { blockerId: activeUser.id, blockedId });
  };

  const reportAbuse = (reportedId: string, reason: string, details: string) => {
    if (!activeUser) return;
    const newReport: AbuseReport = {
      id: generateId('rep'),
      reporterId: activeUser.id,
      reportedId,
      reason,
      details,
      createdAt: getFormattedDateString()
    };
    const updated = [...abuseReports, newReport];
    setAbuseReports(updated);
    saveToLocalStorage('vanguarda_abuse_reports', updated);
    runAction('REPORT_ABUSE', { reporterId: activeUser.id, reportedId, reason, details });
  };

  // Messaging actions
  const sendMessageWithAttachment = (
    receiverId: string, 
    text: string, 
    attachmentUrl?: string | null, 
    attachmentName?: string | null, 
    attachmentType?: 'image' | 'document' | 'other' | null
  ) => {
    if (!activeUser) return;
    
    // Check if blocked
    const isBlocked = blockedUsers.some(b => 
      (b.blockerId === activeUser.id && b.blockedId === receiverId) ||
      (b.blockerId === receiverId && b.blockedId === activeUser.id)
    );
    if (isBlocked) return;

    const newMsg: Message = {
      id: generateId('msg'),
      senderId: activeUser.id,
      receiverId,
      text,
      timestamp: getFormattedTime(),
      isRead: false,
      isSent: true,
      isDelivered: false,
      attachmentUrl: attachmentUrl || null,
      attachmentName: attachmentName || null,
      attachmentType: attachmentType || null,
      deletedFor: [],
      deletedForEveryone: false
    };

    const updatedMessages = [...messages, newMsg];
    setMessages(updatedMessages);
    saveToLocalStorage('vanguarda_messages', updatedMessages);
    runAction('SEND_MESSAGE', { message: newMsg });
  };

  const sendMessage = (receiverId: string, text: string) => {
    sendMessageWithAttachment(receiverId, text, null, null, null);
  };

  const deleteMessage = (messageId: string, forEveryone: boolean) => {
    if (!activeUser) return;
    const updated = messages.map(msg => {
      if (msg.id === messageId) {
        if (forEveryone) {
          return { ...msg, deletedForEveryone: true };
        } else {
          const currentDeletedFor = msg.deletedFor || [];
          if (!currentDeletedFor.includes(activeUser.id)) {
            return { ...msg, deletedFor: [...currentDeletedFor, activeUser.id] };
          }
        }
      }
      return msg;
    });
    setMessages(updated);
    saveToLocalStorage('vanguarda_messages', updated);
    runAction('DELETE_MESSAGE', { messageId, userId: activeUser.id, forEveryone });
  };

  const setTypingState = (receiverId: string, isTyping: boolean) => {
    if (!activeUser) return;
    
    // Fire-and-forget server sync of typing state
    fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: {
          type: 'SET_TYPING_STATE',
          payload: { senderId: activeUser.id, receiverId, isTyping }
        }
      })
    }).catch(() => {});

    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      const channel = new BroadcastChannel('vanguarda_chat_channel');
      channel.postMessage({ 
        type: 'TYPING_INDICATOR', 
        payload: { senderId: activeUser.id, isTyping } 
      });
      channel.close();
    }
  };

  const toggleOnlineStatus = (userId: string) => {
    setOnlineUsers(prev => {
      const next = prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId];
      saveToLocalStorage('vanguarda_online_users', next);
      return next;
    });
    broadcastSync();
  };

  const simulateCompanionResponse = (sentMsg: Message) => {
    const isSeed = sentMsg.receiverId.startsWith('u_seed_');
    if (!isSeed) return;

    // Phase 1: Sent status updates to delivered status
    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === sentMsg.id ? { ...m, isDelivered: true } : m));
      broadcastSync();
    }, 600);

    // Phase 2: Read status update
    setTimeout(() => {
      setMessages(prev => prev.map(m => m.id === sentMsg.id ? { ...m, isRead: true } : m));
      broadcastSync();
    }, 1800);

    // Phase 3: Simulated "Typing" indicator and automated response
    setTimeout(() => {
      setTypingUsers(prev => prev.includes(sentMsg.receiverId) ? prev : [...prev, sentMsg.receiverId]);
      
      setTimeout(() => {
        // Clear typing indicator
        setTypingUsers(prev => prev.filter(id => id !== sentMsg.receiverId));
        
        let replyText = `Olá! Recebi a sua mensagem. Estou em gravações neste momento, mas logo que possível entro em contacto para falar melhor! Abraço criativo.`;
        
        const lowerText = sentMsg.text.toLowerCase();
        if (lowerText.includes('olá') || lowerText.includes('boas') || lowerText.includes('bom dia')) {
          replyText = `Olá! Tudo bem? É fantástico conectar-me consigo aqui no Vanguarda Cast. Como podemos colaborar no próximo grande projeto?`;
        } else if (lowerText.includes('casting') || lowerText.includes('papel') || lowerText.includes('audição') || lowerText.includes('vaga')) {
          replyText = `Com certeza! Todos os nossos castings abertos e audiências encontram-se publicados de forma transparente na aba de "Castings" da plataforma. Recomendo submeter o seu portfólio lá!`;
        } else if (lowerText.includes('obrigado') || lowerText.includes('obrigada') || lowerText.includes('grato')) {
          replyText = `De nada! O prazer é meu. O Vanguarda está a revolucionar a forma como os criativos e produtores angolanos se conectam. Juntos somos mais fortes!`;
        }

        const replyMsg: Message = {
          id: generateId('msg'),
          senderId: sentMsg.receiverId,
          receiverId: sentMsg.senderId,
          text: replyText,
          timestamp: getFormattedTime(),
          isRead: false,
          isSent: true,
          isDelivered: true,
          deletedFor: [],
          deletedForEveryone: false
        };

        setMessages(prev => {
          const next = [...prev, replyMsg];
          saveToLocalStorage('vanguarda_messages', next);
          return next;
        });
        broadcastSync();
      }, 2000);

    }, 2800);
  };

  const addCalendarEvent = (eventData: Omit<CalendarEvent, 'id' | 'userId'>) => {
    if (!activeUser) return;
    const newEvent: CalendarEvent = {
      ...eventData,
      id: generateId('ev'),
      userId: activeUser.id,
    };
    const updatedEvents = [...events, newEvent];
    setEvents(updatedEvents);
    saveToLocalStorage('vanguarda_events', updatedEvents);
    runAction('ADD_CALENDAR_EVENT', { event: newEvent });
  };

  // Follower actions
  const followUser = (followingId: string) => {
    if (!activeUser) return;
    const exists = followers.some(f => f.followerId === activeUser.id && f.followingId === followingId);
    if (exists) return;

    const newFollow: FollowerRelation = {
      id: generateId('f'),
      followerId: activeUser.id,
      followingId,
      createdAt: new Date().toISOString()
    };
    
    const updatedFollowers = [...followers, newFollow];
    setFollowers(updatedFollowers);
    saveToLocalStorage('vanguarda_followers', updatedFollowers);

    // Optimistically update counts in local users
    const updatedUsers = users.map(u => {
      if (u.id === followingId) {
        return { ...u, followers: (u.followers || 0) + 1 };
      }
      if (u.id === activeUser.id) {
        return { ...u, following: (u.following || 0) + 1 };
      }
      return u;
    });
    setUsers(updatedUsers);
    saveToLocalStorage('vanguarda_users', updatedUsers);

    runAction('FOLLOW_USER', { followerId: activeUser.id, followingId });
  };

  const unfollowUser = (followingId: string) => {
    if (!activeUser) return;
    const exists = followers.some(f => f.followerId === activeUser.id && f.followingId === followingId);
    if (!exists) return;

    const updatedFollowers = followers.filter(f => !(f.followerId === activeUser.id && f.followingId === followingId));
    setFollowers(updatedFollowers);
    saveToLocalStorage('vanguarda_followers', updatedFollowers);

    // Optimistically decrement counts
    const updatedUsers = users.map(u => {
      if (u.id === followingId) {
        return { ...u, followers: Math.max(0, (u.followers || 0) - 1) };
      }
      if (u.id === activeUser.id) {
        return { ...u, following: Math.max(0, (u.following || 0) - 1) };
      }
      return u;
    });
    setUsers(updatedUsers);
    saveToLocalStorage('vanguarda_users', updatedUsers);

    runAction('UNFOLLOW_USER', { followerId: activeUser.id, followingId });
  };

  // Notification actions
  const markNotificationAsRead = (notificationId: string) => {
    const updated = notifications.map(n => 
      n.id === notificationId ? { ...n, isRead: true } : n
    );
    setNotifications(updated);
    saveToLocalStorage('vanguarda_notifications', updated);
    runAction('MARK_NOTIFICATION_READ', { notificationId });
  };

  const markAllNotificationsAsRead = () => {
    if (!activeUser) return;
    const updated = notifications.map(n => 
      n.userId === activeUser.id ? { ...n, isRead: true } : n
    );
    setNotifications(updated);
    saveToLocalStorage('vanguarda_notifications', updated);
    runAction('MARK_ALL_NOTIFICATIONS_READ', { userId: activeUser.id });
  };

  const deleteNotification = (notificationId: string) => {
    const updated = notifications.filter(n => n.id !== notificationId);
    setNotifications(updated);
    saveToLocalStorage('vanguarda_notifications', updated);
    runAction('DELETE_NOTIFICATION', { notificationId });
  };

  const clearAllNotifications = () => {
    if (!activeUser) return;
    const updated = notifications.filter(n => n.userId !== activeUser.id);
    setNotifications(updated);
    saveToLocalStorage('vanguarda_notifications', updated);
    runAction('CLEAR_ALL_NOTIFICATIONS', { userId: activeUser.id });
  };

  return (
    <AppContext.Provider value={{
      activeUser,
      users,
      castings,
      applications,
      portfolioItems,
      posts,
      messages,
      events,
      activeView,
      selectedCastingId,
      selectedChatUserId,
      connections,
      blockedUsers,
      abuseReports,
      typingUsers,
      onlineUsers,
      followers,
      notifications,
      comments,
      login,
      signup,
      logout,
      setView,
      setSelectedCastingId,
      setSelectedChatUserId,
      publishCasting,
      applyToCasting,
      updateApplicationStatus,
      addPortfolioItem,
      addFeedPost,
      editFeedPost,
      deleteFeedPost,
      likePost,
      savePost,
      addPostComment,
      editPostComment,
      deletePostComment,
      updateUserProfile,
      sendMessage,
      sendMessageWithAttachment,
      deleteMessage,
      addCalendarEvent,
      sendConnectionRequest,
      acceptConnectionRequest,
      rejectConnectionRequest,
      removeConnection,
      blockUser,
      unblockUser,
      reportAbuse,
      setTypingState,
      toggleOnlineStatus,
      followUser,
      unfollowUser,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      deleteNotification,
      clearAllNotifications
    }}>
      {isInitialized ? children : (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white font-sans text-sm tracking-widest gap-4">
          <div className="w-12 h-12 border-2 border-t-blue-500 border-slate-800 rounded-full animate-spin" />
          <span className="font-black uppercase tracking-[0.2em] text-slate-400">A CARREGAR VANGUARDA...</span>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppStore must be used within an AppProvider');
  }
  return context;
}
