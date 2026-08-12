'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { motion } from 'motion/react';
import { Camera, Film, Mic, UserPlus, LogIn, ChevronRight, AlertCircle, ShieldCheck } from 'lucide-react';

export default function AuthScreen() {
  const { login, signup } = useAppStore();
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [role, setRole] = useState<'talent' | 'producer'>('talent');
  
  // Fields
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('Luanda');
  const [category, setCategory] = useState('Atriz');
  const [error, setError] = useState<string | null>(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const slides = [
    {
      title: "Descubra talentos. Encontre oportunidades. Construa a sua carreira.",
      subtitle: "A maior plataforma de talentos e casting da indústria criativa."
    },
    {
      title: "Crie o seu portfólio profissional em minutos.",
      subtitle: "Mostre o seu melhor trabalho e seja descoberto por produtoras de prestígio."
    },
    {
      title: "Realize audições online a partir de qualquer lugar.",
      subtitle: "Grave e submeta as suas apresentações em vídeo de forma rápida e segura."
    }
  ];

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError('Por favor preencha todos os campos.');
      return;
    }
    const success = login(email, password);
    if (!success) {
      setError('Credenciais incorretas ou utilizador inexistente. Registe-se na aba "Criar conta"!');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name || !username || !email || !password) {
      setError('Por favor preencha todos os campos obrigatórios.');
      return;
    }
    const success = signup({
      name,
      username,
      email,
      role,
      city,
      category: role === 'talent' ? category : undefined,
      avatar: null,
      coverImage: null
    });
    if (!success) {
      setError('Este email ou nome de utilizador já está registado.');
    }
  };

  return (
    <main id="auth-screen" className="min-h-screen w-full flex bg-stone-50 overflow-hidden">
      {/* Left side: Cinematic Dark Panel */}
      <section className="hidden md:flex w-1/2 bg-brand-dark text-white flex-col justify-between p-12 relative overflow-hidden">
        {/* Abstract Cinematic Background overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/80 z-10" />
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#F5B814_1px,transparent_1px)] [background-size:16px_16px] z-0" />
        
        {/* Animated ambient backdrop representing screen images */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 opacity-30 z-0 flex gap-4 p-8 items-end justify-center select-none">
          <div className="w-1/3 h-64 bg-stone-800 rounded-lg border border-stone-700/50 flex flex-col items-center justify-center text-stone-500">
            <Camera className="w-8 h-8 mb-2" />
            <span className="text-xs">Cinema</span>
          </div>
          <div className="w-1/3 h-80 bg-stone-800 rounded-lg border border-stone-700/50 flex flex-col items-center justify-center text-stone-500">
            <Film className="w-8 h-8 mb-2" />
            <span className="text-xs">Casting</span>
          </div>
          <div className="w-1/3 h-72 bg-stone-800 rounded-lg border border-stone-700/50 flex flex-col items-center justify-center text-stone-500">
            <Mic className="w-8 h-8 mb-2" />
            <span className="text-xs">Teatro</span>
          </div>
        </div>

        {/* Brand Logo */}
        <div className="z-20 flex items-center">
          <span className="font-display text-2xl font-extrabold tracking-wider text-white">
            VANGUARDA<span className="text-gold-500">_CAST</span>
          </span>
        </div>

        {/* Middle Slider Content */}
        <div className="z-20 my-auto max-w-xl">
          <motion.div
            key={activeSlide}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <h1 className="font-display text-4xl lg:text-5xl font-bold leading-tight text-white tracking-tight">
              {slides[activeSlide].title}
            </h1>
            <p className="text-lg text-stone-300 font-sans font-light">
              {slides[activeSlide].subtitle}
            </p>
          </motion.div>
        </div>

        {/* Footer Slider Dots */}
        <div className="z-20 flex items-center justify-between">
          <div className="flex gap-2">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveSlide(idx)}
                className={`h-2 transition-all duration-300 rounded-full ${
                  activeSlide === idx ? 'w-8 bg-gold-500' : 'w-2 bg-stone-600'
                }`}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
          <p className="text-xs text-stone-500 font-sans tracking-wider">
            © 2026 Vanguarda Cast. Todos os direitos reservados.
          </p>
        </div>
      </section>

      {/* Right side: Modern Form Panel */}
      <section className="w-full md:w-1/2 flex flex-col justify-center px-6 sm:px-12 md:px-16 lg:px-24 py-12 relative overflow-y-auto">
        <div className="max-w-md w-full mx-auto space-y-8">
          
          {/* Tabs header conforming to design */}
          <div className="flex border-b border-stone-200">
            <button
              onClick={() => { setActiveTab('signin'); setError(null); }}
              className={`flex-1 pb-4 text-center font-display text-lg font-bold transition-all relative ${
                activeTab === 'signin' ? 'text-stone-900' : 'text-stone-400 hover:text-stone-600'
              }`}
            >
              Entrar
              {activeTab === 'signin' && (
                <motion.div
                  layoutId="activeTabUnderline"
                  className="absolute bottom-0 inset-x-0 h-1 bg-gold-500"
                />
              )}
            </button>
            <button
              onClick={() => { setActiveTab('signup'); setError(null); }}
              className={`flex-1 pb-4 text-center font-display text-lg font-bold transition-all relative ${
                activeTab === 'signup' ? 'text-stone-900' : 'text-stone-400 hover:text-stone-600'
              }`}
            >
              Criar conta
              {activeTab === 'signup' && (
                <motion.div
                  layoutId="activeTabUnderline"
                  className="absolute bottom-0 inset-x-0 h-1 bg-gold-500"
                />
              )}
            </button>
          </div>

          {/* Alert Message */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Social Sign In Block (Direct translation of image 1) */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setError('A autenticação social está indisponível. Por favor use os campos abaixo para registo/login local.')}
              className="w-full py-3 px-4 border border-stone-200 hover:bg-stone-50 rounded-xl font-sans text-sm font-medium text-stone-700 transition flex items-center justify-center gap-3"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.14-5.113 4.14A5.556 5.556 0 0 1 8.4 12.975a5.556 5.556 0 0 1 5.614-5.564c1.47 0 2.8.5 3.84 1.488l2.94-2.937C18.91 4.164 16.63 3 14.014 3 9.04 3 5 7.03 5 12c0 4.97 4.04 9 9.014 9 4.71 0 8.74-3.39 8.74-9.025 0-.585-.05-1.155-.13-1.69H12.24Z"
                />
              </svg>
              Entrar com Google
            </button>
            <button
              type="button"
              onClick={() => setError('A autenticação social está indisponível. Por favor use os campos abaixo para registo/login local.')}
              className="w-full py-3 px-4 border border-stone-200 hover:bg-stone-50 rounded-xl font-sans text-sm font-medium text-stone-700 transition flex items-center justify-center gap-3"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#1877F2">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              Entrar com Facebook
            </button>
          </div>

          {/* Separator */}
          <div className="flex items-center gap-4 text-xs text-stone-400 uppercase tracking-wider">
            <div className="h-px flex-1 bg-stone-200" />
            <span>ou</span>
            <div className="h-px flex-1 bg-stone-200" />
          </div>

          {/* Forms */}
          {activeTab === 'signin' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                  Email ou nome de utilizador
                </label>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo@vanguarda.com"
                  className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/50 bg-stone-50 font-sans text-sm text-stone-800 placeholder-stone-400 transition"
                  required
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Senha
                  </label>
                  <a
                    href="#forgot"
                    onClick={(e) => { e.preventDefault(); setError('Funcionalidade de recuperação indisponível nesta demonstração limpa.'); }}
                    className="text-xs text-stone-500 hover:text-stone-800 transition"
                  >
                    Esqueceu a senha?
                  </a>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Introduza a sua senha"
                  className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/50 bg-stone-50 font-sans text-sm text-stone-800 placeholder-stone-400 transition"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-6 bg-gold-500 hover:bg-gold-600 text-stone-950 font-display text-base font-bold rounded-xl shadow-lg shadow-gold-500/15 hover:shadow-gold-500/25 transition duration-300 flex items-center justify-center gap-2"
              >
                <LogIn className="w-5 h-5" />
                Entrar
              </button>

              <p className="text-center text-sm text-stone-500">
                Não tem uma conta?{' '}
                <button
                  type="button"
                  onClick={() => setActiveTab('signup')}
                  className="text-stone-900 font-bold hover:underline transition"
                >
                  Criar conta
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-5">
              
              {/* Role selector inside Sign Up (Talento vs Produtora) */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3 text-center">
                  Escolha o seu perfil na plataforma
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('talent')}
                    className={`py-3.5 px-4 border rounded-xl font-sans text-sm font-semibold flex flex-col items-center justify-center gap-2 transition duration-200 ${
                      role === 'talent'
                        ? 'border-gold-500 bg-gold-50/50 text-stone-900'
                        : 'border-stone-200 hover:border-stone-300 text-stone-500 bg-white'
                    }`}
                  >
                    <Film className="w-5 h-5 text-gold-500" />
                    Sou Talento
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('producer')}
                    className={`py-3.5 px-4 border rounded-xl font-sans text-sm font-semibold flex flex-col items-center justify-center gap-2 transition duration-200 ${
                      role === 'producer'
                        ? 'border-gold-500 bg-gold-50/50 text-stone-900'
                        : 'border-stone-200 hover:border-stone-300 text-stone-500 bg-white'
                    }`}
                  >
                    <ShieldCheck className="w-5 h-5 text-gold-500" />
                    Sou Produtora
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                  Nome completo ou Empresa
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ex: Ana Silva ou Produtora Angola"
                  className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/50 bg-stone-50 font-sans text-sm text-stone-800 placeholder-stone-400 transition"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                    Nome de utilizador
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ex: anasilva"
                    className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/50 bg-stone-50 font-sans text-sm text-stone-800 placeholder-stone-400 transition"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                    Cidade
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/50 bg-stone-50 font-sans text-sm text-stone-800 transition"
                  >
                    <option value="Luanda">Luanda</option>
                    <option value="Benguela">Benguela</option>
                    <option value="Huambo">Huambo</option>
                    <option value="Lubango">Lubango</option>
                    <option value="Cabinda">Cabinda</option>
                  </select>
                </div>
              </div>

              {role === 'talent' && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                    Categoria Artística Principal
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/50 bg-stone-50 font-sans text-sm text-stone-800 transition"
                  >
                    <option value="Atriz">Atriz</option>
                    <option value="Ator">Ator</option>
                    <option value="Apresentadora">Apresentadora</option>
                    <option value="Apresentador">Apresentador</option>
                    <option value="Modelo">Modelo</option>
                    <option value="Voz-Off">Voz-Off</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo@vanguarda.com"
                  className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/50 bg-stone-50 font-sans text-sm text-stone-800 placeholder-stone-400 transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                  Senha
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full px-4 py-3 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/50 bg-stone-50 font-sans text-sm text-stone-800 placeholder-stone-400 transition"
                  minLength={6}
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-6 bg-gold-500 hover:bg-gold-600 text-stone-950 font-display text-base font-bold rounded-xl shadow-lg shadow-gold-500/15 hover:shadow-gold-500/25 transition duration-300 flex items-center justify-center gap-2"
              >
                <UserPlus className="w-5 h-5" />
                Criar conta
              </button>

              <p className="text-center text-sm text-stone-500">
                Já tem uma conta?{' '}
                <button
                  type="button"
                  onClick={() => setActiveTab('signin')}
                  className="text-stone-900 font-bold hover:underline transition"
                >
                  Entrar
                </button>
              </p>
            </form>
          )}

        </div>
      </section>
    </main>
  );
}
