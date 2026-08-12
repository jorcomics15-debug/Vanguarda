// Server-side in-memory shared state for real-time synchronization across devices and clients
import { 
  User, Casting, Application, PortfolioItem, FeedPost, Message, CalendarEvent,
  ContactConnection, BlockedUser, AbuseReport, FollowerRelation, Notification, PostComment
} from './types';

// Global variables in Node.js are preserved for the lifetime of the process
interface ServerState {
  users: User[];
  castings: Casting[];
  applications: Application[];
  portfolioItems: PortfolioItem[];
  posts: FeedPost[];
  messages: Message[];
  events: CalendarEvent[];
  connections: ContactConnection[];
  blockedUsers: BlockedUser[];
  abuseReports: AbuseReport[];
  onlineUsers: string[];
  typingUsers: { [senderId: string]: { receiverId: string; timestamp: number } };
  followers: FollowerRelation[];
  notifications: Notification[];
  comments: PostComment[];
}

declare global {
  var __vanguarda_server_state: ServerState | undefined;
}

// Initial seeding helper
const getInitialState = (): ServerState => {
  const seedUsers: User[] = [
    {
      id: 'u_seed_kieza',
      name: 'Kieza Manuel',
      username: 'kieza.manuel',
      email: 'kieza@vanguarda.ao',
      role: 'talent',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      bio: 'Atriz profissional angolana. Licenciada em Artes de Espetáculo. Foco em Cinema de Autor, Novelas e Dobragens.',
      city: 'Luanda',
      category: 'Atriz',
      followers: 1250,
      following: 340,
      projects: 12,
      rating: 4.8
    },
    {
      id: 'u_seed_yuri',
      name: 'Yuri de Sousa',
      username: 'yuri.sousa',
      email: 'yuri@vanguarda.ao',
      role: 'talent',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      bio: 'Ator e dobrador de voz com vasta experiência em teatro clássico, curtas-metragens e publicidade áudio-visual em Luanda.',
      city: 'Benguela',
      category: 'Ator',
      followers: 920,
      following: 150,
      projects: 7,
      rating: 4.6
    },
    {
      id: 'u_seed_amara',
      name: 'Amara Santos',
      username: 'amara.santos',
      email: 'amara@vanguarda.ao',
      role: 'talent',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
      bio: 'Apresentadora de eventos institucionais, modelo de moda e criadora de conteúdos digitais com foco em lifestyle urbano e cultural.',
      city: 'Cabinda',
      category: 'Apresentadora',
      followers: 2480,
      following: 512,
      projects: 18,
      rating: 4.9
    },
    {
      id: 'u_seed_kilandu',
      name: 'Kilandu Filmes',
      username: 'kilandu.filmes',
      email: 'kilandu@vanguarda.ao',
      role: 'producer',
      avatar: null,
      companyDescription: 'Produtora independente angolana de cinema e ficção televisiva. Criamos conteúdos visuais autênticos com paixão.',
      city: 'Luanda',
      followers: 3200,
      following: 120,
      projects: 14,
      rating: 4.7
    },
    {
      id: 'u_seed_dstv',
      name: 'DStv Angola Studio',
      username: 'dstv.angola',
      email: 'dstv@vanguarda.ao',
      role: 'producer',
      avatar: null,
      companyDescription: 'Líder em entretenimento em Angola. Produzimos novelas, documentários e realities locais com elevado valor artístico.',
      city: 'Luanda',
      followers: 18500,
      following: 950,
      projects: 64,
      rating: 4.9
    }
  ];

  const seedConnections: ContactConnection[] = [
    {
      id: 'conn_1',
      senderId: 'u_seed_kieza',
      receiverId: 'u_seed_kilandu',
      status: 'accepted',
      createdAt: '2026-06-15'
    },
    {
      id: 'conn_2',
      senderId: 'u_seed_yuri',
      receiverId: 'u_seed_kilandu',
      status: 'accepted',
      createdAt: '2026-06-16'
    },
    {
      id: 'conn_3',
      senderId: 'u_seed_kieza',
      receiverId: 'u_seed_yuri',
      status: 'accepted',
      createdAt: '2026-06-18'
    },
    {
      id: 'conn_4',
      senderId: 'u_seed_amara',
      receiverId: 'u_seed_kilandu',
      status: 'pending',
      createdAt: '2026-06-20'
    }
  ];

  const seedMessages: Message[] = [
    {
      id: 'msg_seed_1',
      senderId: 'u_seed_kilandu',
      receiverId: 'u_seed_kieza',
      text: 'Olá Kieza! Estivemos a ver o seu showreel e ficámos muito impressionados. Terias interesse em participar no nosso próximo casting de longa-metragem?',
      timestamp: '11:24',
      isRead: true,
      isSent: true,
      isDelivered: true
    },
    {
      id: 'msg_seed_2',
      senderId: 'u_seed_kieza',
      receiverId: 'u_seed_kilandu',
      text: 'Olá Kilandu Filmes! Com certeza, seria uma honra incrível. De que tipo de personagem estamos a falar?',
      timestamp: '11:32',
      isRead: true,
      isSent: true,
      isDelivered: true
    },
    {
      id: 'msg_seed_3',
      senderId: 'u_seed_kilandu',
      receiverId: 'u_seed_kieza',
      text: 'É uma personagem principal de drama familiar. Vou carregar os detalhes do guião aqui para a plataforma de forma a que possas fazer uma audição gravada.',
      timestamp: '11:35',
      isRead: false,
      isSent: true,
      isDelivered: true
    }
  ];

  const seedFollowers: FollowerRelation[] = [
    {
      id: 'f_1',
      followerId: 'u_seed_yuri',
      followingId: 'u_seed_kieza',
      createdAt: '2026-06-18'
    },
    {
      id: 'f_2',
      followerId: 'u_seed_kieza',
      followingId: 'u_seed_kilandu',
      createdAt: '2026-06-15'
    }
  ];

  const seedNotifications: Notification[] = [
    {
      id: 'n_1',
      userId: 'u_seed_kieza',
      senderId: 'u_seed_yuri',
      senderName: 'Yuri de Sousa',
      senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      type: 'follower',
      title: 'Novo Seguidor',
      content: 'Yuri de Sousa começou a seguir-te.',
      isRead: false,
      createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
    }
  ];

  return {
    users: seedUsers,
    castings: [],
    applications: [],
    portfolioItems: [],
    posts: [],
    messages: seedMessages,
    events: [],
    connections: seedConnections,
    blockedUsers: [],
    abuseReports: [],
    onlineUsers: ['u_seed_kieza', 'u_seed_kilandu', 'u_seed_yuri'],
    typingUsers: {},
    followers: seedFollowers,
    notifications: seedNotifications,
    comments: []
  };
};

