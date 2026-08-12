'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  Search, SlidersHorizontal, MapPin, Briefcase, 
  DollarSign, ChevronLeft, Calendar, User, Users, Compass, CheckCircle2 
} from 'lucide-react';

export default function TalentCastings() {
  const { 
    activeUser, castings, applications, setView, 
    selectedCastingId, setSelectedCastingId 
  } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filterCategory, setFilterCategory] = useState('Todas');

  if (!activeUser) return null;

  // Filter castings based on query
  const filteredCastings = castings.filter((casting) => {
    const matchesSearch = casting.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          casting.publisherName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          casting.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = filterCategory === 'Todas' || casting.category === filterCategory;

    return matchesSearch && matchesCategory;
  });

  const activeCasting = castings.find(c => c.id === selectedCastingId);

  // Check if active user already applied to a casting
  const hasApplied = (castingId: string) => {
    return applications.some(app => app.castingId === castingId && app.talentId === activeUser.id);
  };

  const handleApplyClick = (id: string) => {
    setSelectedCastingId(id);
    setView('audicoes'); // Take them to step 2/4 Online Audition webcam page!
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto" id="castings-workspace">
      
      {activeCasting ? (
        /* ==================== CASTING DETAILS VIEW (Image 7) ==================== */
        <div className="space-y-6">
          <div className="flex items-center">
            <button
              onClick={() => setSelectedCastingId(null)}
              className="flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-stone-900 transition"
            >
              <ChevronLeft className="w-4 h-4" /> Voltar para a lista
            </button>
          </div>

          <div className="bg-white border border-stone-200/80 rounded-2xl shadow-sm p-6 relative">
            {/* Header section with date card on right */}
            <div className="flex justify-between items-start gap-4 mb-6">
              <div className="space-y-2">
                <h2 className="font-display text-2xl font-black text-stone-900 leading-tight">
                  {activeCasting.title}
                </h2>
                <p className="text-xs text-stone-500 font-medium">
                  Publicado por: <span className="font-bold text-stone-800">{activeCasting.publisherName}</span>
                </p>

                {/* Badges block matching Image 7 */}
                <div className="flex flex-wrap gap-2 pt-1.5">
                  {activeCasting.isPresencial && (
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 font-sans text-[10px] font-black rounded-lg uppercase tracking-wider">
                      Presencial
                    </span>
                  )}
                  {activeCasting.isPago && (
                    <span className="px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200/80 font-sans text-[10px] font-black rounded-lg uppercase tracking-wider">
                      Pago
                    </span>
                  )}
                  {activeCasting.isUrgente && (
                    <span className="px-3 py-1 bg-red-50 text-red-700 border border-red-200 font-sans text-[10px] font-black rounded-lg uppercase tracking-wider animate-pulse">
                      Urgente
                    </span>
                  )}
                </div>
              </div>

              {/* Display Date box top right */}
              <div className="px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl font-display font-black text-stone-900 text-center shadow-sm shrink-0">
                <span className="block text-2xl leading-none">{activeCasting.date.split(' ')[0]}</span>
                <span className="block text-[10px] font-sans text-stone-400 uppercase tracking-widest mt-1">{activeCasting.date.split(' ')[1]}</span>
              </div>
            </div>

            {/* Content main split layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-stone-100">
              
              {/* Left Column: Description & requirements */}
              <div className="md:col-span-2 space-y-6">
                <div className="space-y-2.5">
                  <h3 className="font-display font-extrabold text-stone-900 text-sm">Descrição</h3>
                  <p className="text-sm text-stone-600 leading-relaxed font-sans font-medium">
                    {activeCasting.description}
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="font-display font-extrabold text-stone-900 text-sm">Requisitos</h3>
                  <ul className="space-y-2 text-sm text-stone-600 font-medium list-disc pl-5 font-sans">
                    {activeCasting.requirements.map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Right Column: Key parameter stats cards */}
              <div className="bg-stone-50 border border-stone-200/60 rounded-2xl p-5 space-y-5 h-fit">
                <h3 className="font-display font-extrabold text-stone-900 text-sm pb-2.5 border-b border-stone-200/60">
                  Detalhes
                </h3>

                <div className="space-y-4 font-sans text-xs font-semibold text-stone-600">
                  {[
                    { label: 'Categoria', val: activeCasting.category, icon: User },
                    { label: 'Localização', val: activeCasting.location, icon: MapPin },
                    { label: 'Data de gravação', val: activeCasting.recordingDate, icon: Calendar },
                    { label: 'Cachet', val: activeCasting.cachet, icon: DollarSign },
                    { label: 'Vagas', val: activeCasting.vacancies, icon: Users },
                  ].map((det, idx) => {
                    const IconComp = det.icon;
                    return (
                      <div key={idx} className="flex justify-between items-center py-0.5">
                        <span className="text-stone-400 flex items-center gap-2">
                          <IconComp className="w-4 h-4 text-stone-300 shrink-0" />
                          {det.label}
                        </span>
                        <span className="text-stone-900 font-bold">{det.val}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Central CTA Button at the bottom */}
            <div className="pt-8 border-t border-stone-100 flex justify-center">
              {hasApplied(activeCasting.id) ? (
                <div className="py-3 px-8 bg-emerald-50 border border-emerald-200 text-emerald-800 font-display text-sm font-bold rounded-xl flex items-center gap-2 select-none">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-500 stroke-white" />
                  <span>Já se candidatou a este projeto</span>
                </div>
              ) : (
                <button
                  onClick={() => handleApplyClick(activeCasting.id)}
                  className="py-3.5 px-8 bg-gold-500 hover:bg-gold-600 text-stone-950 font-display text-sm font-extrabold rounded-xl transition shadow-lg shadow-gold-500/15 hover:scale-102 duration-300"
                >
                  Candidatar-me
                </button>
              )}
            </div>

          </div>
        </div>
      ) : (
        /* ==================== CASTINGS SEARCH BOARD VIEW (Image 8) ==================== */
        <div className="space-y-6">
          
          {/* Header search bar and Filters click */}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Pesquisar castings..."
                className="w-full pl-11 pr-5 py-3 border border-stone-200 bg-white rounded-2xl font-sans text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-gold-500/30 placeholder-stone-400 transition"
              />
            </div>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-3 border rounded-2xl flex items-center gap-2 text-xs font-bold transition ${
                showFilters || filterCategory !== 'Todas'
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-white border-stone-200 hover:bg-stone-50 text-stone-700'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Filtros</span>
            </button>
          </div>

          {/* Filters expanded popover drawer */}
          {showFilters && (
            <div className="p-4 bg-white border border-stone-200 rounded-2xl shadow-md space-y-3">
              <h4 className="font-display font-bold text-xs text-stone-400 uppercase tracking-wider mb-2">Filtrar por Categoria</h4>
              <div className="flex flex-wrap gap-2">
                {['Todas', 'Atriz', 'Ator', 'Apresentadora', 'Apresentador', 'Modelo', 'Voz-Off'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat)}
                    className={`py-1.5 px-3 rounded-lg text-xs font-bold transition ${
                      filterCategory === cat
                        ? 'bg-gold-500 text-stone-950 font-extrabold'
                        : 'bg-stone-50 border border-stone-200 hover:bg-stone-100 text-stone-600'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Board castings lists */}
          {filteredCastings.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200/80 p-16 text-center flex flex-col items-center justify-center space-y-4 shadow-sm">
              <Compass className="w-12 h-12 text-stone-300 animate-pulse" />
              <div>
                <h4 className="font-display font-bold text-sm text-stone-800">Sem castings disponíveis</h4>
                <p className="text-xs text-stone-500 max-w-sm mt-1">
                  Não existem castings registados correspondentes aos seus filtros de pesquisa.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredCastings.map((casting) => {
                const applied = hasApplied(casting.id);
                return (
                  <div
                    key={casting.id}
                    onClick={() => setSelectedCastingId(casting.id)}
                    className="p-5 bg-white border border-stone-200/80 hover:border-gold-500/40 rounded-2xl shadow-sm hover:shadow-md transition duration-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 cursor-pointer relative"
                  >
                    {/* Info columns */}
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      {/* Round logo representation */}
                      <div className="w-12 h-12 rounded-full bg-stone-900 border border-stone-800 flex items-center justify-center text-gold-500 font-display text-sm font-black relative shrink-0">
                        {casting.publisherName.slice(0, 2).toUpperCase()}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <h3 className="font-display font-black text-base text-stone-900 truncate">
                          {casting.title}
                        </h3>
                        <p className="text-xs text-stone-500 font-bold">
                          Marca/Produtora: {casting.publisherName}
                        </p>

                        {/* Location / price descriptors */}
                        <div className="flex flex-wrap items-center gap-4 text-[10px] text-stone-400 font-bold pt-1">
                          <span className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-stone-300" />
                            {casting.location}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Briefcase className="w-3.5 h-3.5 text-stone-300" />
                            {casting.isPresencial ? 'Presencial' : 'Remoto'}
                          </span>
                          <span className="flex items-center gap-1.5 text-amber-600">
                            <DollarSign className="w-3.5 h-3.5 text-amber-500/50" />
                            {casting.isPago ? 'Pago' : 'Não Pago'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right side: application trigger and date card */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-stone-100">
                      {/* Top right date card inside */}
                      <div className="text-right hidden sm:block">
                        <span className="font-display font-black text-sm text-stone-800 tracking-wider">
                          {casting.date}
                        </span>
                      </div>

                      {applied ? (
                        <span className="py-2 px-4 bg-emerald-50 text-emerald-800 border border-emerald-200 font-display text-[10px] font-black rounded-xl flex items-center gap-1.5 uppercase select-none shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          Candidatado
                        </span>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleApplyClick(casting.id);
                          }}
                          className="py-2.5 px-5 bg-gold-500 hover:bg-gold-600 text-stone-950 font-display text-xs font-black rounded-xl transition shadow-md shadow-gold-500/5 hover:scale-102"
                        >
                          Candidatar-me
                        </button>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

    </div>
  );
}
