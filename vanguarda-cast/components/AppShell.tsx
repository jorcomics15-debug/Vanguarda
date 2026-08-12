'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  Home, User, Image, Compass, Video, MessageSquare, 
  Calendar, BarChart, Settings, LogOut, Search, Bell, 
  Menu, X, Building, PlusSquare, Users, Sparkles, AlertCircle,
  Check, Trash2, Heart, Award, UserCheck, Inbox
} from 'lucide-react';

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const { 
    activeUser, logout, activeView, setView, signup, 
    setSelectedCastingId, setSelectedChatUserId,
    notifications, markNotificationAsRead, markAllNotificationsAsRead,
    deleteNotification, clearAllNotifications
  } = useAppStore();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  if (!activeUser) return null;

  // Sidebar link schemas
  const talentMenu = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'pesquisa', label: 'Pesquisa Global', icon: Search },
    { id: 'perfil', label: 'Perfil', icon: User },
    { id: 'feed', label: 'Feed', icon: Compass },
    { id: 'portfolio', label: 'Portfólio', icon: Image },
    { id: 'castings', label: 'Castings', icon: Compass },
    { id: 'audicoes', label: 'Audições Online', icon: Video },
    { id: 'mensagens', label: 'Mensagens', icon: MessageSquare },
    { id: 'agenda', label: 'Agenda', icon: Calendar },
    { id: 'estatisticas', label: 'Estatísticas', icon: BarChart },
  ];

  const producerMenu = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'pesquisa', label: 'Pesquisa Global', icon: Search },
    { id: 'perfil-empresa', label: 'Perfil da Empresa', icon: Building },
    { id: 'publicar-casting', label: 'Publicar Casting', icon: PlusSquare },
    { id: 'candidaturas', label: 'Candidaturas', icon: Users },
    { id: 'banco-talentos', label: 'Banco de Talentos', icon: Sparkles },
    { id: 'mensagens', label: 'Mensagens', icon: MessageSquare },
    { id: 'agenda', label: 'Agenda', icon: Calendar },
    { id: 'relatorios', label: 'Relatórios', icon: BarChart },
  ];

  const menuItems = activeUser.role === 'talent' ? talentMenu : producerMenu;

  // Temporary developer tool: allow role swapping to explore all pages easily!
  const toggleRoleSimulated = () => {
    // Modify active user role in local storage
    if (typeof window !== 'undefined') {
      const updatedUser = { ...activeUser, role: activeUser.role === 'talent' ? 'producer' as const : 'talent' as const };
      localStorage.setItem('vanguarda_session', JSON.stringify(updatedUser));
      
      const storedUsers = localStorage.getItem('vanguarda_users');
      if (storedUsers) {
        const parsed = JSON.parse(storedUsers);
        const nextUsers = parsed.map((u: any) => u.id === activeUser.id ? { ...u, role: updatedUser.role } : u);
        localStorage.setItem('vanguarda_users', JSON.stringify(nextUsers));
      }
      
      // Reload page to refresh context
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      
      {/* Mobile Sidebar overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Dark theme conforming to Bold Typography theme */}
      <aside 
        id="sidebar"
        className={`fixed md:sticky top-0 left-0 bottom-0 w-64 bg-slate-950 text-white z-50 flex flex-col justify-between p-6 border-r border-slate-900 transform transition-transform duration-300 md:transform-none ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="space-y-10">
          {/* Sidebar Brand Header */}
          <div className="flex items-center justify-between">
            <span className="font-sans text-2xl font-black tracking-tighter uppercase leading-none text-white">
              VANGUARDA<br/><span className="text-blue-500">_CAST</span>
            </span>
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="md:hidden text-slate-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-2" id="sidebar-nav">
            {menuItems.map((item) => {
              // Highlight active menu
              const isSelected = activeView === item.id || 
                (item.id === 'candidaturas' && activeView === 'talent-applications') ||
                (item.id === 'castings' && activeView === 'casting-detail');
              
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setView(item.id);
                    setSelectedCastingId(null);
                    setSelectedChatUserId(null);
                    setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center px-4 py-3 rounded text-xs font-bold uppercase tracking-wide transition duration-200 group text-left ${
                    isSelected 
                      ? 'bg-white/10 text-white' 
                      : 'hover:bg-white/5 hover:text-white text-slate-400'
                  }`}
                >
                  <div className={`w-2 h-2 rounded-full mr-3 shrink-0 transition-all ${isSelected ? 'bg-blue-500 scale-110' : 'bg-slate-700 group-hover:bg-slate-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>


      </aside>

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        
        {/* Header conforming to Design (Light, high contrast, clean) */}
        <header className="sticky top-0 bg-white border-b border-slate-200 z-30 h-20 px-8 flex items-center justify-between select-none">
          
          {/* Header left: Mobile menu toggle or navigation crumb */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition"
            >
              <Menu className="w-6 h-6" />
            </button>
            
            <div className="flex flex-col">
              <span className="text-[9px] font-black uppercase text-slate-400 tracking-[0.25em] leading-none mb-1">
                {activeUser.role === 'talent' ? 'ÁREA DE TALENTO' : 'ÁREA DE PRODUÇÃO'}
              </span>
              <h1 className="text-2xl font-black uppercase tracking-tight text-slate-950 leading-none">
                {activeView.replace('-', ' ')}
              </h1>
            </div>
          </div>

          {/* Header right: Actions, Notifications, Profile dropdown */}
          <div className="flex items-center gap-4">

            {/* Notification bell */}
            <div className="relative">
              {(() => {
                const userNotifications = notifications.filter(n => n.userId === activeUser.id);
                const unreadNotifications = userNotifications.filter(n => !n.isRead);
                const unreadCount = unreadNotifications.length;
                const sortedNotifications = [...userNotifications].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

                const getNotificationIcon = (type: string) => {
                  switch (type) {
                    case 'friend_request':
                      return <Users className="w-3.5 h-3.5 text-blue-600" />;
                    case 'friend_accept':
                      return <UserCheck className="w-3.5 h-3.5 text-emerald-600" />;
                    case 'message':
                    case 'new_chat':
                      return <MessageSquare className="w-3.5 h-3.5 text-sky-600" />;
                    case 'follower':
                      return <Sparkles className="w-3.5 h-3.5 text-purple-600" />;
                    case 'like':
                      return <Heart className="w-3.5 h-3.5 text-rose-600" fill="currentColor" />;
                    case 'apply':
                      return <Award className="w-3.5 h-3.5 text-amber-600" />;
                    default:
                      return <Bell className="w-3.5 h-3.5 text-slate-500" />;
                  }
                };

                const getNotificationBg = (type: string) => {
                  switch (type) {
                    case 'friend_request': return 'bg-blue-50 border-blue-100';
                    case 'friend_accept': return 'bg-emerald-50 border-emerald-100';
                    case 'message':
                    case 'new_chat': return 'bg-sky-50 border-sky-100';
                    case 'follower': return 'bg-purple-50 border-purple-100';
                    case 'like': return 'bg-rose-50 border-rose-100';
                    case 'apply': return 'bg-amber-50 border-amber-100';
                    default: return 'bg-slate-50 border-slate-100';
                  }
                };

                const formatRelativeTime = (isoString: string) => {
                  try {
                    const date = new Date(isoString);
                    const now = new Date();
                    const diffMs = now.getTime() - date.getTime();
                    const diffMins = Math.floor(diffMs / 60000);
                    const diffHours = Math.floor(diffMins / 60);
                    
                    if (diffMins < 1) return 'Agora mesmo';
                    if (diffMins < 60) return `Há ${diffMins} min`;
                    if (diffHours < 24) return `Há ${diffHours}h`;
                    return date.toLocaleDateString('pt-PT', { day: '2-digit', month: 'short' });
                  } catch (err) {
                    return 'Algum tempo atrás';
                  }
                };

                const handleNotificationClick = (n: any) => {
                  markNotificationAsRead(n.id);
                  setIsNotificationsOpen(false);
                  
                  if (n.type === 'message' || n.type === 'new_chat') {
                    setSelectedChatUserId(n.senderId);
                    setView('mensagens');
                  } else if (n.type === 'friend_request' || n.type === 'friend_accept' || n.type === 'friend_reject') {
                    setView('pesquisa');
                  } else if (n.type === 'follower') {
                    setView('pesquisa');
                  } else if (n.type === 'apply') {
                    if (activeUser.role === 'producer') {
                      setView('candidaturas');
                    } else {
                      setView('audicoes');
                    }
                  } else if (n.type === 'like') {
                    setView('feed');
                  } else {
                    setView('dashboard');
                  }
                };

                return (
                  <>
                    <button 
                      onClick={() => { setIsNotificationsOpen(!isNotificationsOpen); setIsUserDropdownOpen(false); }}
                      className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition relative"
                    >
                      <Bell className="w-5 h-5" />
                      {unreadCount > 0 && (
                        <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-blue-600 text-white font-black text-[9px] rounded-full flex items-center justify-center animate-pulse">
                          {unreadCount}
                        </span>
                      )}
                    </button>

                    {isNotificationsOpen && (
                      <div className="absolute right-0 mt-2 w-96 bg-white border border-slate-200 rounded shadow-xl z-50 flex flex-col max-h-[480px]">
                        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-sans font-black text-xs text-slate-950 uppercase tracking-wider">
                              Notificações
                            </span>
                            {unreadCount > 0 && (
                              <span className="bg-blue-100 text-blue-700 font-bold text-[10px] px-1.5 py-0.5 rounded">
                                {unreadCount} novas
                              </span>
                            )}
                          </div>
                          
                          <div className="flex gap-2">
                            {unreadCount > 0 && (
                              <button 
                                onClick={markAllNotificationsAsRead}
                                className="text-[9px] font-black uppercase text-blue-600 hover:text-blue-800 tracking-wide"
                              >
                                Marcar lidas
                              </button>
                            )}
                            {userNotifications.length > 0 && (
                              <button 
                                onClick={clearAllNotifications}
                                className="text-[9px] font-black uppercase text-slate-400 hover:text-red-500 tracking-wide border-l border-slate-200 pl-2"
                              >
                                Limpar
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[360px]">
                          {sortedNotifications.length > 0 ? (
                            sortedNotifications.map((n) => (
                              <div 
                                key={n.id}
                                className={`p-4 flex items-start gap-3 transition-colors hover:bg-slate-50 relative group/item cursor-pointer ${!n.isRead ? 'bg-blue-50/40' : ''}`}
                                onClick={() => handleNotificationClick(n)}
                              >
                                {/* Left Icon Badge */}
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${getNotificationBg(n.type)}`}>
                                  {getNotificationIcon(n.type)}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0 pr-6">
                                  <p className="text-xs font-bold text-slate-950 leading-snug">
                                    {n.title}
                                  </p>
                                  <p className="text-xs text-slate-600 leading-normal mt-0.5">
                                    {n.content}
                                  </p>
                                  <span className="text-[10px] text-slate-400 font-semibold block mt-1">
                                    {formatRelativeTime(n.createdAt)}
                                  </span>
                                </div>

                                {/* Hover actions */}
                                <div className="absolute right-3 top-4 opacity-0 group-hover/item:opacity-100 transition flex items-center gap-1.5 z-10" onClick={(e) => e.stopPropagation()}>
                                  {!n.isRead && (
                                    <button 
                                      onClick={() => markNotificationAsRead(n.id)}
                                      className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                                      title="Marcar como lida"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  <button 
                                    onClick={() => deleteNotification(n.id)}
                                    className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded"
                                    title="Eliminar"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
                              <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 border border-slate-100 mb-3">
                                <Inbox className="w-5 h-5 text-slate-300" />
                              </div>
                              <p className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                                Tudo em dia!
                              </p>
                              <p className="text-xs text-slate-500 mt-1 max-w-[200px]">
                                Não tens novas notificações de momento.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

            {/* Profile Avatar Trigger */}
            <div className="relative">
              <button 
                onClick={() => { setIsUserDropdownOpen(!isUserDropdownOpen); setIsNotificationsOpen(false); }}
                className="w-10 h-10 rounded border border-slate-200 overflow-hidden flex items-center justify-center font-bold text-slate-600 uppercase text-sm hover:ring-2 hover:ring-blue-500/40 transition bg-slate-50"
              >
                {activeUser.avatar ? (
                  <img src={activeUser.avatar} alt={activeUser.name} className="w-full h-full object-cover" />
                ) : (
                  activeUser.name.slice(0, 2)
                )}
              </button>

              {isUserDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded shadow-xl py-2 z-50">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-xs font-black text-slate-950 uppercase tracking-wide truncate">{activeUser.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 truncate">{activeUser.email}</p>
                  </div>
                  <button
                    onClick={() => { setView(activeUser.role === 'talent' ? 'perfil' : 'perfil-empresa'); setIsUserDropdownOpen(false); }}
                    className="w-full px-4 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 transition font-bold uppercase tracking-wider flex items-center gap-2"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    Meu Perfil
                  </button>
                  <button
                    onClick={() => { setView('definicoes'); setIsUserDropdownOpen(false); }}
                    className="w-full px-4 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 transition font-bold uppercase tracking-wider flex items-center gap-2"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    Definições
                  </button>

                  <button
                    onClick={logout}
                    className="w-full px-4 py-2 text-left text-xs text-red-600 hover:bg-red-50 transition font-bold uppercase tracking-wider flex items-center gap-2 border-t border-slate-100"
                  >
                    <LogOut className="w-4 h-4 text-red-400" />
                    Terminar Sessão
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* Dynamic Inner Workspace Page View */}
        <main className="flex-1 overflow-y-auto p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
