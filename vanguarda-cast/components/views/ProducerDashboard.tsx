'use client';

import React from 'react';
import { useAppStore } from '@/lib/store';
import { Plus, Briefcase, Users, Calendar, Award, Compass, Video } from 'lucide-react';

export default function ProducerDashboard() {
  const { activeUser, castings, applications, users, setView, setSelectedCastingId } = useAppStore();

  if (!activeUser) return null;

  // Calculate dynamic stats
  const activeCastingsCount = castings.filter(c => c.publisherId === activeUser.id).length;
  
  // Find all candidatures applied to castings made by this publisher
  const myCastingIds = castings.filter(c => c.publisherId === activeUser.id).map(c => c.id);
  const myApplications = applications.filter(app => myCastingIds.includes(app.castingId));
  const candidaturesCount = myApplications.length;

  const interviewsCount = myApplications.filter(app => app.status === 'interview').length;
  const hiringsCount = myApplications.filter(app => app.status === 'hired').length;

  const handleCastingClick = (id: string) => {
    setSelectedCastingId(id);
    setView('candidaturas');
  };

  return (
    <div className="space-y-8" id="producer-dashboard">
      
      {/* Welcome Hero Banner Card */}
      <section className="bg-white p-8 rounded border border-slate-200 flex flex-col sm:flex-row items-center gap-6 shadow-sm">
        <div className="w-16 h-16 rounded bg-slate-950 border border-slate-900 text-blue-500 font-sans text-xl font-black flex items-center justify-center shrink-0 uppercase">
          PC
        </div>
        <div className="text-center sm:text-left">
          <span className="text-[9px] font-black uppercase text-blue-500 tracking-[0.25em] block mb-1">
            ÁREA DE GESTÃO
          </span>
          <h1 className="font-sans text-2xl font-black text-slate-950 uppercase tracking-tight leading-none">
            Olá, {activeUser.name}! 👋
          </h1>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wide mt-2">
            Bem-vinda de volta à sua área de gestão de casting criativo.
          </p>
        </div>
        <button
          onClick={() => setView('publicar-casting')}
          className="ml-auto flex items-center gap-2 py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-black uppercase tracking-wider rounded transition"
        >
          <Plus className="w-4 h-4" />
          Publicar Casting
        </button>
      </section>

      {/* Numerical Hero Statistics Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Castings ativos', count: activeCastingsCount, icon: Briefcase, color: 'text-blue-600 bg-blue-50' },
          { label: 'Candidaturas', count: candidaturesCount, icon: Users, color: 'text-sky-600 bg-sky-50' },
          { label: 'Entrevistas', count: interviewsCount, icon: Calendar, color: 'text-slate-600 bg-slate-100' },
          { label: 'Contratações', count: hiringsCount, icon: Award, color: 'text-blue-700 bg-blue-50' },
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

      {/* Castings Grid list */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-black uppercase tracking-tight text-slate-950">Castings ativos</h2>
          {activeCastingsCount > 0 && (
            <button 
              onClick={() => setView('candidaturas')}
              className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-950 transition"
            >
              Ver todos
            </button>
          )}
        </div>

        {activeCastingsCount === 0 ? (
          <div className="border-2 border-dashed border-slate-200 rounded flex flex-col items-center justify-center bg-white/50 p-12 text-center">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Sem Resultados Atuais</span>
            <p className="text-xs text-slate-500 font-bold uppercase mb-4">Ainda não tem castings publicados</p>
            <button
              onClick={() => setView('publicar-casting')}
              className="py-3 px-6 bg-slate-900 hover:bg-slate-800 text-white font-sans text-xs font-black uppercase tracking-wider rounded transition"
            >
              Publicar primeiro casting
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {castings
              .filter(c => c.publisherId === activeUser.id)
              .slice(0, 3)
              .map((casting) => {
                const appCount = applications.filter(app => app.castingId === casting.id).length;
                return (
                  <div
                    key={casting.id}
                    onClick={() => handleCastingClick(casting.id)}
                    className="bg-white border border-slate-200 hover:border-blue-500 rounded shadow-sm hover:shadow-md transition duration-300 overflow-hidden cursor-pointer flex flex-col group"
                  >
                    {/* Simulated Cinematic cover overlay */}
                    <div className="h-40 bg-slate-950 relative flex items-center justify-center overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10" />
                      <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-850 z-0 opacity-80" />
                      
                      {/* Abstract Camera Icon/Layout inside cover */}
                      <Video className="w-10 h-10 text-slate-800 relative z-20 group-hover:scale-110 transition-transform duration-300" />
                      
                      {/* Top badges chips inside cover */}
                      <div className="absolute top-3 left-3 z-20 flex gap-2">
                        {casting.isPresencial && (
                          <span className="px-2 py-0.5 bg-blue-600 text-white font-black rounded text-[8px] tracking-wider uppercase">
                            Presencial
                          </span>
                        )}
                        {casting.isPago && (
                          <span className="px-2 py-0.5 bg-slate-900 text-white font-black rounded text-[8px] tracking-wider uppercase border border-slate-850">
                            Pago
                          </span>
                        )}
                      </div>

                      {/* Date Indicator badge on cover top right */}
                      <div className="absolute top-3 right-3 z-20 px-2 py-1 bg-white text-slate-950 font-sans font-black text-[10px] rounded flex flex-col items-center leading-none">
                        <span>{casting.date.split(' ')[0]}</span>
                        <span className="text-[8px] font-sans text-slate-400 font-black uppercase mt-0.5">{casting.date.split(' ')[1]}</span>
                      </div>

                      {/* Info on bottom cover */}
                      <div className="absolute bottom-3 inset-x-3 z-20 text-white">
                        <span className="text-[9px] font-black uppercase tracking-widest text-blue-400">
                          {casting.category}
                        </span>
                        <h3 className="font-sans font-black uppercase tracking-tight text-sm truncate mt-0.5">
                          {casting.title}
                        </h3>
                      </div>
                    </div>

                    {/* Footer text panel */}
                    <div className="p-4 flex items-center justify-between border-t border-slate-100 bg-slate-50/50">
                      <span className="text-xs text-slate-500 font-black uppercase tracking-wide">
                        Candidaturas recebidas
                      </span>
                      <span className="px-2.5 py-1 bg-white border border-slate-200 text-slate-950 font-sans text-xs font-black rounded">
                        {appCount}
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </section>

      {/* Recent candidatures list panel */}
      <section className="space-y-4">
        <h2 className="text-lg font-black uppercase tracking-tight text-slate-950">Candidaturas recentes</h2>

        {candidaturesCount === 0 ? (
          <div className="border-2 border-dashed border-slate-200 rounded flex flex-col items-center justify-center bg-white/50 p-8 text-center">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Sem Resultados Atuais</span>
            <p className="text-xs text-slate-500 font-bold uppercase">Nenhuma candidatura recebida de momento.</p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded overflow-hidden divide-y divide-slate-100 shadow-sm">
            {myApplications.slice(0, 5).map((app) => {
              const castingObj = castings.find(c => c.id === app.castingId);
              const talentObj = users.find(u => u.id === app.talentId);

              if (!castingObj || !talentObj) return null;

              return (
                <div
                  key={app.id}
                  onClick={() => handleCastingClick(castingObj.id)}
                  className="p-4 hover:bg-slate-50/50 cursor-pointer flex items-center justify-between transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-slate-100 border border-slate-200 flex items-center justify-center font-black text-slate-700 text-xs shrink-0 uppercase">
                      {talentObj.name.slice(0, 2)}
                    </div>
                    <div>
                      <h4 className="font-sans font-black uppercase text-xs tracking-wide text-slate-950">{talentObj.name}</h4>
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-wide mt-0.5">
                        Candidatou-se a: <span className="text-blue-600 font-black">{castingObj.title}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 font-sans text-[9px] font-black uppercase tracking-wider rounded">
                        Compatibilidade {app.compatibility}%
                      </span>
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">{app.appliedAt}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

    </div>
  );
}
