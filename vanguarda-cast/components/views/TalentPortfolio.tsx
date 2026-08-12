'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Plus, Video, Image as ImageIcon, Sparkles, FolderClosed } from 'lucide-react';

export default function TalentPortfolio() {
  const { activeUser, portfolioItems, addPortfolioItem } = useAppStore();
  const [activeCategory, setActiveCategory] = useState<string>('Todos');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New portfolio item fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Showreel');
  const [duration, setDuration] = useState('00:45');
  const [mediaType, setMediaType] = useState<'video' | 'image'>('video');

  if (!activeUser) return null;

  // Find portfolio items for activeUser
  const myItems = portfolioItems.filter(item => item.talentId === activeUser.id);

  // Filter items by selected category
  const filteredItems = activeCategory === 'Todos'
    ? myItems
    : myItems.filter(item => item.category.toLowerCase() === activeCategory.toLowerCase());

  const categories = ['Todos', 'Showreel', 'Comerciais', 'Filmes', 'Novelas', 'Fotografias', 'Catálogo'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    // Simulate choosing a placeholder image
    const seed = Math.floor(Math.random() * 100);
    const mockUrl = mediaType === 'video'
      ? `https://picsum.photos/seed/portfolio_video_${seed}/800/600`
      : `https://picsum.photos/seed/portfolio_image_${seed}/800/600`;

    addPortfolioItem({
      title,
      category,
      duration,
      mediaType,
      mediaUrl: mockUrl
    });

    // Reset and close
    setTitle('');
    setCategory('Showreel');
    setDuration('00:45');
    setMediaType('video');
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6" id="portfolio-workspace">
      
      {/* Portfolio Header with action button */}
      <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
        <div>
          <h2 className="font-display text-xl font-black text-stone-900 leading-tight">
            Meu Portfólio
          </h2>
          <p className="text-xs text-stone-500 font-medium">
            Organize os seus ficheiros, vídeos, comerciais e fotografias de modelação.
          </p>
        </div>
        
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-white font-display text-xs font-bold rounded-xl transition shadow-md shadow-stone-950/5"
        >
          <Plus className="w-4 h-4" />
          Adicionar Item
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Category vertical filter panel matching design */}
        <div className="w-full lg:w-48 shrink-0 space-y-1 bg-white p-2 rounded-2xl border border-stone-200/80 shadow-sm h-fit">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`w-full text-left py-2 px-3.5 rounded-xl font-display text-xs font-bold tracking-wide transition uppercase ${
                activeCategory === cat
                  ? 'bg-gold-50/70 text-stone-950 border border-gold-500/30 font-black'
                  : 'text-stone-500 hover:text-stone-900 hover:bg-stone-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Portfolio items grid gallery */}
        <div className="flex-1">
          {filteredItems.length === 0 ? (
            <div className="bg-white border border-stone-200/80 rounded-2xl p-16 text-center flex flex-col items-center justify-center space-y-4">
              <FolderClosed className="w-12 h-12 text-stone-300" />
              <div>
                <h4 className="font-display font-bold text-sm text-stone-800">O portfólio está vazio</h4>
                <p className="text-xs text-stone-500 max-w-sm mt-1">
                  Ainda não existem trabalhos adicionados nesta categoria ({activeCategory}). Clique no botão superior direito para carregar o seu primeiro item de portfólio!
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-stone-200/80 rounded-2xl overflow-hidden shadow-sm flex flex-col group relative"
                >
                  {/* Image/Thumbnail overlay */}
                  <div className="aspect-video bg-stone-950 relative flex items-center justify-center overflow-hidden select-none">
                    <img 
                      src={item.mediaUrl} 
                      alt={item.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-85" 
                    />
                    
                    {/* Dark gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                    {/* Left category pill overlay */}
                    <span className="absolute top-3 left-3 px-2 py-0.5 bg-stone-900/90 text-white font-bold rounded text-[9px] tracking-wider uppercase">
                      {item.category}
                    </span>

                    {/* Central multimedia indicator */}
                    <div className="absolute w-10 h-10 rounded-full bg-black/50 border border-white/25 text-white flex items-center justify-center">
                      {item.mediaType === 'video' ? <Video className="w-4 h-4 fill-white text-white" /> : <ImageIcon className="w-4 h-4 text-white" />}
                    </div>

                    {/* Duration / frame count overlay bottom right */}
                    <span className="absolute bottom-3 right-3 px-2 py-0.5 bg-black/75 text-white font-semibold rounded text-[9px]">
                      {item.duration}
                    </span>
                  </div>

                  {/* Item Footer info */}
                  <div className="p-4 bg-white">
                    <h4 className="font-sans font-bold text-sm text-stone-900 truncate">
                      {item.title}
                    </h4>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Add Portfolio Item Modal Dialog */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-stone-200 shadow-2xl overflow-hidden p-6 space-y-6">
            <h3 className="font-display text-lg font-bold text-stone-900 border-b border-stone-100 pb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-gold-500" />
              Adicionar Trabalho ao Portfólio
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                  Título do Trabalho
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="ex: Showreel 2024, Comercial - Marca X"
                  className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/40"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                    Categoria
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none"
                  >
                    {categories.filter(c => c !== 'Todos').map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                    Duração / Fotos
                  </label>
                  <input
                    type="text"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="ex: 00:45 ou 12 fotos"
                    className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                  Tipo de Ficheiro
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMediaType('video')}
                    className={`py-2 px-3 border rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                      mediaType === 'video'
                        ? 'border-gold-500 bg-gold-50/40 text-stone-900'
                        : 'border-stone-200 hover:bg-stone-50 text-stone-500'
                    }`}
                  >
                    <Video className="w-4 h-4 text-gold-500" />
                    Ficheiro de Vídeo
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaType('image')}
                    className={`py-2 px-3 border rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                      mediaType === 'image'
                        ? 'border-gold-500 bg-gold-50/40 text-stone-900'
                        : 'border-stone-200 hover:bg-stone-50 text-stone-500'
                    }`}
                  >
                    <ImageIcon className="w-4 h-4 text-gold-500" />
                    Fotografia / Catálogo
                  </button>
                </div>
              </div>

              <div className="flex gap-3 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 px-4 border border-stone-200 hover:bg-stone-50 font-display text-sm font-semibold rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 bg-gold-500 hover:bg-gold-600 text-stone-950 font-display text-sm font-bold rounded-xl transition shadow-md shadow-gold-500/10"
                >
                  Adicionar Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
