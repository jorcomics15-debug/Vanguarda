'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  Plus, Edit, ClipboardList, Sparkles, Building, BarChart3, 
  Settings, CheckCircle2, ChevronLeft, MapPin, Search, Users, AlertCircle 
} from 'lucide-react';

/* ==================== PUBLISH CASTING VIEW ==================== */
export function PublishCastingView() {
  const { publishCasting, setView } = useAppStore();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Atriz');
  const [location, setLocation] = useState('Luanda');
  const [date, setDate] = useState('25 MAI');
  const [recordingDate, setRecordingDate] = useState('01 a 05 de Junho');
  const [cachet, setCachet] = useState('250.000 Kz');
  const [vacancies, setVacancies] = useState(1);
  const [description, setDescription] = useState('');
  const [requirementsText, setRequirementsText] = useState('');
  
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    const requirements = requirementsText
      ? requirementsText.split('\n').map(r => r.trim()).filter(Boolean)
      : ['Ser expressivo(a) e comunicativo(a)', 'Boa presença de palco', 'Disponibilidade de datas'];

    publishCasting({
      title,
      category,
      location,
      date,
      recordingDate,
      cachet,
      vacancies,
      isPresencial: true,
      isPago: true,
      isUrgente: false,
      description,
      requirements
    });

    setSuccess(true);
    setTimeout(() => {
      setView('dashboard');
    }, 1500);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white border border-stone-200/80 rounded-2xl p-6 shadow-sm space-y-6">
      <div className="border-b border-stone-100 pb-3">
        <h2 className="font-display text-xl font-black text-stone-900 leading-tight">Publicar Novo Casting</h2>
        <p className="text-xs text-stone-500 font-semibold">Preencha os campos para disponibilizar o casting aos talentos da rede.</p>
      </div>

      {success ? (
        <div className="py-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center border border-emerald-500/20 mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="font-display font-bold text-base text-stone-900">Casting Publicado com Sucesso!</h3>
          <p className="text-xs text-stone-500">Redirecionando para o seu Dashboard...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Título do Projeto</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ex: Comercial de TV - Marca Viva+"
                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Categoria Principal</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none"
              >
                <option value="Atriz">Atriz</option>
                <option value="Ator">Ator</option>
                <option value="Apresentadora">Apresentadora</option>
                <option value="Apresentador">Apresentador</option>
                <option value="Modelo">Modelo</option>
                <option value="Voz-Off">Voz-Off</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Localização</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Data de Publicação</label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="ex: 25 MAI"
                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Período de Gravação</label>
              <input
                type="text"
                value={recordingDate}
                onChange={(e) => setRecordingDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Cachet Proposto</label>
              <input
                type="text"
                value={cachet}
                onChange={(e) => setCachet(e.target.value)}
                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Vagas Disponíveis</label>
              <input
                type="number"
                value={vacancies}
                onChange={(e) => setVacancies(parseInt(e.target.value) || 1)}
                min={1}
                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Descrição do Papel / Personagem</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva as responsabilidades artísticas..."
              rows={3}
              className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none resize-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Requisitos (Um por linha)</label>
            <textarea
              value={requirementsText}
              onChange={(e) => setRequirementsText(e.target.value)}
              placeholder="ex: Altura mínima 1.70m&#10;Idade entre 20 e 30 anos"
              rows={3}
              className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gold-500 hover:bg-gold-600 text-stone-950 font-display text-sm font-bold rounded-xl transition shadow-lg shadow-gold-500/10"
          >
            Publicar Casting
          </button>
        </form>
      )}
    </div>
  );
}