if (!globalThis.__vanguarda_server_state) {
  globalThis.__vanguarda_server_state = getInitialState();
}

export const serverState = globalThis.__vanguarda_server_state;

// Helper to generate IDs
export function generateServerId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// Simulated automated replies for seed profiles
function triggerSimulationReply(msg: Message) {
  const isSeed = msg.receiverId.startsWith('u_seed_');
  if (!isSeed) return;

  // Step 1: Set delivered state after 600ms
  setTimeout(() => {
    serverState.messages = serverState.messages.map(m => m.id === msg.id ? { ...m, isDelivered: true } : m);
  }, 600);

  // Step 2: Set read state after 1500ms
  setTimeout(() => {
    serverState.messages = serverState.messages.map(m => m.id === msg.id ? { ...m, isRead: true } : m);
  }, 1500);

  // Step 3: Trigger typing state after 2500ms
  setTimeout(() => {
    serverState.typingUsers[msg.receiverId] = { receiverId: msg.senderId, timestamp: Date.now() };

    // Step 4: Add reply message after 4500ms
    setTimeout(() => {
      // Clear typing indicator
      delete serverState.typingUsers[msg.receiverId];

      let replyText = `Olá! Recebi a sua mensagem. Estou em gravações neste momento, mas logo que possível entro em contacto para falar melhor! Abraço criativo.`;
      const lowerText = msg.text.toLowerCase();
      if (lowerText.includes('olá') || lowerText.includes('boas') || lowerText.includes('bom dia') || lowerText.includes('olá!')) {
        replyText = `Olá! Tudo bem? É fantástico conectar-me consigo aqui no Vanguarda Cast. Como podemos colaborar no próximo grande projeto?`;
      } else if (lowerText.includes('casting') || lowerText.includes('papel') || lowerText.includes('audição') || lowerText.includes('vaga')) {
        replyText = `Com certeza! Todos os nossos castings abertos e audiências encontram-se publicados de forma transparente na aba de "Castings" da plataforma. Recomendo submeter o seu portfólio lá!`;
      } else if (lowerText.includes('obrigado') || lowerText.includes('obrigada') || lowerText.includes('grato')) {
        replyText = `De nada! O prazer é meu. O Vanguarda está a revolucionar a forma como os criativos e produtores angolanos se conectam. Juntos somos mais fortes!`;
      }

      const replyMsg: Message = {
        id: generateServerId('msg'),
        senderId: msg.receiverId,
        receiverId: msg.senderId,
        text: replyText,
        timestamp: new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }),
        isRead: false,
        isSent: true,
        isDelivered: true,
        deletedFor: [],
        deletedForEveryone: false
      };

      serverState.messages.push(replyMsg);
    }, 2000);

  }, 2500);
}

