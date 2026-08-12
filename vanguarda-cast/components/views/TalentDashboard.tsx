'use client';

import React from 'react';
import { useAppStore } from '@/lib/store';
import { Eye, UserPlus, MessageSquare, Briefcase, Video, ArrowRight } from 'lucide-react';

export default function TalentDashboard() {
  const { activeUser, castings, messages, users, setView, setSelectedCastingId } = useAppStore();

  if (!activeUser) return null;

  // Real calculations
  const opportunitiesCount = castings.length;
  
  // Find messages received by activeUser
  const myMessagesCount = messages.filter(m => m.receiverId === activeUser.id).length;

  const handleApplyClick = (id: string) => {
    setSelectedCastingId(id);
    setView('castings');
  };

  return (
    <div className="space-y-8" id="talent-dashboard">
      
      {/* Welcome Banner Card */}
      <section className="bg-white p-8 rounded border border-slate-200 flex flex-col sm:flex-row items-center gap-6 shadow-sm">
        <div className="w-16 h-16 rounded bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center font-sans text-xl font-black text-slate-600 shrink-0 relative uppercase">
          {activeUser.avatar ? (
            <img src={activeUser.avatar} alt={activeUser.name} className="w-full h-full object-cover" />
          ) : (
            activeUser.name.slice(0, 2)
          )}
        </div>
        <div className="text-center sm:text-left">
          <span className="text-[9px] font-black uppercase text-blue-500 tracking-[0.25em] block mb-1">
            BEM-VINDA AO VANGUARDA
          </span>
          <h1 className="font-sans text-2xl font-black text-slate-950 uppercase tracking-tight leading-none">
            Olá, {activeUser.name}! 👋
          </h1>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wide mt-2">
            Bem-vinda de volta à maior rede profissional de talentos de Angola.
          </p>
        </div>
        <button
          onClick={() => setView('portfolio')}
          className="ml-auto py-3 px-6 bg-slate-900 hover:bg-slate-800 text-white font-sans text-xs font-black uppercase tracking-wider rounded transition"
        >
          Gerir Meu Portfólio
        </button>
      </section>

      {/* Talent Metrics Rows matching design */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Visualizações', count: '1.250', icon: Eye, color: 'text-blue-600 bg-blue-50' },
          { label: 'Novos seguidores', count: '86', icon: UserPlus, color: 'text-sky-600 bg-sky-50' },
          { label: 'Mensagens', count: myMessagesCount, icon: MessageSquare, color: 'text-slate-600 bg-slate-100' },
          { label: 'Oportunidades', count: opportunitiesCount, icon: Briefcase, color: 'text-blue-700 bg-blue-50' },
        ].map((stat, idx) => {
          const IconComponent = stat.icon;
          return (
            <div key={idx} className="bg-white p-6 rounded border border-slate-200 flex flex-col justify-between h-28 shadow-sm">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest block leading-none">
                {stat.label}
              </span>
              <div className="flex items-baseline justify-between mt-auto">
                <span className="text-3xl font-black italic text-slate-950 block leading-none">
                  {stat.count}
                </span>
                <div className={`p-2 rounded shrink-0 ${stat.color}`}>
                  <IconComponent className="w-4 h-4" />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Recommended castings slider */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-black uppercase tracking-tight text-slate-950">Novos castings para si</h2>
          {castings.length > 0 && (
            <button 
              onClick={() => setView('castings')}
              className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-950 transition flex items-center gap-1"
            >
              Ver todos <ArrowRight className="w-3.5 h-3.5 text-blue-500" />
            </button>
          )}
        </div>

        {castings.length === 0 ? (
          <div className="border-2 border-dashed border-slate-200 rounded flex flex-col items-center justify-center bg-white/50 p-12 text-center">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Sem Resultados Atuais</span>
            <p className="text-xs text-slate-500 font-bold uppercase">Nenhum casting publicado pelas produtoras ainda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {castings.slice(0, 3).map((casting) => (
              <div
                key={casting.id}
                onClick={() => handleApplyClick(casting.id)}
                className="bg-white border border-slate-200 hover:border-blue-500 rounded shadow-sm hover:shadow-md transition duration-300 overflow-hidden cursor-pointer flex flex-col group"
              >
                {/* Image background block */}
                <div className="h-40 bg-slate-950 relative flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10" />
                  <div className="absolute inset-x-0 bottom-0 h-full bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 z-0 opacity-85" />
                  
                  <Video className="w-10 h-10 text-slate-800 z-20 group-hover:scale-105 transition-transform" />

                  {/* Date pill inside layout */}
                  <div className="absolute top-3 right-3 z-20 px-2.5 py-1 bg-white text-slate-950 font-sans font-black text-[10px] rounded flex flex-col items-center leading-none">
                    <span>{casting.date.split(' ')[0]}</span>
                    <span className="text-[8px] font-sans text-slate-400 font-black uppercase mt-0.5">{casting.date.split(' ')[1]}</span>
                  </div>

                  <div className="absolute bottom-3 inset-x-3 z-20 text-white">
                    <span className="text-[9px] font-black uppercase tracking-widest text-blue-400 block mb-1">
                      {casting.category}
                    </span>
                    <h3 className="font-sans font-black uppercase tracking-tight text-sm truncate">
                      {casting.title}
                    </h3>
                    <p className="text-[9px] text-slate-400 font-black uppercase tracking-wide truncate mt-0.5">
                      Produtora: {casting.publisherName}
                    </p>
                  </div>
                </div>

                {/* Bottom detail action link */}
                <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-black uppercase tracking-wide">
                    Cachet: {casting.cachet}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleApplyClick(casting.id);
                    }}
                    className="py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-black uppercase tracking-wider rounded transition"
                  >
                    Candidatar-me
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Messages Feed previews */}
      <section className="space-y-4">
        <h2 className="text-lg font-black uppercase tracking-tight text-slate-950">Mensagens recentes</h2>

        {messages.filter(m => m.receiverId === activeUser.id).length === 0 ? (
          <div className="border-2 border-dashed border-slate-200 rounded flex flex-col items-center justify-center bg-white/50 p-8 text-center">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Sem Resultados Atuais</span>
            <p className="text-xs text-slate-500 font-bold uppercase">Nenhuma mensagem recebida ainda.</p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded overflow-hidden shadow-sm divide-y divide-slate-100">
            {messages
              .filter(m => m.receiverId === activeUser.id)
              .slice(-3)
              .map((msg) => {
                const partnerObj = users.find(u => u.id === msg.senderId);
                return (
                  <div
                    key={msg.id}
                    onClick={() => { setSelectedCastingId(msg.senderId); setView('mensagens'); }}
                    className="p-4 hover:bg-slate-50/50 cursor-pointer flex items-center justify-between transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-slate-100 border border-slate-200 flex items-center justify-center font-black text-slate-700 text-xs shrink-0 uppercase">
                        {partnerObj ? partnerObj.name.slice(0, 2) : 'PC'}
                      </div>
                      <div>
                        <h4 className="font-sans font-black uppercase text-xs tracking-wide text-slate-950">{partnerObj ? partnerObj.name : 'Produtora'}</h4>
                        <p className="text-xs text-slate-500 truncate max-w-sm font-bold uppercase tracking-wide mt-0.5">{msg.text}</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider">{msg.timestamp}</span>
                  </div>
                );
              })}
          </div>
        )}
      </section>

    </div>
  );
}