/* ==================== TALENT BANK VIEW ==================== */
export function TalentBankView() {
  const { users, setView, setSelectedChatUserId } = useAppStore();
  const [search, setSearch] = useState('');

  const talents = users.filter(u => u.role === 'talent' && u.name.toLowerCase().includes(search.toLowerCase()));

  const handleMessage = (id: string) => {
    setSelectedChatUserId(id);
    setView('mensagens');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
        <div>
          <h2 className="font-display text-xl font-black text-stone-900 leading-none">Banco de Talentos</h2>
          <p className="text-xs text-stone-500 font-semibold mt-1">Pesquise e entre em contacto com os atores e atrizes registados na plataforma.</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Pesquisar talento por nome..."
          className="w-full pl-11 pr-5 py-3 border border-stone-200 bg-white rounded-2xl font-sans text-sm focus:outline-none"
        />
      </div>

      {talents.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center text-stone-400 text-sm">
          Nenhum talento registado na plataforma de momento.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {talents.map((t) => (
            <div key={t.id} className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm flex flex-col items-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-stone-100 border border-stone-200 overflow-hidden flex items-center justify-center font-bold text-stone-500 text-lg uppercase">
                {t.name.slice(0, 2)}
              </div>
              <div>
                <h4 className="font-display font-extrabold text-stone-900 text-sm">{t.name}</h4>
                <p className="text-xs text-stone-500 font-medium">{t.category || 'Talento'}</p>
                <p className="text-[10px] text-stone-400 font-semibold flex items-center justify-center gap-1 mt-1">
                  <MapPin className="w-3 h-3 text-stone-300" /> {t.city || 'Luanda'}
                </p>
              </div>

              <button
                onClick={() => handleMessage(t.id)}
                className="w-full py-2 bg-stone-900 hover:bg-stone-800 text-white font-display text-xs font-bold rounded-lg transition"
              >
                Enviar Mensagem
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==================== COMPANY PROFILE VIEW ==================== */
export function CompanyProfileView() {
  const { activeUser } = useAppStore();
  const [desc, setDesc] = useState(activeUser?.companyDescription || 'Empresa de produção criativa de cinema e publicidade em Luanda, focada em contar histórias autênticas e descobrir novos rostos.');
  const [phone, setPhone] = useState('923 000 000');
  const [success, setSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUser) return;
    
    const updated = { ...activeUser, companyDescription: desc };
    if (typeof window !== 'undefined') {
      localStorage.setItem('vanguarda_session', JSON.stringify(updated));
      const stored = localStorage.getItem('vanguarda_users');
      if (stored) {
        const parsed = JSON.parse(stored);
        localStorage.setItem('vanguarda_users', JSON.stringify(parsed.map((u: any) => u.id === activeUser.id ? updated : u)));
      }
    }
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white border border-stone-200/80 rounded-2xl p-6 shadow-sm space-y-6">
      <div className="border-b border-stone-100 pb-3">
        <h2 className="font-display text-xl font-black text-stone-900 leading-tight">Perfil da Empresa</h2>
        <p className="text-xs text-stone-500 font-semibold font-sans">Gerencie as informações institucionais visíveis aos talentos.</p>
      </div>

      {success && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>Informações salvas com sucesso!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Nome da Produtora</label>
          <input
            type="text"
            value={activeUser?.name || ''}
            className="w-full px-4 py-2.5 border border-stone-100 bg-stone-50 text-stone-400 rounded-xl text-sm cursor-not-allowed focus:outline-none"
            disabled
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Sobre a Empresa (Descrição)</label>
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={4}
            className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none resize-none"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Telefone de Contacto</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">Cidade Sede</label>
            <input
              type="text"
              value={activeUser?.city || 'Luanda'}
              className="w-full px-4 py-2.5 border border-stone-100 bg-stone-50 text-stone-400 rounded-xl text-sm cursor-not-allowed focus:outline-none"
              disabled
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-white font-display text-sm font-bold rounded-xl transition"
        >
          Salvar Informações
        </button>
      </form>
    </div>
  );
}

/* ==================== ANALYTICS REPORTS VIEW ==================== */
export function AnalyticsReportsView() {
  return (
    <div className="max-w-4xl mx-auto space-y-6" id="analytics-view">
      <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm">
        <h2 className="font-display text-xl font-black text-stone-900 leading-none">Relatórios e Estatísticas</h2>
        <p className="text-xs text-stone-500 font-semibold mt-1">Visualize dados de desempenho da sua conta de forma analítica.</p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200/80 p-12 text-center flex flex-col items-center justify-center space-y-4">
        <BarChart3 className="w-12 h-12 text-stone-300" />
        <div>
          <h4 className="font-display font-bold text-sm text-stone-800">Estado Inicial Limpo</h4>
          <p className="text-xs text-stone-500 max-w-sm mt-1 font-sans">
            Ainda não existem estatísticas ou logs de desempenho suficientes para construir relatórios analíticos de visualizações, candidaturas ou interações. Continue utilizando a plataforma!
          </p>
        </div>
      </div>
    </div>
  );
}

/* ==================== SETTINGS VIEW ==================== */
export function SettingsView() {
  const [dark, setDark] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white border border-stone-200/80 rounded-2xl p-6 shadow-sm space-y-6">
      <div className="border-b border-stone-100 pb-3">
        <h2 className="font-display text-xl font-black text-stone-900 leading-tight">Definições da Conta</h2>
        <p className="text-xs text-stone-500 font-semibold font-sans">Gerencie as preferências globais do seu workspace e segurança.</p>
      </div>

      {success && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>Definições salvas com sucesso!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        <div className="space-y-3 pb-4 border-b border-stone-100">
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-stone-400">Preferências do Sistema</h3>
          
          <div className="flex items-center justify-between py-1.5">
            <div>
              <h4 className="text-sm font-bold text-stone-800">Tema Escuro (Dark Mode)</h4>
              <p className="text-[10px] text-stone-400 font-semibold">Alterar a paleta visual principal para tons noturnos.</p>
            </div>
            <button
              type="button"
              onClick={() => setDark(!dark)}
              className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 ${dark ? 'bg-gold-500' : 'bg-stone-200'}`}
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${dark ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-stone-400">Notificações por Email</h3>
          <div className="space-y-2">
            {[
              { id: 'n1', label: 'Novos castings disponíveis', desc: 'Receber alertas de publicações correspondentes ao seu perfil.' },
              { id: 'n2', label: 'Mensagens diretas de produtoras', desc: 'Ser alertado quando receber mensagens ou propostas no chat.' }
            ].map((n) => (
              <label key={n.id} className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="mt-1 accent-gold-500 rounded border-stone-300" />
                <div>
                  <h4 className="text-xs font-bold text-stone-800">{n.label}</h4>
                  <p className="text-[10px] text-stone-400 font-medium">{n.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-stone-900 hover:bg-stone-800 text-white font-display text-sm font-bold rounded-xl transition"
        >
          Guardar Configurações
        </button>
      </form>
    </div>
  );
}