// Helper to create notifications on the server
export function createServerNotification(
  userId: string,
  senderId: string,
  type: 'friend_request' | 'friend_accept' | 'friend_reject' | 'message' | 'new_chat' | 'follower' | 'like' | 'apply' | 'comment' | 'other',
  title: string,
  content: string,
  relatedId?: string
) {
  const sender = serverState.users.find(u => u.id === senderId);
  const newNotif: Notification = {
    id: generateServerId('n'),
    userId,
    senderId,
    senderName: sender ? sender.name : 'Utilizador',
    senderAvatar: sender ? sender.avatar : null,
    type,
    title,
    content,
    relatedId,
    isRead: false,
    createdAt: new Date().toISOString()
  };
  serverState.notifications.unshift(newNotif);
}

// Actions dispatcher
export function dispatchAction(action: { type: string; payload: any }): boolean {
  const { type, payload } = action;

  try {
    switch (type) {
      case 'USER_SIGNUP': {
        const { userData } = payload;
        const exists = serverState.users.some(u => u.email.toLowerCase() === userData.email.toLowerCase() || u.username.toLowerCase() === userData.username.toLowerCase());
        if (exists) return false;

        const newUser: User = {
          ...userData,
          id: generateServerId('u'),
          followers: userData.role === 'talent' ? 0 : undefined,
          following: userData.role === 'talent' ? 0 : undefined,
          projects: userData.role === 'talent' ? 0 : undefined,
          rating: userData.role === 'talent' ? 0.0 : undefined,
        };
        serverState.users.push(newUser);
        return true;
      }

      case 'USER_LOGIN_UPDATE': {
        const { userId, isOnline } = payload;
        if (isOnline) {
          if (!serverState.onlineUsers.includes(userId)) {
            serverState.onlineUsers.push(userId);
          }
        } else {
          serverState.onlineUsers = serverState.onlineUsers.filter(id => id !== userId);
        }
        return true;
      }

      case 'SEND_CONNECTION_REQUEST': {
        const { senderId, receiverId } = payload;
        const exists = serverState.connections.some(c => 
          (c.senderId === senderId && c.receiverId === receiverId) ||
          (c.senderId === receiverId && c.receiverId === senderId)
        );
        if (exists) return false;

        const newConn: ContactConnection = {
          id: generateServerId('conn'),
          senderId,
          receiverId,
          status: 'pending',
          createdAt: new Date().toISOString().split('T')[0]
        };
        serverState.connections.push(newConn);

        // Generate Notification
        const sender = serverState.users.find(u => u.id === senderId);
        createServerNotification(
          receiverId,
          senderId,
          'friend_request',
          'Pedido de Conexão',
          `${sender ? sender.name : 'Alguém'} enviou-te um pedido de amizade.`,
          newConn.id
        );
        return true;
      }

      case 'ACCEPT_CONNECTION_REQUEST': {
        const { requestId } = payload;
        const conn = serverState.connections.find(c => c.id === requestId);
        if (!conn) return false;

        serverState.connections = serverState.connections.map(c => 
          c.id === requestId ? { ...c, status: 'accepted' as const } : c
        );

        // Generate Notification
        const receiver = serverState.users.find(u => u.id === conn.receiverId);
        createServerNotification(
          conn.senderId,
          conn.receiverId,
          'friend_accept',
          'Conexão Aceite',
          `${receiver ? receiver.name : 'Alguém'} aceitou o teu pedido de amizade.`,
          requestId
        );
        return true;
      }

      case 'REJECT_CONNECTION_REQUEST': {
        const { requestId } = payload;
        const conn = serverState.connections.find(c => c.id === requestId);
        if (!conn) return false;

        serverState.connections = serverState.connections.map(c => 
          c.id === requestId ? { ...c, status: 'rejected' as const } : c
        );

        // Generate Notification
        const receiver = serverState.users.find(u => u.id === conn.receiverId);
        createServerNotification(
          conn.senderId,
          conn.receiverId,
          'friend_reject',
          'Conexão Recusada',
          `${receiver ? receiver.name : 'Alguém'} rejeitou o teu pedido de amizade.`,
          requestId
        );
        return true;
      }

      case 'REMOVE_CONNECTION': {
        const { userId, partnerId } = payload;
        serverState.connections = serverState.connections.filter(c => 
          !((c.senderId === userId && c.receiverId === partnerId) || 
            (c.senderId === partnerId && c.receiverId === userId))
        );
        return true;
      }

      case 'BLOCK_USER': {
        const { blockerId, blockedId } = payload;
        const exists = serverState.blockedUsers.some(b => b.blockerId === blockerId && b.blockedId === blockedId);
        if (exists) return false;

        const newBlock: BlockedUser = {
          id: generateServerId('block'),
          blockerId,
          blockedId,
          createdAt: new Date().toISOString().split('T')[0]
        };
        serverState.blockedUsers.push(newBlock);

        // Auto remove connection when blocked
        serverState.connections = serverState.connections.filter(c => 
          !((c.senderId === blockerId && c.receiverId === blockedId) || 
            (c.senderId === blockedId && c.receiverId === blockerId))
        );
        return true;
      }

      case 'UNBLOCK_USER': {
        const { blockerId, blockedId } = payload;
        serverState.blockedUsers = serverState.blockedUsers.filter(b => 
          !(b.blockerId === blockerId && b.blockedId === blockedId)
        );
        return true;
      }

      case 'REPORT_ABUSE': {
        const { reporterId, reportedId, reason, details } = payload;
        const newReport: AbuseReport = {
          id: generateServerId('rep'),
          reporterId,
          reportedId,
          reason,
          details,
          createdAt: new Date().toISOString().split('T')[0]
        };
        serverState.abuseReports.push(newReport);
        return true;
      }

      case 'SEND_MESSAGE': {
        const { message } = payload;
        
        // Prevent if blocked
        const isBlocked = serverState.blockedUsers.some(b => 
          (b.blockerId === message.senderId && b.blockedId === message.receiverId) ||
          (b.blockerId === message.receiverId && b.blockedId === message.senderId)
        );
        if (isBlocked) return false;

        const hasChatted = serverState.messages.some(m => 
          (m.senderId === message.senderId && m.receiverId === message.receiverId) ||
          (m.senderId === message.receiverId && m.receiverId === message.senderId)
        );

        const newMsg: Message = {
          ...message,
          id: generateServerId('msg'),
          isRead: false,
          isSent: true,
          isDelivered: false,
          deletedFor: [],
          deletedForEveryone: false
        };
        serverState.messages.push(newMsg);

        // Generate Notification
        const sender = serverState.users.find(u => u.id === message.senderId);
        const typeNotif = hasChatted ? 'message' : 'new_chat';
        const titleNotif = hasChatted ? 'Nova Mensagem' : 'Nova Conversa';
        const truncatedText = message.text.length > 50 ? message.text.substring(0, 50) + '...' : message.text;
        const contentNotif = hasChatted 
          ? `${sender ? sender.name : 'Alguém'}: ${truncatedText}` 
          : `${sender ? sender.name : 'Alguém'} iniciou uma nova conversa contigo.`;

        createServerNotification(
          message.receiverId,
          message.senderId,
          typeNotif,
          titleNotif,
          contentNotif,
          newMsg.id
        );

        // Simulation auto replies for seed profiles
        triggerSimulationReply(newMsg);
        return true;
      }

      case 'DELETE_MESSAGE': {
        const { messageId, userId, forEveryone } = payload;
        serverState.messages = serverState.messages.map(m => {
          if (m.id === messageId) {
            if (forEveryone) {
              return { ...m, deletedForEveryone: true };
            } else {
              const currentDeletedFor = m.deletedFor || [];
              if (!currentDeletedFor.includes(userId)) {
                return { ...m, deletedFor: [...currentDeletedFor, userId] };
              }
            }
          }
          return m;
        });
        return true;
      }

      case 'SET_TYPING_STATE': {
        const { senderId, receiverId, isTyping } = payload;
        if (isTyping) {
          serverState.typingUsers[senderId] = { receiverId, timestamp: Date.now() };
        } else {
          if (serverState.typingUsers[senderId]?.receiverId === receiverId) {
            delete serverState.typingUsers[senderId];
          }
        }
        return true;
      }

      case 'PUBLISH_CASTING': {
        const { casting } = payload;
        const newCasting: Casting = {
          ...casting,
          id: generateServerId('c')
        };
        serverState.castings.unshift(newCasting);
        return true;
      }

      case 'APPLY_TO_CASTING': {
        const { application } = payload;
        const alreadyApplied = serverState.applications.some(app => app.castingId === application.castingId && app.talentId === application.talentId);
        if (alreadyApplied) return false;

        const newApp: Application = {
          ...application,
          id: generateServerId('app'),
          status: 'all',
          appliedAt: new Date().toLocaleDateString('pt-PT')
        };
        serverState.applications.push(newApp);

        // Generate Notification
        const casting = serverState.castings.find(c => c.id === application.castingId);
        if (casting) {
          const talent = serverState.users.find(u => u.id === application.talentId);
          createServerNotification(
            casting.publisherId,
            application.talentId,
            'apply',
            'Nova Candidatura',
            `${talent ? talent.name : 'Um talento'} candidatou-se ao teu casting "${casting.title}".`,
            application.castingId
          );
        }
        return true;
      }

      case 'UPDATE_APPLICATION_STATUS': {
        const { applicationId, status } = payload;
        const app = serverState.applications.find(a => a.id === applicationId);
        if (!app) return false;

        serverState.applications = serverState.applications.map(a => 
          a.id === applicationId ? { ...a, status } : a
        );

        // Generate Notification
        const casting = serverState.castings.find(c => c.id === app.castingId);
        if (casting) {
          createServerNotification(
            app.talentId,
            casting.publisherId,
            'apply',
            'Atualização de Candidatura',
            `A tua candidatura ao casting "${casting.title}" foi marcada como "${status === 'all' ? 'recebida' : status}".`,
            app.castingId
          );
        }
        return true;
      }

      case 'ADD_PORTFOLIO_ITEM': {
        const { item } = payload;
        const newItem: PortfolioItem = {
          ...item,
          id: generateServerId('p')
        };
        serverState.portfolioItems.unshift(newItem);
        return true;
      }

      case 'ADD_FEED_POST': {
        const { post } = payload;
        const newPost: FeedPost = {
          ...post,
          id: generateServerId('post'),
          likesCount: 0,
          likedByMe: false,
          commentsCount: 0,
          sharesCount: 0,
          savedByMe: false,
          createdAt: 'Agora mesmo'
        };
        serverState.posts.unshift(newPost);
        return true;
      }

      case 'EDIT_FEED_POST': {
        const { postId, text } = payload;
        serverState.posts = serverState.posts.map(post => 
          post.id === postId ? { ...post, text } : post
        );
        return true;
      }

      case 'DELETE_FEED_POST': {
        const { postId } = payload;
        serverState.posts = serverState.posts.filter(post => post.id !== postId);
        serverState.comments = serverState.comments.filter(c => c.postId !== postId);
        return true;
      }

      case 'ADD_POST_COMMENT': {
        const { comment } = payload;
        const newComment: PostComment = {
          ...comment,
          id: generateServerId('comm')
        };
        serverState.comments.push(newComment);
        
        // Increment comment count on the post
        serverState.posts = serverState.posts.map(p => 
          p.id === comment.postId ? { ...p, commentsCount: p.commentsCount + 1 } : p
        );

        // Generate Notification
        const post = serverState.posts.find(p => p.id === comment.postId);
        if (post && post.authorId !== comment.authorId) {
          const commenter = serverState.users.find(u => u.id === comment.authorId);
          if (comment.parentId) {
            const parentComment = serverState.comments.find(c => c.id === comment.parentId);
            if (parentComment && parentComment.authorId !== comment.authorId) {
              createServerNotification(
                parentComment.authorId,
                comment.authorId,
                'comment',
                'Resposta ao teu comentário',
                `${commenter ? commenter.name : 'Alguém'} respondeu ao teu comentário.`,
                comment.postId
              );
            }
          } else {
            createServerNotification(
              post.authorId,
              comment.authorId,
              'comment',
              'Novo comentário',
              `${commenter ? commenter.name : 'Alguém'} comentou a tua publicação.`,
              comment.postId
            );
          }
        }
        return true;
      }

      case 'EDIT_POST_COMMENT': {
        const { commentId, text } = payload;
        serverState.comments = serverState.comments.map(c => 
          c.id === commentId ? { ...c, text } : c
        );
        return true;
      }

      case 'DELETE_POST_COMMENT': {
        const { commentId } = payload;
        const comment = serverState.comments.find(c => c.id === commentId);
        if (!comment) return false;
        
        const idsToDelete = [commentId, ...serverState.comments.filter(c => c.parentId === commentId).map(c => c.id)];
        serverState.comments = serverState.comments.filter(c => !idsToDelete.includes(c.id));
        
        serverState.posts = serverState.posts.map(p => 
          p.id === comment.postId ? { ...p, commentsCount: Math.max(0, p.commentsCount - idsToDelete.length) } : p
        );
        return true;
      }

      case 'UPDATE_USER_PROFILE': {
        const { userId, profileData } = payload;
        serverState.users = serverState.users.map(u => 
          u.id === userId ? { ...u, ...profileData } : u
        );
        return true;
      }

      case 'LIKE_POST': {
        const { postId, userId } = payload;
        let likedNow = false;
        serverState.posts = serverState.posts.map(post => {
          if (post.id === postId) {
            const likedByMe = !post.likedByMe;
            likedNow = likedByMe;
            return {
              ...post,
              likedByMe,
              likesCount: likedByMe ? post.likesCount + 1 : post.likesCount - 1
            };
          }
          return post;
        });

        // Generate Notification
        if (likedNow && userId) {
          const post = serverState.posts.find(p => p.id === postId);
          if (post && post.authorId !== userId) {
            const liker = serverState.users.find(u => u.id === userId);
            createServerNotification(
              post.authorId,
              userId,
              'like',
              'Gosto na tua publicação',
              `${liker ? liker.name : 'Alguém'} gostou da tua publicação.`,
              postId
            );
          }
        }
        return true;
      }

      case 'SAVE_POST': {
        const { postId } = payload;
        serverState.posts = serverState.posts.map(post => 
          post.id === postId ? { ...post, savedByMe: !post.savedByMe } : post
        );
        return true;
      }

      case 'ADD_CALENDAR_EVENT': {
        const { event } = payload;
        const newEvent: CalendarEvent = {
          ...event,
          id: generateServerId('ev')
        };
        serverState.events.push(newEvent);
        return true;
      }

      case 'FOLLOW_USER': {
        const { followerId, followingId } = payload;
        const exists = serverState.followers.some(f => f.followerId === followerId && f.followingId === followingId);
        if (exists) return false;

        const newFollow: FollowerRelation = {
          id: generateServerId('f'),
          followerId,
          followingId,
          createdAt: new Date().toISOString()
        };
        serverState.followers.push(newFollow);

        // Increment counts on User objects
        serverState.users = serverState.users.map(u => {
          if (u.id === followingId) {
            return { ...u, followers: (u.followers || 0) + 1 };
          }
          if (u.id === followerId) {
            return { ...u, following: (u.following || 0) + 1 };
          }
          return u;
        });

        // Generate Notification
        const follower = serverState.users.find(u => u.id === followerId);
        createServerNotification(
          followingId,
          followerId,
          'follower',
          'Novo Seguidor',
          `${follower ? follower.name : 'Um utilizador'} começou a seguir-te.`,
          newFollow.id
        );
        return true;
      }

      case 'UNFOLLOW_USER': {
        const { followerId, followingId } = payload;
        const exists = serverState.followers.some(f => f.followerId === followerId && f.followingId === followingId);
        if (!exists) return false;

        serverState.followers = serverState.followers.filter(f => !(f.followerId === followerId && f.followingId === followingId));

        // Decrement counts on User objects
        serverState.users = serverState.users.map(u => {
          if (u.id === followingId) {
            return { ...u, followers: Math.max(0, (u.followers || 0) - 1) };
          }
          if (u.id === followerId) {
            return { ...u, following: Math.max(0, (u.following || 0) - 1) };
          }
          return u;
        });
        return true;
      }

      case 'MARK_NOTIFICATION_READ': {
        const { notificationId } = payload;
        serverState.notifications = serverState.notifications.map(n => 
          n.id === notificationId ? { ...n, isRead: true } : n
        );
        return true;
      }

      case 'MARK_ALL_NOTIFICATIONS_READ': {
        const { userId } = payload;
        serverState.notifications = serverState.notifications.map(n => 
          n.userId === userId ? { ...n, isRead: true } : n
        );
        return true;
      }

      case 'DELETE_NOTIFICATION': {
        const { notificationId } = payload;
        serverState.notifications = serverState.notifications.filter(n => n.id !== notificationId);
        return true;
      }

      case 'CLEAR_ALL_NOTIFICATIONS': {
        const { userId } = payload;
        serverState.notifications = serverState.notifications.filter(n => n.userId !== userId);
        return true;
      }

      case 'CLIENT_STATE_UPGRADE': {
        // Safe check to allow client state back-up on server if server is empty
        const { clientsData } = payload;
        if (clientsData && serverState.users.length <= 5) {
          if (clientsData.users && clientsData.users.length > serverState.users.length) {
            serverState.users = clientsData.users;
          }
          if (clientsData.connections && clientsData.connections.length > serverState.connections.length) {
            serverState.connections = clientsData.connections;
          }
          if (clientsData.messages && clientsData.messages.length > serverState.messages.length) {
            serverState.messages = clientsData.messages;
          }
          if (clientsData.castings && clientsData.castings.length > serverState.castings.length) {
            serverState.castings = clientsData.castings;
          }
          if (clientsData.applications && clientsData.applications.length > serverState.applications.length) {
            serverState.applications = clientsData.applications;
          }
          if (clientsData.portfolioItems && clientsData.portfolioItems.length > serverState.portfolioItems.length) {
            serverState.portfolioItems = clientsData.portfolioItems;
          }
          if (clientsData.posts && clientsData.posts.length > serverState.posts.length) {
            serverState.posts = clientsData.posts;
          }
          if (clientsData.events && clientsData.events.length > serverState.events.length) {
            serverState.events = clientsData.events;
          }
          if (clientsData.blockedUsers && clientsData.blockedUsers.length > serverState.blockedUsers.length) {
            serverState.blockedUsers = clientsData.blockedUsers;
          }
          if (clientsData.abuseReports && clientsData.abuseReports.length > serverState.abuseReports.length) {
            serverState.abuseReports = clientsData.abuseReports;
          }
          if (clientsData.comments && clientsData.comments.length > serverState.comments.length) {
            serverState.comments = clientsData.comments;
          }
        }
        return true;
      }
    }
  } catch (err) {
    console.error('Error dispatching action on server state:', err);
  }

  return false;
}
