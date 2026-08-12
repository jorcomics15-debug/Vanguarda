'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { User, ContactConnection } from '@/lib/types';
import { 
  Search, MapPin, Users, Building, MessageSquare, UserCheck, 
  UserPlus, UserX, ShieldAlert, X, Sparkles, CheckCircle2, 
  Briefcase, FileText, ChevronLeft, Award, Languages, Ruler, Clock, DollarSign
} from 'lucide-react';

export default function GlobalSearchView() {
  const { 
    users, 
    activeUser, 
    connections, 
    blockedUsers, 
    portfolioItems, 
    castings,
    followers,
    followUser,
    unfollowUser,
    sendConnectionRequest, 
    acceptConnectionRequest, 
    rejectConnectionRequest, 
    removeConnection, 
    blockUser, 
    unblockUser, 
    reportAbuse, 
    setView, 
    setSelectedChatUserId
  } = useAppStore();

  // Selected Profile ID state
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);

  // Follow modal states
  const [showFollowsModal, setShowFollowsModal] = useState(false);
  const [modalType, setModalType] = useState<'followers' | 'following'>('followers');

  // Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'talent' | 'producer'>('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Report modal states
  const [showReportModal, setShowReportModal] = useState<string | null>(null); // userId of reported
  const [reportReason, setReportReason] = useState('Spam');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSuccess, setReportSuccess] = useState(false);

  // Get active connection status helper
  const getConnectionStatus = (userId: string) => {
    if (!activeUser) return 'none';
    
    // Check block
    const isBlocked = blockedUsers.some(b => b.blockerId === activeUser.id && b.blockedId === userId);
    if (isBlocked) return 'blocked';

    const conn = connections.find(c => 
      (c.senderId === activeUser.id && c.receiverId === userId) ||
      (c.senderId === userId && c.receiverId === activeUser.id)
    );

    if (!conn) return 'none';
    if (conn.status === 'accepted') return 'accepted';
    if (conn.status === 'pending') {
      return conn.senderId === activeUser.id ? 'sent' : 'received';
    }
    return 'none';
  };

  const getConnectionRequest = (userId: string) => {
    if (!activeUser) return null;
    return connections.find(c => 
      (c.senderId === activeUser.id && c.receiverId === userId) ||
      (c.senderId === userId && c.receiverId === activeUser.id)
    );
  };

  // Perform search
  const filteredUsers = users.filter(u => {
    // Do not show myself in search results
    if (activeUser && u.id === activeUser.id) return false;

    // Name / artistic name (username) / bio / company description
    const matchSearch = 
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.bio && u.bio.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (u.companyDescription && u.companyDescription.toLowerCase().includes(searchTerm.toLowerCase()));

    // Role filter
    const matchRole = roleFilter === 'all' || u.role === roleFilter;

    // Location filter
    const matchLocation = !locationFilter || (u.city && u.city.toLowerCase().includes(locationFilter.toLowerCase()));

    // Category / profession filter
    const matchCategory = !categoryFilter || (u.category && u.category.toLowerCase().includes(categoryFilter.toLowerCase()));

    return matchSearch && matchRole && matchLocation && matchCategory;
  });

  const handleOpenChat = (userId: string) => {
    setSelectedChatUserId(userId);
    setView('mensagens');
  };

  const handleReportSubmit = () => {
    if (!activeUser || !showReportModal) return;
    reportAbuse(showReportModal, reportReason, reportDetails);
    setReportSuccess(true);
    setReportDetails('');
    setTimeout(() => {
      setShowReportModal(null);
      setReportSuccess(false);
    }, 2000);
  };

  // RENDER SINGLE PROFILE VIEW
  if (selectedProfileId) {
    const profile = users.find(u => u.id === selectedProfileId);
    if (!profile) return null;

    const connStatus = getConnectionStatus(profile.id);
    const connRequest = getConnectionRequest(profile.id);
    const isProfileBlocked = blockedUsers.some(b => b.blockerId === activeUser?.id && b.blockedId === profile.id);

    // Filter portfolio or castings
    const userPortfolio = portfolioItems.filter(item => item.talentId === profile.id);
    const companyCastings = castings.filter(c => c.publisherId === profile.id);

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Navigation back header */}
        <button 
          onClick={() => setSelectedProfileId(null)}
          className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded text-[10px] font-black uppercase tracking-wider text-slate-800 hover:bg-slate-50 transition"
        >
          <ChevronLeft className="w-4 h-4" />
          Voltar para a pesquisa global
        </button>

        {/* Profile Card Conforming to Bold Typography layout */}
        <section className="bg-white border border-slate-200 rounded overflow-hidden shadow-sm relative">
          
          {/* Header Banner Background */}
          <div className="h-44 bg-gradient-to-r from-slate-900 to-slate-800 relative">
            <div className="absolute inset-0 bg-black/30" />
            <div className="absolute inset-0 bg-[radial-gradient(#F5B814_1px,transparent_1px)] [background-size:24px_24px] opacity-10" />
          </div>

          <div className="px-6 pb-6 pt-2 relative flex flex-col md:flex-row items-start gap-6">
            
            {/* Avatar Frame */}
            <div className="w-24 h-24 rounded bg-slate-100 border-4 border-white shadow-md overflow-hidden relative shrink-0 -mt-12 uppercase font-sans font-black text-3xl text-slate-500 flex items-center justify-center">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover animate-fade-in" />
              ) : (
                profile.name.slice(0, 2)
              )}
            </div>

            {/* Profile primary fields */}
            <div className="flex-1 min-w-0 space-y-2 mt-2 md:mt-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-black text-slate-950 uppercase tracking-tight">{profile.name}</h2>
                <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-600 rounded text-[9px] font-black uppercase tracking-wider">
                  {profile.role === 'talent' ? (profile.category || 'Talento') : 'Produtora'}
                </span>
                {profile.rating && profile.rating > 0 && (
                  <span className="flex items-center gap-0.5 px-2 py-0.5 bg-blue-50 text-blue-700 text-[9px] font-black uppercase tracking-wider rounded border border-blue-100">
                    ★ {profile.rating}
                  </span>
                )}
              </div>

              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">@{profile.username}</p>

              {(() => {
                const profileFollowers = followers.filter(f => f.followingId === profile.id);
                const profileFollowersCount = profileFollowers.length;
                const profileFollowing = followers.filter(f => f.followerId === profile.id);
                const profileFollowingCount = profileFollowing.length;

                return (
                  <div className="flex flex-wrap items-center gap-4 text-[10px] font-black uppercase tracking-wider">
                    <span className="flex items-center gap-1 text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-slate-300" />
                      {profile.city || 'Luanda'}, Angola
                    </span>
                    
                    <button 
                      onClick={() => { setModalType('followers'); setShowFollowsModal(true); }}
                      className="flex items-center gap-1 text-blue-600 hover:text-blue-800 transition font-black"
                      title="Clique para ver os seguidores"
                    >
                      <Users className="w-3.5 h-3.5" />
                      {profileFollowersCount} {profileFollowersCount === 1 ? 'Seguidor' : 'Seguidores'}
                    </button>

                    <button 
                      onClick={() => { setModalType('following'); setShowFollowsModal(true); }}
                      className="flex items-center gap-1 text-slate-600 hover:text-slate-800 transition font-black"
                      title="Clique para ver quem este perfil segue"
                    >
                      <Users className="w-3.5 h-3.5" />
                      {profileFollowingCount} A Seguir
                    </button>

                    {profile.projects !== undefined && profile.projects > 0 && (
                      <span className="flex items-center gap-1 text-slate-400">
                        <Briefcase className="w-3.5 h-3.5 text-slate-300" />
                        {profile.projects} Projetos
                      </span>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* CONNECTION AND MODERATION ACTION BUTTONS */}
            <div className="flex flex-col gap-2 shrink-0 w-full md:w-auto mt-4 md:mt-0">
              
              {/* TALENT-TO-TALENT FRIENDSHIP ENGINE */}
              {activeUser?.role === 'talent' && profile.role === 'talent' && (
                <div className="flex flex-col gap-2">
                  {connStatus === 'none' && (
                    <button
                      onClick={() => sendConnectionRequest(profile.id)}
                      className="w-full px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white rounded text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Adicionar Amigo
                    </button>
                  )}

                  {connStatus === 'sent' && (
                    <div className="flex flex-col gap-1">
                      <span className="px-3 py-1.5 bg-blue-50 text-blue-700 text-center rounded text-[9px] font-black uppercase tracking-wider border border-blue-150">
                        Pedido Enviado
                      </span>
                      <button
                        onClick={() => removeConnection(profile.id)}
                        className="w-full px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition border border-slate-200"
                      >
                        Cancelar Pedido
                      </button>
                    </div>
                  )}

                  {connStatus === 'received' && connRequest && (
                    <div className="flex flex-col gap-1.5">
                      <span className="px-3 py-1 bg-amber-50 text-amber-700 text-center rounded text-[9px] font-black uppercase tracking-wider border border-amber-150 animate-pulse">
                        Recebeu um pedido!
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => acceptConnectionRequest(connRequest.id)}
                          className="flex-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1 transition"
                        >
                          Aceitar
                        </button>
                        <button
                          onClick={() => rejectConnectionRequest(connRequest.id)}
                          className="flex-1 px-3 py-1.5 bg-slate-200 hover:bg-slate-350 text-slate-700 rounded text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1 transition border border-slate-300"
                        >
                          Recusar
                        </button>
                      </div>
                    </div>
                  )}

                  {connStatus === 'accepted' && (
                    <div className="flex flex-col gap-1.5">
                      <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 text-center rounded text-[9px] font-black uppercase tracking-wider border border-emerald-150 flex items-center justify-center gap-1">
                        <UserCheck className="w-3.5 h-3.5" /> Amigo Conectado
                      </span>
                      <button
                        onClick={() => handleOpenChat(profile.id)}
                        className="w-full px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white rounded text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Conversar no Chat
                      </button>
                      <button
                        onClick={() => removeConnection(profile.id)}
                        className="w-full px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-red-600 rounded text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1 transition border border-slate-200"
                      >
                        Remover Amizade
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TALENT-TO-PRODUCER CHAT INITIATIVE */}
              {(activeUser?.role !== profile.role) && (
                <button
                  onClick={() => handleOpenChat(profile.id)}
                  className="w-full px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white rounded text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Mensagem de Negócio
                </button>
              )}

              {/* FOLLOW / UNFOLLOW TOGGLE BUTTON */}
              {activeUser && activeUser.id !== profile.id && (() => {
                const isCurrentlyFollowing = followers.some(f => f.followerId === activeUser.id && f.followingId === profile.id);
                return (
                  <button
                    onClick={() => isCurrentlyFollowing ? unfollowUser(profile.id) : followUser(profile.id)}
                    className={`w-full px-4 py-2 rounded text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition ${
                      isCurrentlyFollowing 
                        ? 'bg-slate-100 hover:bg-slate-250 text-slate-700 border border-slate-200 hover:border-slate-300' 
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {isCurrentlyFollowing ? 'Deixar de Seguir' : 'Seguir Perfil'}
                  </button>
                );
              })()}

              {/* BLOCKING AND REPORTING CONTROLS */}
              {!isProfileBlocked ? (
                <div className="flex gap-1">
                  <button
                    onClick={() => blockUser(profile.id)}
                    className="flex-1 px-3 py-1.5 bg-slate-150 hover:bg-slate-200 text-slate-700 hover:bg-red-50 hover:text-red-700 rounded text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1 transition border border-slate-200"
                  >
                    <UserX className="w-3 h-3" /> Bloquear
                  </button>
                  <button
                    onClick={() => { setShowReportModal(profile.id); setReportDetails(''); }}
                    className="flex-1 px-3 py-1.5 bg-slate-150 hover:bg-slate-200 text-slate-700 hover:bg-red-50 hover:text-red-700 rounded text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1 transition border border-slate-200"
                  >
                    <ShieldAlert className="w-3 h-3" /> Denunciar
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  <span className="px-3 py-1.5 bg-red-50 text-red-700 text-center rounded text-[9px] font-black uppercase tracking-wider border border-red-150">
                    Utilizador Bloqueado
                  </span>
                  <button
                    onClick={() => unblockUser(profile.id)}
                    className="w-full px-4 py-1.5 bg-slate-950 hover:bg-slate-800 text-white rounded text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1 transition"
                  >
                    Desbloquear
                  </button>
                </div>
              )}

            </div>
          </div>
        </section>

        {/* PROFILE BODY DETAILS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Column Left: Specific Metadata cards */}
          <div className="space-y-6">
            {profile.role === 'talent' ? (
              <div className="bg-white border border-slate-200 rounded p-5 space-y-4 shadow-sm">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400">Dados Físicos & Trabalho</h4>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5 text-xs">
                    <Ruler className="w-4 h-4 text-slate-400 shrink-0" />
                    <div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase leading-none">Altura</p>
                      <p className="font-sans font-bold text-slate-900 mt-0.5">{profile.height || 'Não especificada'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 text-xs">
                    <Languages className="w-4 h-4 text-slate-400 shrink-0" />
                    <div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase leading-none">Idiomas</p>
                      <p className="font-sans font-bold text-slate-900 mt-0.5">{profile.languages || 'Português'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 text-xs">
                    <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                    <div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase leading-none">Disponibilidade</p>
                      <p className="font-sans font-bold text-slate-900 mt-0.5">{profile.availability || 'Imediata'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 text-xs">
                    <DollarSign className="w-4 h-4 text-slate-400 shrink-0" />
                    <div>
                      <p className="text-[9px] text-slate-400 font-bold uppercase leading-none">Previsão Cachet</p>
                      <p className="font-sans font-bold text-slate-900 mt-0.5">{profile.cachet || 'Sob consulta'}</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded p-5 space-y-4 shadow-sm">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400">Informações Corporativas</h4>
                <div className="space-y-2.5">
                  <div className="text-xs">
                    <span className="text-[9px] text-slate-400 font-black uppercase block">Cidade Sede</span>
                    <span className="font-sans font-bold text-slate-900">{profile.city || 'Luanda'}, Angola</span>
                  </div>
                  <div className="text-xs">
                    <span className="text-[9px] text-slate-400 font-black uppercase block">E-mail Corporativo</span>
                    <span className="font-sans font-bold text-blue-600 truncate block">{profile.email}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Column Middle & Right: Biography or Portfolio/Casting List */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Biography details card */}
            <div className="bg-white border border-slate-200 rounded p-6 shadow-sm space-y-3">
              <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                {profile.role === 'talent' ? 'Biografia Profissional' : 'Sobre a Produtora'}
              </h4>
              <p className="text-xs font-medium font-sans leading-relaxed text-slate-700 whitespace-pre-wrap">
                {profile.role === 'talent' 
                  ? (profile.bio || 'Sem biografia registada neste perfil.') 
                  : (profile.companyDescription || 'Sem descrição registada neste perfil.')
                }
              </p>
            </div>

            {/* Portfolio Grid for Talent */}
            {profile.role === 'talent' && (
              <div className="bg-white border border-slate-200 rounded p-6 shadow-sm space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400">Portfólio & Amostras de Trabalho</h4>
                
                {userPortfolio.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-xs font-bold uppercase tracking-wider border border-dashed border-slate-200 rounded">
                    Nenhuma peça de portfólio disponível para visualização.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {userPortfolio.map(item => (
                      <div key={item.id} className="border border-slate-200 rounded p-3 space-y-2 hover:border-blue-400 transition">
                        <div className="h-28 bg-slate-100 rounded overflow-hidden flex items-center justify-center relative">
                          {item.mediaType === 'image' ? (
                            <img src={item.mediaUrl} alt={item.title} className="w-full h-full object-cover" />
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-1.5">
                              <span className="px-2 py-1 bg-red-600 text-white text-[8px] font-black uppercase rounded tracking-widest">VÍDEO</span>
                              <span className="text-[9px] text-slate-400 font-bold uppercase">{item.duration} MIN</span>
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400 font-black uppercase tracking-wider leading-none">{item.category}</p>
                          <h5 className="font-sans font-bold text-xs text-slate-900 mt-1 truncate">{item.title}</h5>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Castings Published by Company */}
            {profile.role === 'producer' && (
              <div className="bg-white border border-slate-200 rounded p-6 shadow-sm space-y-4">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-400 font-display">Castings Ativos Publicados</h4>
                
                {companyCastings.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 text-xs font-bold uppercase tracking-wider border border-dashed border-slate-200 rounded">
                    Nenhum casting ativo publicado de momento.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {companyCastings.map(c => (
                      <div key={c.id} className="p-4 border border-slate-200 rounded hover:border-blue-400 transition flex justify-between items-center gap-4">
                        <div className="space-y-1">
                          <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[8px] font-black uppercase tracking-widest rounded border border-blue-100">
                            {c.category}
                          </span>
                          <h5 className="font-display font-black text-sm text-slate-950 mt-1">{c.title}</h5>
                          <p className="text-[10px] text-slate-400 font-black uppercase tracking-wider">
                            {c.location} | Cachet: {c.cachet}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setView('castings');
                            // In real App, would set active casting detail ID
                          }}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-black uppercase tracking-wider rounded shrink-0"
                        >
                          Ver Detalhes
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        {/* PUBLIC ABUSE REPORTING MODAL */}
        {showReportModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded max-w-md w-full p-6 space-y-4 shadow-xl">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h4 className="text-sm font-black uppercase tracking-tight text-slate-950 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-500" />
                  Denunciar Utilizador
                </h4>
                <button onClick={() => setShowReportModal(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {reportSuccess ? (
                <div className="py-6 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h5 className="text-xs font-black uppercase text-slate-950">Denúncia Submetida!</h5>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">A nossa equipa irá analisar os detalhes nas próximas 24 horas.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-1">Motivo da Denúncia</label>
                    <select
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="w-full p-2 border border-slate-200 rounded text-xs font-bold uppercase"
                    >
                      <option value="Spam">Spam ou Comportamento Repetido</option>
                      <option value="Assédio">Assédio ou Mensagens Ofensivas</option>
                      <option value="Fraude">Perfil Falso ou Fraude Profissional</option>
                      <option value="Inadequado">Linguagem ou Conteúdo Inadequado</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-1">Detalhes Adicionais</label>
                    <textarea
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                      placeholder="Por favor, relate de forma factual o incidente ou comportamento abusivo..."
                      className="w-full p-2 border border-slate-200 rounded text-xs font-bold uppercase h-24 focus:outline-none focus:border-blue-500"
                      required
                    />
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
                      Submeter
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* FOLLOWERS / FOLLOWING LISTS MODAL */}
        {showFollowsModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded max-w-md w-full p-6 space-y-4 shadow-xl flex flex-col max-h-[480px]">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 shrink-0">
                <h4 className="text-sm font-black uppercase tracking-tight text-slate-950 flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-500" />
                  {modalType === 'followers' ? 'Seguidores' : 'Contas que Segue'}
                </h4>
                <button onClick={() => setShowFollowsModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3 min-h-[200px] pr-1">
                {(() => {
                  const targetIds = modalType === 'followers' 
                    ? followers.filter(f => f.followingId === profile.id).map(f => f.followerId)
                    : followers.filter(f => f.followerId === profile.id).map(f => f.followingId);

                  const matchedUsers = users.filter(u => targetIds.includes(u.id));

                  if (matchedUsers.length === 0) {
                    return (
                      <div className="text-center py-12 text-slate-400 text-xs font-bold uppercase tracking-wider">
                        Nenhum utilizador encontrado nesta lista.
                      </div>
                    );
                  }

                  return matchedUsers.map(u => {
                    const isUserFollowing = followers.some(f => f.followerId === activeUser?.id && f.followingId === u.id);
                    return (
                      <div key={u.id} className="flex items-center justify-between p-3 border border-slate-100 rounded hover:border-slate-200 transition">
                        <div 
                          className="flex items-center gap-3 cursor-pointer"
                          onClick={() => {
                            setSelectedProfileId(u.id);
                            setShowFollowsModal(false);
                          }}
                        >
                          <div className="w-10 h-10 rounded bg-slate-50 border border-slate-200 overflow-hidden flex items-center justify-center font-sans font-black text-slate-500 text-sm uppercase shrink-0">
                            {u.avatar ? (
                              <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                            ) : (
                              u.name.slice(0, 2)
                            )}
                          </div>
                          <div className="min-w-0">
                            <h5 className="text-xs font-bold text-slate-950 truncate">{u.name}</h5>
                            <span className="text-[9px] text-slate-400 font-bold uppercase block mt-0.5">
                              {u.role === 'talent' ? (u.category || 'Talento') : 'Produtora'}
                            </span>
                          </div>
                        </div>

                        {activeUser && activeUser.id !== u.id && (
                          <button
                            onClick={() => isUserFollowing ? unfollowUser(u.id) : followUser(u.id)}
                            className={`px-3 py-1.5 rounded text-[9px] font-black uppercase tracking-wider shrink-0 transition ${
                              isUserFollowing 
                                ? 'bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200' 
                                : 'bg-slate-950 hover:bg-slate-800 text-white'
                            }`}
                          >
                            {isUserFollowing ? 'A Seguir' : 'Seguir'}
                          </button>
                        )}
                      </div>
                    );
                  });
                })()}
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100 shrink-0">
                <button
                  onClick={() => setShowFollowsModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-black uppercase tracking-wider rounded"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    );
  }

  // DEFAULT VIEW: LIST AND SEARCH WORKSPACE
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Title Header Card */}
      <div className="bg-white p-5 rounded border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-sans text-xl font-black text-slate-950 uppercase tracking-tight leading-none">Pesquisa Global</h2>
          <p className="text-[10px] text-slate-500 font-black uppercase tracking-wider mt-1.5">
            Encontre artistas, talentos, produtores e empresas registadas no Vanguarda Cast.
          </p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded border border-slate-200 shrink-0">
          <button
            onClick={() => setRoleFilter('all')}
            className={`px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded transition-colors ${roleFilter === 'all' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Todos
          </button>
          <button
            onClick={() => setRoleFilter('talent')}
            className={`px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded transition-colors ${roleFilter === 'talent' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Artistas
          </button>
          <button
            onClick={() => setRoleFilter('producer')}
            className={`px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded transition-colors ${roleFilter === 'producer' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
          >
            Empresas
          </button>
        </div>
      </div>

      {/* SEARCH FILTERS FRAME */}
      <div className="bg-white p-5 rounded border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Name / Artistic Name text filter */}
        <div className="relative">
          <label className="text-[8px] font-black uppercase tracking-wider text-slate-400 block mb-1">Nome / Nome Artístico</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ex: Kieza, Yuri, Kilandu..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-50 rounded text-xs font-bold uppercase tracking-wide focus:outline-none focus:border-blue-500 focus:bg-white transition"
            />
          </div>
        </div>

        {/* Location filter */}
        <div>
          <label className="text-[8px] font-black uppercase tracking-wider text-slate-400 block mb-1">Localização (Cidade)</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              placeholder="ex: Luanda, Benguela, Cabinda..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-50 rounded text-xs font-bold uppercase tracking-wide focus:outline-none focus:border-blue-500 focus:bg-white transition"
            />
          </div>
        </div>

        {/* Category / Profession filter */}
        <div>
          <label className="text-[8px] font-black uppercase tracking-wider text-slate-400 block mb-1">Categoria / Profissão</label>
          <div className="relative">
            <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              placeholder="ex: Atriz, Modelo, Apresentadora..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 bg-slate-50 rounded text-xs font-bold uppercase tracking-wide focus:outline-none focus:border-blue-500 focus:bg-white transition"
            />
          </div>
        </div>

      </div>

      {/* DYNAMIC RESULTS LIST */}
      {filteredUsers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded p-12 text-center text-slate-400 text-xs font-black uppercase tracking-widest">
          Nenhum resultado correspondente aos filtros de pesquisa.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4" id="global-search-results">
          {filteredUsers.map((user) => {
            const status = getConnectionStatus(user.id);
            return (
              <div 
                key={user.id} 
                onClick={() => setSelectedProfileId(user.id)}
                className="bg-white border border-slate-200 rounded p-5 shadow-sm hover:border-blue-500 hover:shadow-md transition cursor-pointer flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Avatar & Core Metadata row */}
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded bg-slate-50 border border-slate-200 overflow-hidden flex items-center justify-center font-sans font-black text-slate-500 text-lg uppercase shrink-0">
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        user.name.slice(0, 2)
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-sans font-black text-xs text-slate-950 uppercase tracking-wide truncate">{user.name}</h4>
                      <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">@{user.username}</p>
                    </div>
                  </div>

                  {/* Badges details */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[8px] font-black uppercase rounded tracking-wider border border-slate-200 leading-none">
                      {user.role === 'talent' ? (user.category || 'Talento') : 'Produtora'}
                    </span>
                    <span className="px-1.5 py-0.5 bg-slate-50 text-slate-400 text-[8px] font-black uppercase rounded tracking-wider leading-none flex items-center gap-0.5">
                      <MapPin className="w-2.5 h-2.5 text-slate-300" />
                      {user.city || 'Luanda'}
                    </span>
                  </div>

                  {/* Bio brief excerpt */}
                  <p className="text-[10px] text-slate-500 font-sans font-medium line-clamp-2 leading-relaxed">
                    {user.role === 'talent' ? user.bio : user.companyDescription}
                  </p>
                </div>

                {/* Footer status label */}
                <div className="pt-3 border-t border-slate-100 flex justify-between items-center gap-2">
                  <span className="text-[8px] text-slate-400 font-black uppercase tracking-wider">
                    {user.followers || 0} Seguidores
                  </span>

                  {/* Status indicator pill */}
                  {user.role === 'talent' && activeUser?.role === 'talent' && (
                    <span className={`px-2 py-0.5 text-[8px] font-black uppercase tracking-wider rounded ${
                      status === 'accepted' ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' :
                      status === 'sent' ? 'bg-blue-50 text-blue-700 border border-blue-150' :
                      status === 'received' ? 'bg-amber-50 text-amber-700 border border-amber-150' :
                      status === 'blocked' ? 'bg-red-50 text-red-700 border border-red-150' :
                      'bg-slate-50 text-slate-400 border border-slate-150'
                    }`}>
                      {status === 'accepted' ? 'Amigos' :
                       status === 'sent' ? 'Pendente' :
                       status === 'received' ? 'Pedido Recebido' :
                       status === 'blocked' ? 'Bloqueado' :
                       'Sem Ligação'}
                    </span>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
