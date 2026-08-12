'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  Send, User, MessageSquare, AlertCircle, Search, UserPlus, UserCheck, 
  UserMinus, UserX, Trash2, ShieldAlert, Smile, Paperclip, Image as ImageIcon, 
  FileText, Check, CheckCheck, X, MoreVertical, Flag, RefreshCw 
} from 'lucide-react';

export default function MessagesView() {
  const { 
    activeUser, users, messages, sendMessage, sendMessageWithAttachment,
    deleteMessage, selectedChatUserId, setSelectedChatUserId,
    connections, sendConnectionRequest, acceptConnectionRequest, 
    rejectConnectionRequest, removeConnection, blockUser, unblockUser,
    reportAbuse, typingUsers, onlineUsers, blockedUsers, setTypingState
  } = useAppStore();
  
  const [activeTab, setActiveTab] = useState<'conversas' | 'ligacoes'>('conversas');
  const [subTab, setSubTab] = useState<'conectar' | 'pendentes' | 'contactos' | 'bloqueados'>('conectar');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [inputMessage, setInputMessage] = useState('');
  
  // UI states
  const [showEmojiDrawer, setShowEmojiDrawer] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadedFile, setUploadedFile] = useState<{ url: string; name: string; type: 'image' | 'document' | 'other' } | null>(null);
  
  // Modals / Dropdowns
  const [activeMessageMenuId, setActiveMessageMenuId] = useState<string | null>(null);
  const [showReportModal, setShowReportModal] = useState<string | null>(null); // holds reported ID
  const [reportReason, setReportReason] = useState('Spam');
  const [reportDetails, setReportDetails] = useState('');
  const [showActionsDropdown, setShowActionsDropdown] = useState(false);
  
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Scroll to bottom when messages or active chat user changes
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedChatUserId, typingUsers]);

  if (!activeUser) return null;

  // --- Helpers ---
  
  // Is this user blocked? (by me or by them)
  const isUserBlocked = (userId: string) => {
    return blockedUsers.some(b => 
      (b.blockerId === activeUser.id && b.blockedId === userId) ||
      (b.blockerId === userId && b.blockedId === activeUser.id)
    );
  };

  // Is blocked by me?
  const isBlockedByMe = (userId: string) => {
    return blockedUsers.some(b => b.blockerId === activeUser.id && b.blockedId === userId);
  };

  // Connection status between me and userId
  const getConnectionState = (userId: string) => {
    const conn = connections.find(c => 
      (c.senderId === activeUser.id && c.receiverId === userId) ||
      (c.senderId === userId && c.receiverId === activeUser.id)
    );
    if (!conn) return null;
    return conn;
  };

  // Get active contacts (accepted status)
  const getActiveContacts = () => {
    return users.filter(u => {
      if (u.id === activeUser.id) return false;
      const conn = getConnectionState(u.id);
      return conn && conn.status === 'accepted' && !isUserBlocked(u.id);
    });
  };

  // Received connection requests
  const getReceivedRequests = () => {
    return connections.filter(c => c.receiverId === activeUser.id && c.status === 'pending');
  };

  // Sent connection requests
  const getSentRequests = () => {
    return connections.filter(c => c.senderId === activeUser.id && c.status === 'pending');
  };

  // Get conversation messages for selected user
  const getConversationMessages = (partnerId: string) => {
    return messages.filter(m => {
      // Must belong to this conversation
      const matches = (m.senderId === activeUser.id && m.receiverId === partnerId) ||
                      (m.senderId === partnerId && m.receiverId === activeUser.id);
      if (!matches) return false;
      
      // Filter out deleted messages for ME
      if (m.deletedFor?.includes(activeUser.id)) return false;
      
      return true;
    }).sort((a, b) => {
      const timeA = parseInt(a.id.split('_')[1] || '0');
      const timeB = parseInt(b.id.split('_')[1] || '0');
      return timeA - timeB;
    });
  };

  // Get conversations list (users we have chatted with or are connected to)
  const getActiveConversations = () => {
    const contacts = getActiveContacts();
    
    // Find all users we have exchanged messages with
    const chattedUserIds = Array.from(new Set(
      messages.map(m => m.senderId === activeUser.id ? m.receiverId : m.senderId)
    )).filter(id => id !== activeUser.id && !isUserBlocked(id));

    // Merge contacts and chatted users
    const mergedIds = Array.from(new Set([...contacts.map(c => c.id), ...chattedUserIds]));

    // Construct preview nodes
    return mergedIds.map(userId => {
      const partner = users.find(u => u.id === userId);
      const thread = getConversationMessages(userId);
      const lastMsg = thread.length > 0 ? thread[thread.length - 1] : null;
      
      // Calculate unread count
      const unreadCount = thread.filter(m => m.senderId === userId && !m.isRead).length;

      return {
        partner,
        lastMsg,
        unreadCount,
        lastTimestamp: lastMsg ? parseInt(lastMsg.id.split('_')[1] || '0') : 0
      };
    }).sort((a, b) => b.lastTimestamp - a.lastTimestamp); // Sort by most recent
  };

  // --- Handlers ---
  
  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputMessage.trim() && !uploadedFile) || !selectedChatUserId) return;

    if (uploadedFile) {
      sendMessageWithAttachment(
        selectedChatUserId, 
        inputMessage.trim(), 
        uploadedFile.url, 
        uploadedFile.name, 
        uploadedFile.type
      );
      setUploadedFile(null);
    } else {
      sendMessage(selectedChatUserId, inputMessage.trim());
    }

    setInputMessage('');
    setShowEmojiDrawer(false);
    setShowAttachMenu(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Simulate upload
    setUploadProgress(10);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev === null) return null;
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setUploadProgress(null), 500);
          
          // Determine type
          let fileType: 'image' | 'document' | 'other' = 'other';
          if (file.type.startsWith('image/')) fileType = 'image';
          else if (file.type.includes('pdf') || file.type.includes('word') || file.type.includes('text') || file.name.endsWith('.pdf') || file.name.endsWith('.docx') || file.name.endsWith('.txt')) fileType = 'document';

          // Simulate an object URL for previewing
          const fakeUrl = fileType === 'image' 
            ? 'https://images.unsplash.com/photo-1542206395-9feb3edaa68d?w=800' 
            : '#';

          setUploadedFile({
            url: fakeUrl,
            name: file.name,
            type: fileType
          });
          return 100;
        }
        return prev + 30;
      });
    }, 200);
  };

  const insertEmoji = (emoji: string) => {
    setInputMessage(prev => prev + emoji);
    setShowEmojiDrawer(false);
  };

  const handleReportSubmit = () => {
    if (!showReportModal) return;
    reportAbuse(showReportModal, reportReason, reportDetails);
    setShowReportModal(null);
    setReportDetails('');
    alert('Denúncia submetida com sucesso. A equipa administrativa irá analisar a sua queixa.');
  };

  // Selected chat details
  const activePartner = users.find(u => u.id === selectedChatUserId);
  const activeThread = selectedChatUserId ? getConversationMessages(selectedChatUserId) : [];
  const connWithActivePartner = selectedChatUserId ? getConnectionState(selectedChatUserId) : null;
  const isPartnerOnline = selectedChatUserId && onlineUsers.includes(selectedChatUserId);
  const isPartnerTyping = selectedChatUserId && typingUsers.includes(selectedChatUserId);

  const emojisList = ['👍', '👋', '❤️', '😂', '😮', '👏', '🔥', '🎭', '🎬', '📸', '🙌', '🎉'];

  return (
    <div className="h-[calc(100vh-8.5rem)] min-h-[500px] bg-white border border-slate-200 rounded flex overflow-hidden shadow-sm font-sans" id="messages-workspace">
      
      {/* LEFT COLUMN: Panel (Conversations / Contacts) */}
      <section className="w-80 md:w-96 border-r border-slate-200 flex flex-col h-full bg-slate-50/40">
        
        {/* Header Tabs */}
        <div className="p-4 border-b border-slate-200 bg-white">
          <div className="flex bg-slate-100 rounded p-1">
            <button
              onClick={() => setActiveTab('conversas')}
              className={`flex-1 py-2 text-xs font-black uppercase tracking-wider rounded transition flex items-center justify-center gap-1.5 ${
                activeTab === 'conversas' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Conversas
            </button>
            <button
              onClick={() => setActiveTab('ligacoes')}
              className={`flex-1 py-2 text-xs font-black uppercase tracking-wider rounded transition flex items-center justify-center gap-1.5 ${
                activeTab === 'ligacoes' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Ligações
            </button>
          </div>
        </div>

        {/* Dynamic Navigation for Tab Contents */}
        {activeTab === 'conversas' ? (
          /* CONVERSATIONS LIST */
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {getActiveConversations().length === 0 ? (
              <div className="text-center py-12 px-4 flex flex-col items-center justify-center">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-1">Sem Conversas</span>
                <p className="text-xs text-slate-500 font-bold uppercase max-w-[200px]">Nenhuma conversa ativa no momento.</p>
                <button
                  onClick={() => setActiveTab('ligacoes')}
                  className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black uppercase tracking-wider rounded transition"
                >
                  Conectar a Utilizadores
                </button>
              </div>
            ) : (
              getActiveConversations().map(({ partner, lastMsg, unreadCount }) => {
                if (!partner) return null;
                const isActive = selectedChatUserId === partner.id;
                const isOnline = onlineUsers.includes(partner.id);
                const isTyping = typingUsers.includes(partner.id);

                return (
                  <button
                    key={partner.id}
                    onClick={() => setSelectedChatUserId(partner.id)}
                    className={`w-full p-3 rounded flex items-center gap-3 transition text-left border ${
                      isActive 
                        ? 'bg-blue-50/50 border-blue-200/60 shadow-xs' 
                        : 'border-transparent hover:bg-slate-100/60'
                    }`}
                  >
                    {/* User Avatar with Online Dot */}
                    <div className="w-11 h-11 rounded bg-slate-100 border border-slate-200 flex items-center justify-center font-black text-slate-700 relative shrink-0 uppercase text-xs overflow-hidden">
                      {partner.avatar ? (
                        <img src={partner.avatar} alt={partner.name} className="w-full h-full object-cover" />
                      ) : (
                        partner.name.slice(0, 2)
                      )}
                      {isOnline && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                      )}
                    </div>

                    {/* Meta summary info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-1">
                        <p className="text-xs font-black uppercase tracking-tight text-slate-950 truncate">{partner.name}</p>
                        {lastMsg && (
                          <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{lastMsg.timestamp}</span>
                        )}
                      </div>
                      
                      <div className="flex items-center justify-between">
                        {isTyping ? (
                          <span className="text-[10px] text-blue-600 font-black uppercase tracking-wider animate-pulse">A escrever...</span>
                        ) : (
                          <p className="text-xs text-slate-500 truncate font-bold uppercase tracking-wide">
                            {lastMsg ? (
                              lastMsg.deletedForEveryone ? (
                                <span className="italic text-slate-400">Mensagem apagada</span>
                              ) : lastMsg.attachmentUrl ? (
                                <span className="text-blue-500 font-black">📎 Anexo ({lastMsg.attachmentType})</span>
                              ) : (
                                lastMsg.text
                              )
                            ) : (
                              `Iniciar chat`
                            )}
                          </p>
                        )}

                        {/* Unread & Ticks status */}
                        {unreadCount > 0 ? (
                          <span className="w-4 h-4 bg-blue-600 text-white font-black text-[9px] rounded-full flex items-center justify-center shrink-0">
                            {unreadCount}
                          </span>
                        ) : lastMsg && lastMsg.senderId === activeUser.id && (
                          <span className="shrink-0 ml-1">
                            {lastMsg.isRead ? (
                              <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
                            ) : lastMsg.isDelivered ? (
                              <CheckCheck className="w-3.5 h-3.5 text-slate-400" />
                            ) : (
                              <Check className="w-3.5 h-3.5 text-slate-400" />
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        ) : (
          /* CONNECTIONS & USERS MODULE */
          <div className="flex-1 flex flex-col min-h-0 bg-white">
            {/* Sub-header navigation buttons */}
            <div className="grid grid-cols-4 border-b border-slate-100 bg-slate-50/50 p-1">
              {[
                { id: 'conectar', label: 'Procurar' },
                { id: 'pendentes', label: 'Pendentes' },
                { id: 'contactos', label: 'Contactos' },
                { id: 'bloqueados', label: 'Bloqueados' },
              ].map(sub => (
                <button
                  key={sub.id}
                  onClick={() => setSubTab(sub.id as any)}
                  className={`py-1.5 text-[8px] font-black uppercase tracking-wider rounded transition ${
                    subTab === sub.id ? 'bg-slate-950 text-white' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {/* Sub content panels */}
            <div className="flex-1 overflow-y-auto p-3">
              {subTab === 'conectar' && (
                <div className="space-y-4">
                  {/* Search Bar */}
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Pesquisar por nome ou papel..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded text-xs font-bold uppercase tracking-wide bg-slate-50 focus:outline-none focus:border-blue-500 transition"
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  </div>

                  {/* Users search matching */}
                  <div className="space-y-2">
                    {users
                      .filter(u => u.id !== activeUser.id)
                      .filter(u => {
                        const q = searchQuery.toLowerCase();
                        return u.name.toLowerCase().includes(q) || 
                               (u.category && u.category.toLowerCase().includes(q)) ||
                               u.role.toLowerCase().includes(q);
                      })
                      .map(user => {
                        const conn = getConnectionState(user.id);
                        const isBlocked = isUserBlocked(user.id);

                        return (
                          <div key={user.id} className="p-2 border border-slate-100 rounded flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-8 h-8 rounded bg-slate-100 border border-slate-200 flex items-center justify-center font-black text-slate-600 text-xs shrink-0 overflow-hidden">
                                {user.avatar ? (
                                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                                ) : (
                                  user.name.slice(0, 2)
                                )}
                              </div>
                              <div className="min-w-0">
                                <h5 className="text-[10px] font-black uppercase tracking-wide text-slate-950 truncate leading-none">{user.name}</h5>
                                <span className="text-[8px] font-black uppercase text-blue-500 tracking-wider mt-1 block">
                                  {user.role === 'talent' ? (user.category || 'Talento') : 'Produtora'}
                                </span>
                              </div>
                            </div>

                            {/* Connection trigger status action */}
                            {isBlocked ? (
                              <span className="text-[8px] font-black uppercase text-red-500 tracking-wider">Bloqueado</span>
                            ) : !conn ? (
                              <button
                                onClick={() => sendConnectionRequest(user.id)}
                                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white text-[8px] font-black uppercase tracking-wider rounded flex items-center gap-1 shrink-0"
                              >
                                <UserPlus className="w-2.5 h-2.5 text-blue-400" /> Conectar
                              </button>
                            ) : conn.status === 'pending' ? (
                              conn.senderId === activeUser.id ? (
                                <span className="text-[8px] font-black uppercase text-slate-400 tracking-wider">Aguardando</span>
                              ) : (
                                <div className="flex gap-1 shrink-0">
                                  <button
                                    onClick={() => acceptConnectionRequest(conn.id)}
                                    className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[8px] font-black uppercase tracking-wider rounded"
                                  >
                                    Aceitar
                                  </button>
                                  <button
                                    onClick={() => rejectConnectionRequest(conn.id)}
                                    className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[8px] font-black uppercase tracking-wider rounded"
                                  >
                                    Rejeitar
                                  </button>
                                </div>
                              )
                            ) : (
                              <button
                                onClick={() => {
                                  setSelectedChatUserId(user.id);
                                  setActiveTab('conversas');
                                }}
                                className="px-2.5 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 text-[8px] font-black uppercase tracking-wider rounded"
                              >
                                Conversar
                              </button>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {subTab === 'pendentes' && (
                <div className="space-y-4">
                  {/* Received Requests */}
                  <div>
                    <h5 className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2">Solicitações Recebidas</h5>
                    {getReceivedRequests().length === 0 ? (
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Nenhuma solicitação pendente.</p>
                    ) : (
                      <div className="space-y-2">
                        {getReceivedRequests().map(req => {
                          const requester = users.find(u => u.id === req.senderId);
                          if (!requester) return null;
                          return (
                            <div key={req.id} className="p-2 border border-slate-100 rounded flex items-center justify-between gap-2 bg-slate-50/50">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center font-black text-xs uppercase text-slate-600 shrink-0">
                                  {requester.name.slice(0, 2)}
                                </div>
                                <div>
                                  <h6 className="text-[10px] font-black uppercase tracking-wide text-slate-950">{requester.name}</h6>
                                  <span className="text-[8px] font-black text-blue-500 uppercase">{requester.role}</span>
                                </div>
                              </div>
                              <div className="flex gap-1 shrink-0">
                                <button
                                  onClick={() => acceptConnectionRequest(req.id)}
                                  className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[8px] font-black uppercase tracking-wider rounded"
                                >
                                  Aceitar
                                </button>
                                <button
                                  onClick={() => rejectConnectionRequest(req.id)}
                                  className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 text-[8px] font-black uppercase tracking-wider rounded"
                                >
                                  Recusar
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Sent Requests */}
                  <div className="pt-2 border-t border-slate-100">
                    <h5 className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-2">Solicitações Enviadas</h5>
                    {getSentRequests().length === 0 ? (
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Nenhuma solicitação enviada.</p>
                    ) : (
                      <div className="space-y-2">
                        {getSentRequests().map(req => {
                          const receiver = users.find(u => u.id === req.receiverId);
                          if (!receiver) return null;
                          return (
                            <div key={req.id} className="p-2 border border-slate-100 rounded flex items-center justify-between gap-2 bg-slate-50/20">
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center font-black text-xs uppercase text-slate-600 shrink-0">
                                  {receiver.name.slice(0, 2)}
                                </div>
                                <div>
                                  <h6 className="text-[10px] font-black uppercase tracking-wide text-slate-950">{receiver.name}</h6>
                                  <span className="text-[8px] font-black text-slate-400 uppercase">Pendente</span>
                                </div>
                              </div>
                              <button
                                onClick={() => removeConnection(receiver.id)}
                                className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-500 text-[8px] font-black uppercase tracking-wider rounded"
                              >
                                Cancelar
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {subTab === 'contactos' && (
                <div className="space-y-2">
                  {getActiveContacts().length === 0 ? (
                    <div className="text-center py-6 text-slate-400">
                      <p className="text-[10px] font-black uppercase tracking-widest">Sem Ligações</p>
                      <p className="text-[9px] font-bold uppercase mt-1">Ainda não estabeleceu ligações profissionais.</p>
                    </div>
                  ) : (
                    getActiveContacts().map(contact => (
                      <div key={contact.id} className="p-2.5 border border-slate-100 rounded flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-8 h-8 rounded bg-slate-100 border border-slate-200 flex items-center justify-center font-black text-slate-700 text-xs shrink-0 overflow-hidden uppercase">
                            {contact.avatar ? (
                              <img src={contact.avatar} alt={contact.name} className="w-full h-full object-cover" />
                            ) : (
                              contact.name.slice(0, 2)
                            )}
                          </div>
                          <div className="min-w-0">
                            <h6 className="text-[10px] font-black uppercase tracking-wide text-slate-950 truncate leading-none">{contact.name}</h6>
                            <span className="text-[8px] font-black text-blue-500 uppercase mt-1 block">{contact.category || contact.role}</span>
                          </div>
                        </div>

                        <div className="flex gap-1 shrink-0">
                          <button
                            onClick={() => {
                              setSelectedChatUserId(contact.id);
                              setActiveTab('conversas');
                            }}
                            className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-white text-[8px] font-black uppercase tracking-wider rounded"
                          >
                            Chat
                          </button>
                          <button
                            onClick={() => removeConnection(contact.id)}
                            className="p-1 text-slate-400 hover:text-red-500 rounded hover:bg-slate-50"
                            title="Remover ligação"
                          >
                            <UserMinus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {subTab === 'bloqueados' && (
                <div className="space-y-2">
                  {blockedUsers.filter(b => b.blockerId === activeUser.id).length === 0 ? (
                    <p className="text-[10px] font-bold text-slate-400 uppercase text-center py-4">Nenhum utilizador bloqueado.</p>
                  ) : (
                    blockedUsers
                      .filter(b => b.blockerId === activeUser.id)
                      .map(block => {
                        const blockedUser = users.find(u => u.id === block.blockedId);
                        if (!blockedUser) return null;
                        return (
                          <div key={block.id} className="p-2 border border-red-100 bg-red-50/20 rounded flex items-center justify-between gap-2">
                            <span className="text-[10px] font-black uppercase tracking-wide text-slate-950 truncate">{blockedUser.name}</span>
                            <button
                              onClick={() => unblockUser(blockedUser.id)}
                              className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white text-[8px] font-black uppercase tracking-wider rounded"
                            >
                              Desbloquear
                            </button>
                          </div>
                        );
                      })
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* RIGHT COLUMN: Active Chat Box */}
      <section className="flex-1 flex flex-col h-full bg-white relative">
        {activePartner ? (
          <>
            {/* 1. Header Toolbar */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/25 z-10">
              <div className="flex items-center gap-3">
                {/* Profile Photo */}
                <div className="w-10 h-10 rounded bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center font-black text-slate-700 uppercase text-xs shrink-0 relative">
                  {activePartner.avatar ? (
                    <img src={activePartner.avatar} alt={activePartner.name} className="w-full h-full object-cover" />
                  ) : (
                    activePartner.name.slice(0, 2)
                  )}
                  {isPartnerOnline && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                  )}
                </div>
                <div>
                  <h4 className="font-sans font-black uppercase text-xs tracking-wide text-slate-950">{activePartner.name}</h4>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {isPartnerOnline ? (
                      <span className="text-[9px] text-green-600 font-black uppercase tracking-widest flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block" /> Online
                      </span>
                    ) : (
                      <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Offline</span>
                    )}
                    {isPartnerTyping && (
                      <span className="text-[9px] text-blue-500 font-black uppercase tracking-widest animate-pulse">
                        • {activePartner.role === 'talent' ? 'A escrever' : 'Digitando'}...
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Header Context actions */}
              <div className="relative">
                <button
                  onClick={() => setShowActionsDropdown(!showActionsDropdown)}
                  className="p-2 hover:bg-slate-100 rounded text-slate-600 transition"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>

                {showActionsDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded shadow-md py-1 z-20">
                    <button
                      onClick={() => {
                        setShowActionsDropdown(false);
                        setShowReportModal(activePartner.id);
                      }}
                      className="w-full px-4 py-2 text-left text-xs font-black uppercase tracking-wider text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <Flag className="w-3.5 h-3.5 text-red-500" />
                      Denunciar Abuso
                    </button>
                    <button
                      onClick={() => {
                        setShowActionsDropdown(false);
                        blockUser(activePartner.id);
                        setSelectedChatUserId(null);
                      }}
                      className="w-full px-4 py-2 text-left text-xs font-black uppercase tracking-wider text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                      <UserX className="w-3.5 h-3.5" />
                      Bloquear Contacto
                    </button>
                    <button
                      onClick={() => {
                        setShowActionsDropdown(false);
                        removeConnection(activePartner.id);
                        setSelectedChatUserId(null);
                      }}
                      className="w-full px-4 py-2 text-left text-xs font-black uppercase tracking-wider text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <UserMinus className="w-3.5 h-3.5" />
                      Remover Ligação
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* 2. Messages Bubbles List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/15" onClick={() => { setActiveMessageMenuId(null); setShowEmojiDrawer(false); setShowAttachMenu(false); }}>
              {activeThread.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-3">
                  <div className="w-12 h-12 bg-slate-100 rounded flex items-center justify-center border border-slate-200">
                    <MessageSquare className="w-6 h-6 text-slate-400" />
                  </div>
                  <h5 className="text-xs font-black uppercase text-slate-950 tracking-tight">Comece a conversa!</h5>
                  <p className="text-xs font-bold text-slate-500 uppercase max-w-xs">Diga olá a {activePartner.name} para iniciar a troca de mensagens instantâneas.</p>
                </div>
              ) : (
                activeThread.map((msg) => {
                  const isMe = msg.senderId === activeUser.id;
                  const isMsgMenuOpen = activeMessageMenuId === msg.id;

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-[70%] group relative ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                    >
                      {/* Message Bubble box */}
                      <div
                        className={`px-4 py-3 rounded relative ${
                          isMe
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-900 border border-slate-200/50'
                        }`}
                      >
                        {/* Option triggers to delete messages */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMessageMenuId(isMsgMenuOpen ? null : msg.id);
                          }}
                          className="absolute -top-1 right-1 opacity-0 group-hover:opacity-100 p-1 hover:bg-black/10 rounded transition text-[10px]"
                        >
                          <ChevronDownIcon className="w-3 h-3 text-current" />
                        </button>

                        {/* Action dropdown for message (Delete options) */}
                        {isMsgMenuOpen && (
                          <div className={`absolute bottom-full mb-1 w-36 bg-white border border-slate-200 rounded shadow-lg py-1 z-30 ${isMe ? 'right-0' : 'left-0'}`}>
                            <button
                              onClick={() => {
                                deleteMessage(msg.id, false);
                                setActiveMessageMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-left text-[9px] font-black uppercase text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
                            >
                              <Trash2 className="w-3 h-3" /> Apagar para mim
                            </button>
                            {isMe && (
                              <button
                                onClick={() => {
                                  deleteMessage(msg.id, true);
                                  setActiveMessageMenuId(null);
                                }}
                                className="w-full px-3 py-1.5 text-left text-[9px] font-black uppercase text-red-600 hover:bg-red-50 flex items-center gap-1.5"
                              >
                                <Trash2 className="w-3 h-3" /> Apagar para todos
                              </button>
                            )}
                          </div>
                        )}

                        {/* Text body */}
                        {msg.deletedForEveryone ? (
                          <p className="text-xs italic text-opacity-70 text-current uppercase font-bold tracking-wide">
                            🚫 Esta mensagem foi apagada.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {/* Attachment rendering */}
                            {msg.attachmentUrl && (
                              <div className="rounded overflow-hidden border border-black/10 max-w-sm">
                                {msg.attachmentType === 'image' ? (
                                  <img 
                                    src={msg.attachmentUrl} 
                                    alt={msg.attachmentName || 'Anexo'} 
                                    className="w-full max-h-48 object-cover cursor-pointer hover:opacity-90 transition"
                                    onClick={() => window.open(msg.attachmentUrl || undefined)}
                                  />
                                ) : (
                                  <div className="p-3 bg-black/5 flex items-center gap-2">
                                    <FileText className="w-8 h-8 text-blue-500 shrink-0" />
                                    <div className="min-w-0">
                                      <p className="text-[10px] font-black uppercase tracking-tight truncate text-current">{msg.attachmentName}</p>
                                      <a href="#" className="text-[8px] font-black uppercase tracking-wider underline hover:opacity-80">Descarregar ficheiro</a>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Main text message */}
                            {msg.text && <p className="text-xs font-medium leading-relaxed font-sans">{msg.text}</p>}
                          </div>
                        )}
                      </div>
                      
                      {/* Message Footer Time stamp & Read Ticks */}
                      <div className="flex items-center gap-1.5 mt-1 px-1">
                        <span className="text-[8px] text-slate-400 font-black uppercase tracking-wider">
                          {msg.timestamp}
                        </span>
                        
                        {/* Sent, Delivered, Read Ticks (only for me) */}
                        {isMe && !msg.deletedForEveryone && (
                          <span>
                            {msg.isRead ? (
                              <CheckCheck className="w-3 h-3 text-blue-500" />
                            ) : msg.isDelivered ? (
                              <CheckCheck className="w-3 h-3 text-slate-400" />
                            ) : (
                              <Check className="w-3 h-3 text-slate-400" />
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Upload/Attachment Pending display */}
            {uploadedFile && (
              <div className="px-6 py-2 border-t border-slate-100 bg-blue-50/40 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-500" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-700 truncate max-w-md">
                    Prestes a enviar: {uploadedFile.name} ({uploadedFile.type})
                  </span>
                </div>
                <button
                  onClick={() => setUploadedFile(null)}
                  className="p-1 hover:bg-slate-200 rounded text-slate-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* 3. Bottom Write Controls Input form */}
            <div className="border-t border-slate-200 bg-white p-4 relative z-10">
              
              {/* Floating Emoji drawer drawer */}
              {showEmojiDrawer && (
                <div className="absolute bottom-full left-4 mb-2 p-3 bg-white border border-slate-200 rounded shadow-xl flex gap-1.5 flex-wrap max-w-[280px] z-50">
                  {emojisList.map(emoji => (
                    <button
                      key={emoji}
                      onClick={() => insertEmoji(emoji)}
                      className="w-8 h-8 flex items-center justify-center text-lg hover:bg-slate-100 rounded transition"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}

              {/* Floating Attach Drawer Options menu */}
              {showAttachMenu && (
                <div className="absolute bottom-full left-16 mb-2 p-2 bg-white border border-slate-200 rounded shadow-xl flex flex-col gap-1 z-50">
                  <button
                    onClick={() => { fileInputRef.current?.click(); setShowAttachMenu(false); }}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 rounded text-left text-[10px] font-black uppercase tracking-wider text-slate-700"
                  >
                    <ImageIcon className="w-4 h-4 text-blue-500" /> Imagem / Foto
                  </button>
                  <button
                    onClick={() => { fileInputRef.current?.click(); setShowAttachMenu(false); }}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 rounded text-left text-[10px] font-black uppercase tracking-wider text-slate-700"
                  >
                    <FileText className="w-4 h-4 text-amber-500" /> Documento (PDF/Word)
                  </button>
                </div>
              )}

              {/* Progress bar simulated loader */}
              {uploadProgress !== null && (
                <div className="absolute inset-x-0 top-0 h-1 bg-slate-100">
                  <div 
                    className="h-full bg-blue-600 transition-all duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}

              {/* Secret hidden input file upload trigger */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
                accept="image/*,.pdf,.doc,.docx,.txt"
              />

              {/* Main controls form wrapper */}
              <form onSubmit={handleSend} className="flex items-center gap-3">
                {/* Emoji toggle action */}
                <button
                  type="button"
                  onClick={() => { setShowEmojiDrawer(!showEmojiDrawer); setShowAttachMenu(false); }}
                  className={`p-2 rounded hover:bg-slate-100 transition ${showEmojiDrawer ? 'text-blue-600 bg-blue-50' : 'text-slate-500'}`}
                  title="Inserir emoji"
                >
                  <Smile className="w-5 h-5" />
                </button>

                {/* File Attachment toggle action */}
                <button
                  type="button"
                  onClick={() => { setShowAttachMenu(!showAttachMenu); setShowEmojiDrawer(false); }}
                  className={`p-2 rounded hover:bg-slate-100 transition ${showAttachMenu ? 'text-blue-600 bg-blue-50' : 'text-slate-500'}`}
                  title="Anexar ficheiro"
                >
                  <Paperclip className="w-5 h-5" />
                </button>

                {/* Text string inputs field */}
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => {
                    setInputMessage(e.target.value);
                    // trigger typing simulation broadcast notifications
                    setTypingState(activePartner.id, e.target.value.length > 0);
                  }}
                  onBlur={() => setTypingState(activePartner.id, false)}
                  placeholder="Escreva a sua mensagem..."
                  className="flex-1 px-4 py-2.5 border border-slate-200 bg-slate-50 rounded text-xs font-bold uppercase tracking-wide focus:outline-none focus:border-blue-500 transition"
                  disabled={isBlockedByMe(activePartner.id)}
                />

                {/* Send Button */}
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-slate-950 hover:bg-slate-800 text-white rounded text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1 transition shrink-0"
                  disabled={isBlockedByMe(activePartner.id)}
                >
                  <Send className="w-3.5 h-3.5" /> Enviar
                </button>
              </form>
            </div>
          </>
        ) : (
          /* DEFAULT: Chat Box Not Selected state */
          <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100">
              <MessageSquare className="w-8 h-8 text-slate-400" />
            </div>
            <div>
              <h4 className="font-sans font-black uppercase text-sm tracking-tight text-slate-950">Selecione uma Conversa</h4>
              <p className="text-xs text-slate-500 max-w-sm font-bold uppercase mt-2">
                Escolha um dos seus contactos ligados na coluna lateral esquerda para iniciar ou continuar as suas conversas privadas em tempo real.
              </p>
            </div>
            <div className="p-4 bg-slate-100 border border-dashed border-slate-200 rounded max-w-xs text-[10px] text-slate-600 font-bold uppercase text-left flex gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" />
              <span>
                <strong>Demonstração Angola Cast:</strong> As nossas contas seed respondem automaticamente às suas mensagens, simulando o comportamento real de digitação e leitura em milissegundos!
              </span>
            </div>
          </div>
        )}
      </section>

      {/* ABUSE REPORTING MODAL SYSTEM */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h4 className="text-sm font-black uppercase tracking-tight text-slate-950 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-500" />
                Denunciar Abuso Profissional
              </h4>
              <button onClick={() => setShowReportModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-1">Motivo da Denúncia</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded text-xs font-bold uppercase"
                >
                  <option value="Spam">Spam ou Mensagens Repetidas</option>
                  <option value="Assédio">Comportamento Ofensivo ou Assédio</option>
                  <option value="Fraude">Esquemas Fraudulentos ou Falsidade</option>
                  <option value="Inadequado">Linguagem ou Conteúdo Inadequado</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-1">Detalhes Adicionais</label>
                <textarea
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Por favor, forneça mais informações que ajudem a nossa equipa a tomar medidas adequadas..."
                  className="w-full p-2 border border-slate-200 rounded text-xs font-bold uppercase h-24 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowReportModal(null)}
                className="px-4 py-2 border border-slate-200 text-slate-700 text-[10px] font-black uppercase tracking-wider rounded"
              >
                Cancelar
              </button>
              <button
                onClick={handleReportSubmit}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-[10px] font-black uppercase tracking-wider rounded"
              >
                Submeter Queixa
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// Custom chevron down icon component
function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      fill="none" 
      viewBox="0 0 24 24" 
      strokeWidth={2.5} 
      stroke="currentColor" 
      className={className}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
  );
}
