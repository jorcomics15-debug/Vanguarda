'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  MessageSquare, Calendar as CalendarIcon, User as UserIcon, 
  Star, MoreHorizontal, ChevronLeft, Briefcase, FileCheck, CheckCircle2, XCircle 
} from 'lucide-react';

export default function ProducerCandidatures() {
  const { 
    activeUser, castings, applications, users, 
    updateApplicationStatus, setView, setSelectedChatUserId,
    selectedCastingId, setSelectedCastingId, addCalendarEvent
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<'all' | 'preselected' | 'interview' | 'selected'>('all');
  const [activeMenuAppId, setActiveMenuAppId] = useState<string | null>(null);

  if (!activeUser) return null;

  // Find castings created by this producer
  const myCastings = castings.filter(c => c.publisherId === activeUser.id);
  
  // Set default active casting if none selected
  const activeCastingId = selectedCastingId || (myCastings.length > 0 ? myCastings[0].id : null);
  const activeCasting = castings.find(c => c.id === activeCastingId);

  // Find applications for active casting
  const castingApps = applications.filter(app => app.castingId === activeCastingId);

  // Counts for tabs
  const countAll = castingApps.length;
  const countPre = castingApps.filter(app => app.status === 'preselected').length;
  const countInt = castingApps.filter(app => app.status === 'interview').length;
  const countSel = castingApps.filter(app => app.status === 'selected' || app.status === 'hired').length;

  // Filtered applications
  const filteredApps = castingApps.filter(app => {
    if (activeTab === 'preselected') return app.status === 'preselected';
    if (activeTab === 'interview') return app.status === 'interview';
    if (activeTab === 'selected') return app.status === 'selected' || app.status === 'hired';
    return true; // 'all'
  });

  const handleStartChat = (talentId: string) => {
    setSelectedChatUserId(talentId);
    setView('mensagens');
  };

  const handleToggleShortlist = (appId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'preselected' ? 'all' as const : 'preselected' as const;
    updateApplicationStatus(appId, nextStatus);
  };

  const handleScheduleInterview = (appId: string, talentName: string, talentId: string) => {
    updateApplicationStatus(appId, 'interview');
    
    // Auto add an event to calendar 2 days from now at 10:00
    const twoDaysFromNow = new Date();
    twoDaysFromNow.setDate(twoDaysFromNow.getDate() + 2);
    const dateStr = twoDaysFromNow.toISOString().split('T')[0];

    addCalendarEvent({
      title: `Entrevista: ${talentName}`,
      date: dateStr,
      time: '14:00',
      color: 'blue'
    });

    alert(`Entrevista agendada para ${talentName} e inserida no seu Calendário!`);
  };

  const handleSelectCandidate = (appId: string) => {
    updateApplicationStatus(appId, 'selected');
    setActiveMenuAppId(null);
  };

  const handleHireCandidate = (appId: string) => {
    updateApplicationStatus(appId, 'hired');
    setActiveMenuAppId(null);
  };

  const handleRejectCandidate = (appId: string) => {
    updateApplicationStatus(appId, 'rejected');
    setActiveMenuAppId(null);
  };

  return (
    <div className="space-y-6" id="candidatures-workspace">
      
      {/* Return to dashboard header */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => { setView('dashboard'); setSelectedCastingId(null); }}
          className="flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-stone-900 transition"
        >
          <ChevronLeft className="w-4 h-4" /> Voltar
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Left column list of castings if there are multiple */}
        <div className="w-full lg:w-64 shrink-0 space-y-3">
          <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider px-1">
            Seus Castings ({myCastings.length})
          </h3>
          <div className="space-y-1.5">
            {myCastings.length === 0 ? (
              <p className="text-xs text-stone-500 p-3 bg-white border border-stone-200 rounded-xl">
                Nenhum casting publicado ainda.
              </p>
            ) : (
              myCastings.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCastingId(c.id)}
                  className={`w-full p-3 rounded-xl border text-left flex items-center gap-2.5 transition duration-200 ${
                    activeCastingId === c.id
                      ? 'bg-brand-dark text-white border-brand-dark shadow-sm'
                      : 'bg-white hover:bg-stone-50 text-stone-700 border-stone-200/60'
                  }`}
                >
                  <Briefcase className={`w-4 h-4 shrink-0 ${activeCastingId === c.id ? 'text-gold-500' : 'text-stone-400'}`} />
                  <span className="text-xs font-extrabold truncate">{c.title}</span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right column main evaluations board */}
        <div className="flex-1 space-y-6">
          {activeCasting ? (
            <>
              {/* Active casting header block */}
              <div className="space-y-1 bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
                <h2 className="font-display text-xl font-extrabold text-stone-900 leading-tight">
                  {activeCasting.title}
                </h2>
                <p className="text-xs text-stone-500 font-medium">
                  {countAll} candidaturas recebidas para esta publicação
                </p>
              </div>

              {/* Filtering tab pills exactly matching Image 2 */}
              <div className="flex flex-wrap gap-2.5 bg-stone-100/50 p-1 rounded-xl w-fit border border-stone-200/60">
                <button
                  onClick={() => setActiveTab('all')}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
                    activeTab === 'all'
                      ? 'bg-white text-stone-950 shadow-sm'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  Todos ({countAll})
                </button>
                <button
                  onClick={() => setActiveTab('preselected')}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
                    activeTab === 'preselected'
                      ? 'bg-white text-stone-950 shadow-sm'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  Pré-selecionados ({countPre})
                </button>
                <button
                  onClick={() => setActiveTab('interview')}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
                    activeTab === 'interview'
                      ? 'bg-white text-stone-950 shadow-sm'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  Entrevista ({countInt})
                </button>
                <button
                  onClick={() => setActiveTab('selected')}
                  className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
                    activeTab === 'selected'
                      ? 'bg-white text-stone-950 shadow-sm'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  Selecionados ({countSel})
                </button>
              </div>

              {/* Table list of applicants */}
              {filteredApps.length === 0 ? (
                <div className="bg-white rounded-2xl border border-stone-200/80 p-12 text-center text-stone-400 text-xs">
                  Nenhum candidato nesta categoria.
                </div>
              ) : (
                <div className="bg-white border border-stone-200/80 rounded-2xl overflow-hidden shadow-sm divide-y divide-stone-100">
                  {filteredApps.map((app) => {
                    const talent = users.find(u => u.id === app.talentId);
                    if (!talent) return null;

                    const isShortlisted = app.status === 'preselected';

                    return (
                      <div
                        key={app.id}
                        className="p-4 hover:bg-stone-50/40 flex flex-col sm:flex-row items-center justify-between gap-4 transition relative"
                      >
                        {/* Profile left column */}
                        <div className="flex items-center gap-3.5 w-full sm:w-1/3 min-w-0">
                          <div className="w-11 h-11 rounded-full bg-stone-100 border border-stone-200 overflow-hidden flex items-center justify-center font-bold text-stone-500 text-xs shrink-0 relative uppercase">
                            {talent.avatar ? (
                              <img src={talent.avatar} alt={talent.name} className="w-full h-full object-cover" />
                            ) : (
                              talent.name.slice(0, 2)
                            )}
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-sans font-bold text-sm text-stone-900 truncate">
                              {talent.name}
                            </h4>
                            <p className="text-xs text-stone-500 font-medium">
                              {talent.category || 'Atriz'}
                            </p>
                          </div>
                        </div>

                        {/* Compatibility center column */}
                        <div className="flex flex-col items-center sm:items-start text-center sm:text-left w-full sm:w-1/4">
                          <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider mb-0.5">
                            Compatibilidade
                          </span>
                          <span className="font-display text-sm font-extrabold text-emerald-600">
                            {app.compatibility}%
                          </span>
                        </div>

                        {/* Audition video preview indicator if recorded */}
                        {app.videoUrl && (
                          <div className="px-3 py-1 bg-amber-50 border border-amber-200 rounded-lg text-[10px] font-bold text-amber-800 flex items-center gap-1.5 shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                            <span>Audição Gravada</span>
                          </div>
                        )}

                        {/* Custom actions buttons conforming to Image 2 right column */}
                        <div className="flex items-center gap-2 sm:gap-3 ml-auto sm:ml-0 relative">
                          {/* Chat Button */}
                          <button
                            onClick={() => handleStartChat(talent.id)}
                            className="p-2 border border-stone-200/80 hover:bg-stone-50 rounded-xl transition text-stone-600 hover:text-stone-900"
                            title="Iniciar conversa"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </button>

                          {/* Calendar Interview Button */}
                          <button
                            onClick={() => handleScheduleInterview(app.id, talent.name, talent.id)}
                            className="p-2 border border-stone-200/80 hover:bg-stone-50 rounded-xl transition text-stone-600 hover:text-stone-900"
                            title="Agendar entrevista"
                          >
                            <CalendarIcon className="w-4 h-4" />
                          </button>

                          {/* Profile Button */}
                          <button
                            onClick={() => { setSelectedChatUserId(talent.id); setView('banco-talentos'); }}
                            className="p-2 border border-stone-200/80 hover:bg-stone-50 rounded-xl transition text-stone-600 hover:text-stone-900"
                            title="Ver perfil completo"
                          >
                            <UserIcon className="w-4 h-4" />
                          </button>

                          {/* Shortlist Toggle Star Button */}
                          <button
                            onClick={() => handleToggleShortlist(app.id, app.status)}
                            className={`p-2 border rounded-xl transition ${
                              isShortlisted
                                ? 'bg-amber-50 border-amber-300 text-amber-500'
                                : 'border-stone-200/80 hover:bg-stone-50 text-stone-400 hover:text-stone-600'
                            }`}
                            title={isShortlisted ? 'Remover da pré-seleção' : 'Adicionar à pré-seleção'}
                          >
                            <Star className={`w-4 h-4 ${isShortlisted ? 'fill-amber-500' : ''}`} />
                          </button>

                          {/* Toggle Action Selector Menu */}
                          <div className="relative">
                            <button
                              onClick={() => setActiveMenuAppId(activeMenuAppId === app.id ? null : app.id)}
                              className="p-2 border border-stone-200/80 hover:bg-stone-50 rounded-xl transition text-stone-500 hover:text-stone-800"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </button>

                            {activeMenuAppId === app.id && (
                              <div className="absolute right-0 mt-1 w-44 bg-white border border-stone-200 rounded-xl shadow-xl py-1 z-40">
                                <button
                                  onClick={() => handleSelectCandidate(app.id)}
                                  className="w-full px-4 py-2 text-left text-xs font-semibold text-stone-700 hover:bg-stone-50 flex items-center gap-2"
                                >
                                  <FileCheck className="w-3.5 h-3.5 text-blue-500" />
                                  Selecionar
                                </button>
                                <button
                                  onClick={() => handleHireCandidate(app.id)}
                                  className="w-full px-4 py-2 text-left text-xs font-semibold text-stone-700 hover:bg-stone-50 flex items-center gap-2"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                  Contratar
                                </button>
                                <button
                                  onClick={() => handleRejectCandidate(app.id)}
                                  className="w-full px-4 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 border-t border-stone-100"
                                >
                                  <XCircle className="w-3.5 h-3.5 text-red-500" />
                                  Recusar
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-stone-200/80 p-12 text-center text-stone-400 text-sm">
              Não existem castings publicados para avaliar candidaturas. Por favor publique um novo casting primeiro!
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
