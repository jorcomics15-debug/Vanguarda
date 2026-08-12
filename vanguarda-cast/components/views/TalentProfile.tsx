'use client';

import React, { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { User, Experience, Education, SkillItem } from '@/lib/types';
import { 
  CheckCircle2, MapPin, Edit3, Briefcase, Award, Languages, 
  Ruler, Clock, DollarSign, Calendar, Instagram, Youtube, Facebook,
  X, Users, Plus, Trash2, ArrowUp, ArrowDown, ExternalLink, Globe, 
  Phone, Sparkles, Bold, Italic, List, UserCheck, Heart, User as UserIcon
} from 'lucide-react';

export default function TalentProfile() {
  const { 
    activeUser, 
    updateUserProfile, 
    followers, 
    users, 
    followUser, 
    unfollowUser,
    setView 
  } = useAppStore();

  const [profileUploading, setProfileUploading] = useState<'avatar' | 'cover' | null>(null);
  const [profileUploadError, setProfileUploadError] = useState<string | null>(null);

  const handleProfileImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'cover') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setProfileUploading(type);
    setProfileUploadError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        if (type === 'avatar') {
          if (activeUser?.avatar && activeUser.avatar.startsWith('/uploads/')) {
            fetch('/api/delete-file', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url: activeUser.avatar })
            }).catch(() => {});
          }
          updateUserProfile({ avatar: data.url });
        } else {
          if (activeUser?.coverImage && activeUser.coverImage.startsWith('/uploads/')) {
            fetch('/api/delete-file', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url: activeUser.coverImage })
            }).catch(() => {});
          }
          updateUserProfile({ coverImage: data.url });
        }
      } else {
        setProfileUploadError(data.error || 'Erro ao carregar imagem.');
      }
    } catch (err) {
      setProfileUploadError('Erro na ligação ao carregar imagem.');
    } finally {
      setProfileUploading(null);
      e.target.value = '';
    }
  };

  const [activeTab, setActiveTab] = useState<'about' | 'experience' | 'education' | 'skills' | 'general'>('about');
  const [showFollowsModal, setShowFollowsModal] = useState(false);
  const [modalType, setModalType] = useState<'followers' | 'following'>('followers');

  // Modals visibility state
  const [isBioModalOpen, setIsBioModalOpen] = useState(false);
  const [isExperienceModalOpen, setIsExperienceModalOpen] = useState(false);
  const [isEducationModalOpen, setIsEducationModalOpen] = useState(false);
  const [isSkillsModalOpen, setIsSkillsModalOpen] = useState(false);
  const [isGeneralModalOpen, setIsGeneralModalOpen] = useState(false);

  // Active items for editing
  const [editingExperience, setEditingExperience] = useState<Experience | null>(null);
  const [editingEducation, setEditingEducation] = useState<Education | null>(null);

  // Form Fields State
  // 1. About/Bio
  const [bioText, setBioText] = useState(activeUser?.bio || '');
  
  // 2. Experience
  const [expRole, setExpRole] = useState('');
  const [expCompany, setExpCompany] = useState('');
  const [expLocation, setExpLocation] = useState('');
  const [expJobType, setExpJobType] = useState('Presencial');
  const [expStartDate, setExpStartDate] = useState('');
  const [expEndDate, setExpEndDate] = useState('');
  const [expCurrent, setExpCurrent] = useState(false);
  const [expDescription, setExpDescription] = useState('');

  // 3. Education
  const [eduInstitution, setEduInstitution] = useState('');
  const [eduCourse, setEduCourse] = useState('');
  const [eduDegree, setEduDegree] = useState('');
  const [eduField, setEduField] = useState('');
  const [eduStartDate, setEduStartDate] = useState('');
  const [eduEndDate, setEduEndDate] = useState('');
  const [eduDescription, setEduDescription] = useState('');

  // 4. Skills
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillProficiency, setNewSkillProficiency] = useState<'iniciante' | 'intermédio' | 'avançado' | 'especialista'>('intermédio');

  // 5. General Info & Socials
  const [genName, setGenName] = useState(activeUser?.name || '');
  const [genArtisticName, setGenArtisticName] = useState(activeUser?.artisticName || '');
  const [genCategory, setGenCategory] = useState(activeUser?.category || 'Atriz');
  const [genGender, setGenGender] = useState(activeUser?.gender || 'Feminino');
  const [genBirthDate, setGenBirthDate] = useState(activeUser?.birthDate || '');
  const [genCity, setGenCity] = useState(activeUser?.city || 'Luanda');
  const [genCountry, setGenCountry] = useState(activeUser?.country || 'Angola');
  const [genNationality, setGenNationality] = useState(activeUser?.nationality || 'Angolana');
  const [genContact, setGenContact] = useState(activeUser?.contact || '');
  const [genLanguages, setGenLanguages] = useState(activeUser?.languages || 'Português, Inglês');
  const [genHeight, setGenHeight] = useState(activeUser?.height || '1,68 m');
  const [genAvailability, setGenAvailability] = useState(activeUser?.availability || 'Imediata');
  const [genCachet, setGenCachet] = useState(activeUser?.cachet || 'Sob consulta');
  
  const [genWebsite, setGenWebsite] = useState(activeUser?.website || '');
  const [genInstagram, setGenInstagram] = useState(activeUser?.instagramUrl || '');
  const [genYoutube, setGenYoutube] = useState(activeUser?.youtubeUrl || '');
  const [genFacebook, setGenFacebook] = useState(activeUser?.facebookUrl || '');

  if (!activeUser) return null;

  const experiencesList = activeUser.experiences || [];
  const educationsList = activeUser.education || [];
  const skillsList = activeUser.skillsList || [];

  // Biography Character limit
  const bioLimit = 1000;

  // Markdown Formatter helper for Bio text box
  const injectFormatting = (type: 'bold' | 'italic' | 'bullet') => {
    let wrap = '';
    if (type === 'bold') wrap = '**';
    if (type === 'italic') wrap = '*';
    if (type === 'bullet') wrap = '\n- ';

    if (type === 'bullet') {
      setBioText(prev => prev + wrap + 'Item');
    } else {
      setBioText(prev => prev + wrap + 'Texto' + wrap);
    }
  };

  // Simple and ultra-clean Markdown Parser
  const parseBioToHtml = (text: string) => {
    if (!text) return '<p class="text-stone-400 italic">Nenhuma biografia disponível. Clique em editar para escrever sobre si.</p>';
    
    let escaped = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    
    // Bold
    escaped = escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    escaped = escaped.replace(/__(.*?)__/g, '<strong>$1</strong>');
    
    // Italic
    escaped = escaped.replace(/\*(.*?)\*/g, '<em>$1</em>');
    escaped = escaped.replace(/_(.*?)_/g, '<em>$1</em>');
    
    // Bullet points to lists
    const lines = escaped.split('\n');
    const formattedLines = lines.map(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith('- ')) {
        return `<li class="ml-5 list-disc text-stone-600 mb-1">${trimmed.substring(2)}</li>`;
      }
      if (trimmed.startsWith('* ')) {
        return `<li class="ml-5 list-disc text-stone-600 mb-1">${trimmed.substring(2)}</li>`;
      }
      return trimmed === '' ? '<div class="h-2"></div>' : `<p class="mb-2 text-stone-600">${trimmed}</p>`;
    });
    
    return formattedLines.join('');
  };

  // Save Biography
  const handleSaveBio = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ bio: bioText.slice(0, bioLimit) });
    setIsBioModalOpen(false);
  };

  // Delete Biography content
  const handleDeleteBio = () => {
    if (confirm('Tem a certeza que deseja eliminar toda a sua biografia?')) {
      setBioText('');
      updateUserProfile({ bio: '' });
    }
  };

  // Experience Handlers
  const openAddExperience = () => {
    setEditingExperience(null);
    setExpRole('');
    setExpCompany('');
    setExpLocation('');
    setExpJobType('Presencial');
    setExpStartDate('');
    setExpEndDate('');
    setExpCurrent(false);
    setExpDescription('');
    setIsExperienceModalOpen(true);
  };

  const openEditExperience = (exp: Experience) => {
    setEditingExperience(exp);
    setExpRole(exp.role);
    setExpCompany(exp.company);
    setExpLocation(exp.location);
    setExpJobType(exp.jobType);
    setExpStartDate(exp.startDate);
    setExpEndDate(exp.endDate);
    setExpCurrent(exp.current);
    setExpDescription(exp.description);
    setIsExperienceModalOpen(true);
  };

  const handleSaveExperience = (e: React.FormEvent) => {
    e.preventDefault();
    let updated: Experience[];

    if (editingExperience) {
      updated = experiencesList.map(item => 
        item.id === editingExperience.id 
          ? {
              ...item,
              role: expRole,
              company: expCompany,
              location: expLocation,
              jobType: expJobType,
              startDate: expStartDate,
              endDate: expCurrent ? 'Presente' : expEndDate,
              current: expCurrent,
              description: expDescription
            }
          : item
      );
    } else {
      const newItem: Experience = {
        id: 'exp_' + Math.random().toString(36).substr(2, 9),
        role: expRole,
        company: expCompany,
        location: expLocation,
        jobType: expJobType,
        startDate: expStartDate,
        endDate: expCurrent ? 'Presente' : expEndDate,
        current: expCurrent,
        description: expDescription
      };
      updated = [...experiencesList, newItem];
    }

    updateUserProfile({ experiences: updated });
    setIsExperienceModalOpen(false);
  };

  const handleDeleteExperience = (id: string) => {
    if (confirm('Deseja eliminar esta experiência profissional?')) {
      const updated = experiencesList.filter(item => item.id !== id);
      updateUserProfile({ experiences: updated });
    }
  };

  const handleReorderExperience = (index: number, direction: 'up' | 'down') => {
    const list = [...experiencesList];
    if (direction === 'up' && index > 0) {
      const temp = list[index];
      list[index] = list[index - 1];
      list[index - 1] = temp;
    } else if (direction === 'down' && index < list.length - 1) {
      const temp = list[index];
      list[index] = list[index + 1];
      list[index + 1] = temp;
    }
    updateUserProfile({ experiences: list });
  };

  // Education Handlers
  const openAddEducation = () => {
    setEditingEducation(null);
    setEduInstitution('');
    setEduCourse('');
    setEduDegree('');
    setEduField('');
    setEduStartDate('');
    setEduEndDate('');
    setEduDescription('');
    setIsEducationModalOpen(true);
  };

  const openEditEducation = (edu: Education) => {
    setEditingEducation(edu);
    setEduInstitution(edu.institution);
    setEduCourse(edu.course);
    setEduDegree(edu.degree);
    setEduField(edu.fieldOfStudy);
    setEduStartDate(edu.startDate);
    setEduEndDate(edu.endDate);
    setEduDescription(edu.description);
    setIsEducationModalOpen(true);
  };

  const handleSaveEducation = (e: React.FormEvent) => {
    e.preventDefault();
    let updated: Education[];

    if (editingEducation) {
      updated = educationsList.map(item => 
        item.id === editingEducation.id 
          ? {
              ...item,
              institution: eduInstitution,
              course: eduCourse,
              degree: eduDegree,
              fieldOfStudy: eduField,
              startDate: eduStartDate,
              endDate: eduEndDate,
              description: eduDescription
            }
          : item
      );
    } else {
      const newItem: Education = {
        id: 'edu_' + Math.random().toString(36).substr(2, 9),
        institution: eduInstitution,
        course: eduCourse,
        degree: eduDegree,
        fieldOfStudy: eduField,
        startDate: eduStartDate,
        endDate: eduEndDate,
        description: eduDescription
      };
      updated = [...educationsList, newItem];
    }

    updateUserProfile({ education: updated });
    setIsEducationModalOpen(false);
  };

  const handleDeleteEducation = (id: string) => {
    if (confirm('Deseja eliminar esta formação académica?')) {
      const updated = educationsList.filter(item => item.id !== id);
      updateUserProfile({ education: updated });
    }
  };

  const handleReorderEducation = (index: number, direction: 'up' | 'down') => {
    const list = [...educationsList];
    if (direction === 'up' && index > 0) {
      const temp = list[index];
      list[index] = list[index - 1];
      list[index - 1] = temp;
    } else if (direction === 'down' && index < list.length - 1) {
      const temp = list[index];
      list[index] = list[index + 1];
      list[index + 1] = temp;
    }
    updateUserProfile({ education: list });
  };

  // Skills Handlers
  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;

    // Avoid duplicate skill names
    if (skillsList.some(s => s.name.toLowerCase() === newSkillName.trim().toLowerCase())) {
      alert('Já possui essa competência adicionada.');
      return;
    }

    const newItem: SkillItem = {
      id: 'skill_' + Math.random().toString(36).substr(2, 9),
      name: newSkillName.trim(),
      proficiency: newSkillProficiency
    };

    const updated = [...skillsList, newItem];
    updateUserProfile({ skillsList: updated });
    setNewSkillName('');
  };

  const handleDeleteSkill = (id: string) => {
    const updated = skillsList.filter(s => s.id !== id);
    updateUserProfile({ skillsList: updated });
  };

  // General & Social Information Handler
  const handleSaveGeneralAndSocials = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: genName,
      artisticName: genArtisticName,
      category: genCategory,
      gender: genGender,
      birthDate: genBirthDate,
      city: genCity,
      country: genCountry,
      nationality: genNationality,
      contact: genContact,
      languages: genLanguages,
      height: genHeight,
      availability: genAvailability,
      cachet: genCachet,
      website: genWebsite,
      instagramUrl: genInstagram,
      youtubeUrl: genYoutube,
      facebookUrl: genFacebook
    });
    setIsGeneralModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto" id="profile-workspace">
      
      {/* Profile Header Card Frame */}
      <section className="bg-white border border-stone-200/80 rounded-2xl overflow-hidden shadow-sm relative">
        
        {/* Hidden inputs for profile image uploading */}
        <input
          type="file"
          id="profile-avatar-input"
          className="hidden"
          accept="image/png, image/jpeg, image/jpg, image/webp"
          onChange={(e) => handleProfileImageUpload(e, 'avatar')}
        />
        <input
          type="file"
          id="profile-cover-input"
          className="hidden"
          accept="image/png, image/jpeg, image/jpg, image/webp"
          onChange={(e) => handleProfileImageUpload(e, 'cover')}
        />

        {/* Landscape Cinematic Cover Banner */}
        <div className="h-48 relative overflow-hidden bg-gradient-to-r from-stone-900 via-stone-800 to-stone-950">
          {activeUser.coverImage ? (
            <img src={activeUser.coverImage} alt="Capa" className="w-full h-full object-cover" />
          ) : (
            <>
              <div className="absolute inset-0 bg-black/40" />
              <div className="absolute inset-0 bg-[radial-gradient(#F5B814_1px,transparent_1px)] [background-size:24px_24px] opacity-10" />
            </>
          )}

          {/* Change cover button */}
          <button
            type="button"
            onClick={() => document.getElementById('profile-cover-input')?.click()}
            className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white font-sans text-[11px] font-bold py-1.5 px-3 rounded-xl border border-white/20 transition flex items-center gap-1.5 cursor-pointer z-10"
          >
            <Edit3 className="w-3.5 h-3.5 text-white" />
            <span>{profileUploading === 'cover' ? 'A carregar...' : 'Alterar Capa'}</span>
          </button>
        </div>

        {/* Profile Info Overlay Container */}
        <div className="px-6 pb-6 pt-2 relative flex flex-col md:flex-row items-start gap-5">
          {/* Avatar overlapped circle */}
          <div className="w-28 h-28 rounded-full bg-stone-100 border-4 border-white shadow-md overflow-hidden relative shrink-0 -mt-14 uppercase font-display font-black text-4xl text-stone-600 flex items-center justify-center group">
            {activeUser.avatar ? (
              <img src={activeUser.avatar} alt={activeUser.name} className="w-full h-full object-cover" />
            ) : (
              activeUser.name.slice(0, 2)
            )}
            
            {/* Edit Avatar overlay on hover */}
            <button
              type="button"
              onClick={() => document.getElementById('profile-avatar-input')?.click()}
              className="absolute inset-0 bg-black/55 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition duration-200 cursor-pointer"
              title="Alterar Foto de Perfil"
            >
              <Edit3 className="w-4 h-4 text-white" />
              <span className="text-[9px] font-black tracking-wide uppercase mt-1">
                {profileUploading === 'avatar' ? 'A carregar...' : 'Alterar'}
              </span>
            </button>
          </div>

          {/* Core Info details panel */}
          <div className="flex-1 min-w-0 space-y-2">
            {profileUploadError && (
              <div className="bg-red-50 border border-red-200 text-red-800 text-xs font-bold px-3 py-2 rounded-xl flex items-center justify-between mb-2">
                <span>{profileUploadError}</span>
                <button type="button" onClick={() => setProfileUploadError(null)} className="hover:underline text-[10px]">Fechar</button>
              </div>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-2xl font-black text-stone-900 leading-none">
                {activeUser.artisticName || activeUser.name}
              </h1>
              {/* Verification blue checkmark conforming to design */}
              <CheckCircle2 className="w-5 h-5 text-blue-500 fill-blue-500 stroke-white shrink-0" />
            </div>

            <div className="flex flex-col gap-1">
              <p className="text-sm font-bold text-stone-500">
                {activeUser.category || 'Atriz'}
              </p>
              {activeUser.artisticName && (
                <p className="text-xs text-stone-400 font-semibold">
                  Nome oficial: <span className="font-bold text-stone-500">{activeUser.name}</span>
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-stone-400">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {activeUser.city || 'Luanda'}, {activeUser.country || 'Angola'}
              </span>
              <span className="flex items-center gap-1.5 text-emerald-600">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Disponível para novos projetos
              </span>
            </div>

            {/* Profile Action buttons conforming to Image 11 */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setIsGeneralModalOpen(true)}
                className="py-2.5 px-5 bg-gold-500 hover:bg-gold-600 text-stone-950 font-display text-xs font-black rounded-xl shadow-md shadow-gold-500/10 hover:shadow-gold-500/20 transition flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Editar Perfil
              </button>
              <button
                onClick={() => setView('portfolio')}
                className="py-2.5 px-5 border border-stone-200 hover:bg-stone-50 text-stone-700 font-display text-xs font-bold rounded-xl transition"
              >
                Ver Portfólio
              </button>
            </div>
          </div>

          {/* Social followers stats row conforming to Image 11 */}
          {(() => {
            const profileFollowers = followers.filter(f => f.followingId === activeUser.id);
            const profileFollowersCount = profileFollowers.length;
            const profileFollowing = followers.filter(f => f.followerId === activeUser.id);
            const profileFollowingCount = profileFollowing.length;

            return (
              <div className="grid grid-cols-4 gap-4 p-4 border border-stone-100 bg-stone-50/60 rounded-xl w-full md:w-auto shrink-0 divide-x divide-stone-200">
                <button 
                  onClick={() => { setModalType('followers'); setShowFollowsModal(true); }}
                  className="text-center px-3 first:pl-0 hover:opacity-80 transition cursor-pointer"
                >
                  <span className="block font-display text-sm font-black text-stone-900">{profileFollowersCount}</span>
                  <span className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider">Seguidores</span>
                </button>
                <button 
                  onClick={() => { setModalType('following'); setShowFollowsModal(true); }}
                  className="text-center px-3 hover:opacity-80 transition cursor-pointer"
                >
                  <span className="block font-display text-sm font-black text-stone-900">{profileFollowingCount}</span>
                  <span className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider">Seguindo</span>
                </button>
                <div className="text-center px-3">
                  <span className="block font-display text-sm font-black text-stone-900">{activeUser.projects || '28'}</span>
                  <span className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider">Projetos</span>
                </div>
                <div className="text-center px-3">
                  <span className="block font-display text-sm font-black text-stone-900">{activeUser.rating || '4.8'}</span>
                  <span className="block text-[10px] font-bold text-stone-400 uppercase tracking-wider">Avaliações</span>
                </div>
              </div>
            );
          })()}

        </div>
      </section>

      {/* Main split grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: About Me Tabs & Information cards */}
        <section className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-stone-200/80 rounded-2xl shadow-sm overflow-hidden p-6 space-y-6">
            
            {/* Tabs Selector conforming to design layout */}
            <div className="flex border-b border-stone-100 flex-wrap">
              {[
                { id: 'about', label: 'Sobre' },
                { id: 'experience', label: 'Experiência' },
                { id: 'education', label: 'Formação' },
                { id: 'skills', label: 'Competências' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`pb-3 px-4 font-display text-sm font-bold transition-all relative ${
                    activeTab === tab.id ? 'text-stone-900' : 'text-stone-400 hover:text-stone-600'
                  }`}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <div className="absolute bottom-0 inset-x-0 h-0.5 bg-gold-500" />
                  )}
                </button>
              ))}
            </div>

            {/* Tab content wrappers */}
            <div className="font-sans text-sm leading-relaxed text-stone-600 font-medium">
              
              {/* TAB 1: ABOUT */}
              {activeTab === 'about' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-stone-100">
                    <h3 className="font-display font-black text-stone-900 text-sm flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-gold-500" />
                      Biografia Profissional
                    </h3>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setIsBioModalOpen(true)}
                        className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-50 rounded-lg transition"
                        title="Editar Biografia"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {activeUser.bio && (
                        <button 
                          onClick={handleDeleteBio}
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Eliminar Biografia"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="prose prose-sm max-w-none text-stone-600" dangerouslySetInnerHTML={{ __html: parseBioToHtml(activeUser.bio || '') }} />
                </div>
              )}

              {/* TAB 2: EXPERIENCE */}
              {activeTab === 'experience' && (
                <div className="space-y-5">
                  <div className="flex justify-between items-center pb-2 border-b border-stone-100">
                    <h3 className="font-display font-black text-stone-900 text-sm flex items-center gap-1.5">
                      <Briefcase className="w-4 h-4 text-gold-500" />
                      Histórico Profissional
                    </h3>
                    <button
                      onClick={openAddExperience}
                      className="py-1 px-3 bg-stone-950 text-white hover:bg-stone-850 rounded-lg text-xs font-black uppercase tracking-wider transition flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Adicionar
                    </button>
                  </div>

                  {experiencesList.length === 0 ? (
                    <div className="text-center py-12 text-stone-400 border border-dashed border-stone-200 rounded-xl bg-stone-50/40">
                      <Briefcase className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                      <p className="text-xs font-bold uppercase tracking-wider">Ainda não registou experiências profissionais.</p>
                      <button 
                        onClick={openAddExperience}
                        className="mt-2 text-xs text-gold-600 hover:text-gold-700 font-bold underline"
                      >
                        Adicione a sua primeira agora.
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {experiencesList.map((exp, idx) => (
                        <div 
                          key={exp.id} 
                          className="p-4 border border-stone-200/60 bg-stone-50/40 hover:bg-stone-50 rounded-xl transition flex items-start justify-between gap-4"
                        >
                          <div className="space-y-1.5 min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-black text-stone-900 text-sm">{exp.role}</h4>
                              <span className="text-[10px] bg-stone-100 text-stone-500 border border-stone-200/50 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                                {exp.jobType}
                              </span>
                            </div>
                            <p className="text-xs font-bold text-stone-600 flex items-center gap-1">
                              <span>{exp.company}</span>
                              {exp.location && (
                                <>
                                  <span className="text-stone-300">•</span>
                                  <span className="text-stone-400 font-semibold">{exp.location}</span>
                                </>
                              )}
                            </p>
                            <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">
                              {exp.startDate} — {exp.endDate}
                            </p>
                            {exp.description && (
                              <p className="text-xs text-stone-500 font-medium whitespace-pre-wrap pt-1.5 border-t border-stone-100">
                                {exp.description}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-col items-center gap-1 shrink-0">
                            {/* Reordering */}
                            <div className="flex gap-1">
                              <button 
                                onClick={() => handleReorderExperience(idx, 'up')}
                                disabled={idx === 0}
                                className={`p-1 rounded-md hover:bg-stone-100 transition ${idx === 0 ? 'text-stone-200' : 'text-stone-400 hover:text-stone-700'}`}
                                title="Mover para cima"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => handleReorderExperience(idx, 'down')}
                                disabled={idx === experiencesList.length - 1}
                                className={`p-1 rounded-md hover:bg-stone-100 transition ${idx === experiencesList.length - 1 ? 'text-stone-200' : 'text-stone-400 hover:text-stone-700'}`}
                                title="Mover para baixo"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {/* Actions */}
                            <div className="flex gap-1 border-t border-stone-100 pt-1 mt-1">
                              <button 
                                onClick={() => openEditExperience(exp)}
                                className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-md transition"
                                title="Editar"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => handleDeleteExperience(exp.id)}
                                className="p-1 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-md transition"
                                title="Eliminar"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: EDUCATION */}
              {activeTab === 'education' && (
                <div className="space-y-5">
                  <div className="flex justify-between items-center pb-2 border-b border-stone-100">
                    <h3 className="font-display font-black text-stone-900 text-sm flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-gold-500" />
                      Formação Académica
                    </h3>
                    <button
                      onClick={openAddEducation}
                      className="py-1 px-3 bg-stone-950 text-white hover:bg-stone-850 rounded-lg text-xs font-black uppercase tracking-wider transition flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Adicionar
                    </button>
                  </div>

                  {educationsList.length === 0 ? (
                    <div className="text-center py-12 text-stone-400 border border-dashed border-stone-200 rounded-xl bg-stone-50/40">
                      <Award className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                      <p className="text-xs font-bold uppercase tracking-wider">Ainda não registou a sua formação académica.</p>
                      <button 
                        onClick={openAddEducation}
                        className="mt-2 text-xs text-gold-600 hover:text-gold-700 font-bold underline"
                      >
                        Adicione a primeira formação agora.
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {educationsList.map((edu, idx) => (
                        <div 
                          key={edu.id} 
                          className="p-4 border border-stone-200/60 bg-stone-50/40 hover:bg-stone-50 rounded-xl transition flex items-start justify-between gap-4"
                        >
                          <div className="space-y-1.5 min-w-0 flex-1">
                            <h4 className="font-black text-stone-900 text-sm">{edu.course}</h4>
                            <p className="text-xs font-bold text-stone-600">
                              {edu.institution} {edu.degree && `• ${edu.degree}`}
                            </p>
                            {edu.fieldOfStudy && (
                              <p className="text-xs text-stone-500">Área de estudo: <span className="font-semibold">{edu.fieldOfStudy}</span></p>
                            )}
                            <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">
                              {edu.startDate} — {edu.endDate}
                            </p>
                            {edu.description && (
                              <p className="text-xs text-stone-500 font-medium whitespace-pre-wrap pt-1.5 border-t border-stone-100">
                                {edu.description}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-col items-center gap-1 shrink-0">
                            {/* Reordering */}
                            <div className="flex gap-1">
                              <button 
                                onClick={() => handleReorderEducation(idx, 'up')}
                                disabled={idx === 0}
                                className={`p-1 rounded-md hover:bg-stone-100 transition ${idx === 0 ? 'text-stone-200' : 'text-stone-400 hover:text-stone-700'}`}
                                title="Mover para cima"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => handleReorderEducation(idx, 'down')}
                                disabled={idx === educationsList.length - 1}
                                className={`p-1 rounded-md hover:bg-stone-100 transition ${idx === educationsList.length - 1 ? 'text-stone-200' : 'text-stone-400 hover:text-stone-700'}`}
                                title="Mover para baixo"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {/* Actions */}
                            <div className="flex gap-1 border-t border-stone-100 pt-1 mt-1">
                              <button 
                                onClick={() => openEditEducation(edu)}
                                className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-md transition"
                                title="Editar"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => handleDeleteEducation(edu.id)}
                                className="p-1 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-md transition"
                                title="Eliminar"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: SKILLS */}
              {activeTab === 'skills' && (
                <div className="space-y-5">
                  <div className="flex justify-between items-center pb-2 border-b border-stone-100">
                    <h3 className="font-display font-black text-stone-900 text-sm flex items-center gap-1.5">
                      <Languages className="w-4 h-4 text-gold-500" />
                      Competências & Níveis
                    </h3>
                  </div>

                  {/* Add skill form inline */}
                  <form onSubmit={handleAddSkill} className="flex gap-2 bg-stone-50 p-4 border border-stone-200/60 rounded-xl">
                    <div className="flex-1">
                      <input 
                        type="text"
                        value={newSkillName}
                        onChange={(e) => setNewSkillName(e.target.value)}
                        placeholder="Nome da Competência (ex: Canto, Improviso)"
                        className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                        required
                      />
                    </div>
                    <div>
                      <select
                        value={newSkillProficiency}
                        onChange={(e: any) => setNewSkillProficiency(e.target.value)}
                        className="px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                      >
                        <option value="iniciante">Iniciante</option>
                        <option value="intermédio">Intermédio</option>
                        <option value="avançado">Avançado</option>
                        <option value="especialista">Especialista</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="py-2 px-4 bg-stone-950 hover:bg-stone-850 text-white font-black text-xs uppercase tracking-wider rounded-lg transition flex items-center gap-1 shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Adicionar
                    </button>
                  </form>

                  {skillsList.length === 0 ? (
                    <div className="text-center py-10 text-stone-400">
                      Nenhuma competência artística registada. Introduza uma no campo acima!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {skillsList.map((skill) => {
                        let colorClass = 'bg-stone-100 text-stone-600 border-stone-200';
                        if (skill.proficiency === 'especialista') colorClass = 'bg-yellow-50 text-yellow-700 border-yellow-200';
                        if (skill.proficiency === 'avançado') colorClass = 'bg-blue-50 text-blue-700 border-blue-200';
                        if (skill.proficiency === 'intermédio') colorClass = 'bg-stone-100 text-stone-700 border-stone-200/70';

                        return (
                          <div 
                            key={skill.id}
                            className="p-3 border border-stone-150 bg-white rounded-xl flex items-center justify-between gap-2 shadow-sm"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-black text-stone-900 truncate">{skill.name}</p>
                              <span className={`inline-block mt-1 text-[9px] font-black uppercase tracking-wider border px-2 py-0.5 rounded ${colorClass}`}>
                                {skill.proficiency}
                              </span>
                            </div>
                            <button
                              onClick={() => handleDeleteSkill(skill.id)}
                              className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition shrink-0"
                              title="Remover Competência"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
              
            </div>

          </div>
        </section>

        {/* Right Side: Information Details Card & Social Links */}
        <section className="space-y-6">
          
          {/* Information properties sheet */}
          <div className="bg-white border border-stone-200/80 rounded-2xl shadow-sm p-5 space-y-5">
            <div className="flex justify-between items-center pb-3 border-b border-stone-100">
              <h3 className="font-display font-black text-stone-900 text-sm">
                Informações Gerais
              </h3>
              <button 
                onClick={() => setIsGeneralModalOpen(true)}
                className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-50 rounded-lg transition"
                title="Editar Informações"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 font-sans text-xs font-semibold text-stone-600">
              {[
                { label: 'Nome Artístico', val: activeUser.artisticName || 'Não definido', icon: UserIcon },
                { label: 'Género', val: activeUser.gender || 'Feminino', icon: Heart },
                { label: 'Nascimento', val: activeUser.birthDate || 'Não definido', icon: Calendar },
                { label: 'Cidade', val: activeUser.city || 'Luanda', icon: MapPin },
                { label: 'País', val: activeUser.country || 'Angola', icon: Globe },
                { label: 'Nacionalidade', val: activeUser.nationality || 'Angolana', icon: UserCheck },
                { label: 'Contacto Direto', val: activeUser.contact || activeUser.email, icon: Phone },
                { label: 'Idiomas', val: activeUser.languages || 'Português', icon: Languages },
                { label: 'Altura', val: activeUser.height || '1,68 m', icon: Ruler },
                { label: 'Disponibilidade', val: activeUser.availability || 'Imediata', icon: Clock },
                { label: 'Cachet', val: activeUser.cachet || 'Sob consulta', icon: DollarSign },
              ].map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <div key={idx} className="flex justify-between items-center py-0.5 border-b border-stone-50 pb-2 last:border-none last:pb-0">
                    <span className="text-stone-400 flex items-center gap-2">
                      <IconComponent className="w-4 h-4 text-stone-300 shrink-0" />
                      {item.label}
                    </span>
                    <span className="text-stone-900 font-bold truncate max-w-[140px]" title={item.val}>
                      {item.val}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Social icon channels sheet */}
          <div className="bg-white border border-stone-200/80 rounded-2xl shadow-sm p-5 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-stone-100">
              <h3 className="font-display font-black text-stone-900 text-sm">
                Redes & Links
              </h3>
            </div>
            
            <div className="space-y-2">
              {activeUser.website && (
                <a 
                  href={activeUser.website.startsWith('http') ? activeUser.website : `https://${activeUser.website}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 p-2.5 bg-stone-50 hover:bg-stone-100 rounded-xl text-xs font-bold text-stone-700 transition"
                >
                  <Globe className="w-4 h-4 text-stone-400" />
                  <span className="truncate flex-1">Website Oficial</span>
                  <ExternalLink className="w-3.5 h-3.5 text-stone-400" />
                </a>
              )}
              {activeUser.instagramUrl && (
                <a 
                  href={activeUser.instagramUrl.startsWith('http') ? activeUser.instagramUrl : `https://instagram.com/${activeUser.instagramUrl}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 p-2.5 bg-rose-50/40 hover:bg-rose-50/80 rounded-xl text-xs font-bold text-rose-700 transition"
                >
                  <Instagram className="w-4 h-4 text-rose-400" />
                  <span className="truncate flex-1">Instagram</span>
                  <ExternalLink className="w-3.5 h-3.5 text-rose-400" />
                </a>
              )}
              {activeUser.youtubeUrl && (
                <a 
                  href={activeUser.youtubeUrl.startsWith('http') ? activeUser.youtubeUrl : `https://youtube.com/${activeUser.youtubeUrl}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 p-2.5 bg-red-50/40 hover:bg-red-50/80 rounded-xl text-xs font-bold text-red-700 transition"
                >
                  <Youtube className="w-4 h-4 text-red-500" />
                  <span className="truncate flex-1">YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5 text-red-400" />
                </a>
              )}
              {activeUser.facebookUrl && (
                <a 
                  href={activeUser.facebookUrl.startsWith('http') ? activeUser.facebookUrl : `https://facebook.com/${activeUser.facebookUrl}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 p-2.5 bg-blue-50/40 hover:bg-blue-50/80 rounded-xl text-xs font-bold text-blue-700 transition"
                >
                  <Facebook className="w-4 h-4 text-blue-500" />
                  <span className="truncate flex-1">Facebook</span>
                  <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
                </a>
              )}
              
              {!activeUser.website && !activeUser.instagramUrl && !activeUser.youtubeUrl && !activeUser.facebookUrl && (
                <p className="text-xs text-stone-400 italic text-center py-2">
                  Nenhum link social adicionado. Clique no botão de edição de Informações para adicionar.
                </p>
              )}
            </div>
          </div>
        </section>

      </div>

      {/* MODAL 1: BIOGRAPHY / ABOUT EDIT */}
      {isBioModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-stone-200 shadow-2xl overflow-hidden p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-stone-100 pb-3">
              <h3 className="font-display text-base font-bold text-stone-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-gold-500" />
                Editar Biografia Profissional
              </h3>
              <button onClick={() => setIsBioModalOpen(false)} className="text-stone-400 hover:text-stone-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBio} className="space-y-4">
              {/* Rich formatting options info bar */}
              <div className="flex items-center gap-2 bg-stone-50 border border-stone-150 rounded-xl p-2 shrink-0">
                <span className="text-[10px] uppercase font-black tracking-wider text-stone-400 px-1">Inserir:</span>
                <button 
                  type="button" 
                  onClick={() => injectFormatting('bold')} 
                  className="p-1.5 hover:bg-stone-200 rounded text-stone-600 flex items-center gap-1 text-[11px] font-bold"
                  title="Negrito"
                >
                  <Bold className="w-3 h-3" /> Negrito
                </button>
                <button 
                  type="button" 
                  onClick={() => injectFormatting('italic')} 
                  className="p-1.5 hover:bg-stone-200 rounded text-stone-600 flex items-center gap-1 text-[11px] font-bold"
                  title="Itálico"
                >
                  <Italic className="w-3 h-3" /> Itálico
                </button>
                <button 
                  type="button" 
                  onClick={() => injectFormatting('bullet')} 
                  className="p-1.5 hover:bg-stone-200 rounded text-stone-600 flex items-center gap-1 text-[11px] font-bold"
                  title="Lista"
                >
                  <List className="w-3 h-3" /> Lista
                </button>
              </div>

              <div>
                <textarea
                  value={bioText}
                  onChange={(e) => setBioText(e.target.value)}
                  rows={8}
                  maxLength={bioLimit}
                  placeholder="Escreva a sua biografia artística aqui. Destaque o seu percurso, competências e conquistas importantes..."
                  className="w-full px-4 py-2.5 border border-stone-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white leading-relaxed"
                  required
                />
                
                {/* Character Counter with styling alert */}
                <div className="flex justify-between items-center mt-1 text-[10px] font-bold uppercase tracking-wider">
                  <span className="text-stone-400">Padrão Markdown suportado</span>
                  <span className={bioText.length > bioLimit * 0.9 ? 'text-red-500' : 'text-stone-400'}>
                    {bioText.length} / {bioLimit} carateres
                  </span>
                </div>
              </div>

              <div className="flex gap-3 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsBioModalOpen(false)}
                  className="flex-1 py-2 px-4 border border-stone-200 hover:bg-stone-50 font-display text-xs font-black uppercase tracking-wider rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 px-4 bg-gold-500 hover:bg-gold-600 text-stone-950 font-display text-xs font-black uppercase tracking-wider rounded-xl transition shadow-md shadow-gold-500/10"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EXPERIENCE ADD/EDIT */}
      {isExperienceModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-stone-200 shadow-2xl overflow-hidden p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-stone-100 pb-3">
              <h3 className="font-display text-base font-bold text-stone-900 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-gold-500" />
                {editingExperience ? 'Editar Experiência Profissional' : 'Adicionar Experiência Profissional'}
              </h3>
              <button onClick={() => setIsExperienceModalOpen(false)} className="text-stone-400 hover:text-stone-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveExperience} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                    Cargo / Função
                  </label>
                  <input
                    type="text"
                    value={expRole}
                    onChange={(e) => setExpRole(e.target.value)}
                    placeholder="Ex: Protagonista, Bailarino Principal"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                    Empresa / Produtora
                  </label>
                  <input
                    type="text"
                    value={expCompany}
                    onChange={(e) => setExpCompany(e.target.value)}
                    placeholder="Ex: Televisão Girassol, Viva+"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                    Localização (Opcional)
                  </label>
                  <input
                    type="text"
                    value={expLocation}
                    onChange={(e) => setExpLocation(e.target.value)}
                    placeholder="Ex: Luanda, Talatona"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                    Tipo de Trabalho
                  </label>
                  <select
                    value={expJobType}
                    onChange={(e) => setExpJobType(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                  >
                    <option value="Presencial">Presencial</option>
                    <option value="Remoto">Remoto</option>
                    <option value="Híbrido">Híbrido</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                    Data de Início
                  </label>
                  <input
                    type="text"
                    value={expStartDate}
                    onChange={(e) => setExpStartDate(e.target.value)}
                    placeholder="Ex: Jan de 2024 ou 2024"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                    Data de Término
                  </label>
                  <input
                    type="text"
                    value={expEndDate}
                    onChange={(e) => setExpEndDate(e.target.value)}
                    placeholder="Ex: Dez de 2024"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    disabled={expCurrent}
                    required={!expCurrent}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="expCurrent"
                  checked={expCurrent}
                  onChange={(e) => setExpCurrent(e.target.checked)}
                  className="w-4 h-4 accent-gold-500 rounded border-stone-300"
                />
                <label htmlFor="expCurrent" className="text-xs font-bold text-stone-700 select-none">
                  Atualmente trabalho aqui nesta função
                </label>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                  Descrição das Atividades
                </label>
                <textarea
                  value={expDescription}
                  onChange={(e) => setExpDescription(e.target.value)}
                  rows={4}
                  placeholder="Descreva as suas atividades principais, personagem interpretada, prémios recebidos ou conquistas..."
                  className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white leading-relaxed"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsExperienceModalOpen(false)}
                  className="flex-1 py-2 px-4 border border-stone-200 hover:bg-stone-50 font-display text-xs font-black uppercase tracking-wider rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 px-4 bg-gold-500 hover:bg-gold-600 text-stone-950 font-display text-xs font-black uppercase tracking-wider rounded-xl transition shadow-md shadow-gold-500/10"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: EDUCATION ADD/EDIT */}
      {isEducationModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl border border-stone-200 shadow-2xl overflow-hidden p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-stone-100 pb-3">
              <h3 className="font-display text-base font-bold text-stone-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-gold-500" />
                {editingEducation ? 'Editar Formação Académica' : 'Adicionar Formação Académica'}
              </h3>
              <button onClick={() => setIsEducationModalOpen(false)} className="text-stone-400 hover:text-stone-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEducation} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                    Instituição de Ensino
                  </label>
                  <input
                    type="text"
                    value={eduInstitution}
                    onChange={(e) => setEduInstitution(e.target.value)}
                    placeholder="Ex: ISART, Universidade de Luanda"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                    Curso / Formação
                  </label>
                  <input
                    type="text"
                    value={eduCourse}
                    onChange={(e) => setEduCourse(e.target.value)}
                    placeholder="Ex: Licenciatura em Teatro, Workshop de Cinema"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                    Grau Académico
                  </label>
                  <input
                    type="text"
                    value={eduDegree}
                    onChange={(e) => setEduDegree(e.target.value)}
                    placeholder="Ex: Licenciatura, Curso Livre, Bacharelato"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                    Área de Estudo
                  </label>
                  <input
                    type="text"
                    value={eduField}
                    onChange={(e) => setEduField(e.target.value)}
                    placeholder="Ex: Artes Dramáticas, Produção Audiovisual"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                    Ano / Data de Início
                  </label>
                  <input
                    type="text"
                    value={eduStartDate}
                    onChange={(e) => setEduStartDate(e.target.value)}
                    placeholder="Ex: 2018"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                    Ano / Data de Término
                  </label>
                  <input
                    type="text"
                    value={eduEndDate}
                    onChange={(e) => setEduEndDate(e.target.value)}
                    placeholder="Ex: 2022 ou Presente"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                  Breve Descrição
                </label>
                <textarea
                  value={eduDescription}
                  onChange={(e) => setEduDescription(e.target.value)}
                  rows={3}
                  placeholder="Detalhamento complementar das disciplinas relevantes, trabalhos de fim de curso..."
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white leading-relaxed"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsEducationModalOpen(false)}
                  className="flex-1 py-2 px-4 border border-stone-200 hover:bg-stone-50 font-display text-xs font-black uppercase tracking-wider rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 px-4 bg-gold-500 hover:bg-gold-600 text-stone-950 font-display text-xs font-black uppercase tracking-wider rounded-xl transition shadow-md shadow-gold-500/10"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: GENERAL DETAILS & SOCIAL LINKS EDIT */}
      {isGeneralModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl border border-stone-200 shadow-2xl overflow-hidden p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-stone-100 pb-3 shrink-0">
              <h3 className="font-display text-base font-bold text-stone-900 flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-gold-500" />
                Editar Informações Gerais & Redes Sociais
              </h3>
              <button onClick={() => setIsGeneralModalOpen(false)} className="text-stone-400 hover:text-stone-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveGeneralAndSocials} className="space-y-4">
              
              <div className="bg-stone-50/60 p-4 border border-stone-200/50 rounded-2xl space-y-3">
                <h4 className="text-[11px] font-black uppercase tracking-wider text-stone-500 pb-1.5 border-b border-stone-200/50">
                  Dados de Identificação Artística
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                      Nome Completo Oficial
                    </label>
                    <input
                      type="text"
                      value={genName}
                      onChange={(e) => setGenName(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                      Nome Artístico
                    </label>
                    <input
                      type="text"
                      value={genArtisticName}
                      onChange={(e) => setGenArtisticName(e.target.value)}
                      placeholder="Ex: Kieza de Angola"
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                      Categoria Artística
                    </label>
                    <input
                      type="text"
                      value={genCategory}
                      onChange={(e) => setGenCategory(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                      Género
                    </label>
                    <select
                      value={genGender}
                      onChange={(e) => setGenGender(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    >
                      <option value="Feminino">Feminino</option>
                      <option value="Masculino">Masculino</option>
                      <option value="Não-Binário">Não-Binário</option>
                      <option value="Outro">Outro</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                      Data de Nascimento
                    </label>
                    <input
                      type="text"
                      value={genBirthDate}
                      onChange={(e) => setGenBirthDate(e.target.value)}
                      placeholder="Ex: 12 de Outubro de 1995"
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                      Cidade
                    </label>
                    <input
                      type="text"
                      value={genCity}
                      onChange={(e) => setGenCity(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                      País
                    </label>
                    <input
                      type="text"
                      value={genCountry}
                      onChange={(e) => setGenCountry(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                      Nacionalidade
                    </label>
                    <input
                      type="text"
                      value={genNationality}
                      onChange={(e) => setGenNationality(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-stone-50/60 p-4 border border-stone-200/50 rounded-2xl space-y-3">
                <h4 className="text-[11px] font-black uppercase tracking-wider text-stone-500 pb-1.5 border-b border-stone-200/50">
                  Ficha Técnica, Disponibilidade & Redes
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                      Altura
                    </label>
                    <input
                      type="text"
                      value={genHeight}
                      onChange={(e) => setGenHeight(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                      Disponibilidade
                    </label>
                    <input
                      type="text"
                      value={genAvailability}
                      onChange={(e) => setGenAvailability(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                      Cachet Estimado
                    </label>
                    <input
                      type="text"
                      value={genCachet}
                      onChange={(e) => setGenCachet(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                      Contacto Direto / Telefone
                    </label>
                    <input
                      type="text"
                      value={genContact}
                      onChange={(e) => setGenContact(e.target.value)}
                      placeholder="Ex: +244 923 000 000"
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1">
                      Idiomas Falados
                    </label>
                    <input
                      type="text"
                      value={genLanguages}
                      onChange={(e) => setGenLanguages(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1 flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5" /> Website Profissional
                    </label>
                    <input
                      type="text"
                      value={genWebsite}
                      onChange={(e) => setGenWebsite(e.target.value)}
                      placeholder="Ex: www.oteuwebsite.com"
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1 flex items-center gap-1">
                      <Instagram className="w-3.5 h-3.5" /> Instagram Username/Link
                    </label>
                    <input
                      type="text"
                      value={genInstagram}
                      onChange={(e) => setGenInstagram(e.target.value)}
                      placeholder="Ex: @kieza_oficial"
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1 flex items-center gap-1">
                      <Youtube className="w-3.5 h-3.5" /> YouTube Canal/Link
                    </label>
                    <input
                      type="text"
                      value={genYoutube}
                      onChange={(e) => setGenYoutube(e.target.value)}
                      placeholder="Ex: @kieza_canal"
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-stone-400 mb-1 flex items-center gap-1">
                      <Facebook className="w-3.5 h-3.5" /> Facebook Link
                    </label>
                    <input
                      type="text"
                      value={genFacebook}
                      onChange={(e) => setGenFacebook(e.target.value)}
                      placeholder="Ex: facebook.com/kieza"
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-stone-400 bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-3 border-t border-stone-100 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsGeneralModalOpen(false)}
                  className="flex-1 py-2 px-4 border border-stone-200 hover:bg-stone-50 font-display text-xs font-black uppercase tracking-wider rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 px-4 bg-gold-500 hover:bg-gold-600 text-stone-950 font-display text-xs font-black uppercase tracking-wider rounded-xl transition shadow-md shadow-gold-500/10"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FOLLOWERS / FOLLOWING LISTS MODAL */}
      {showFollowsModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl flex flex-col max-h-[480px]">
            <div className="flex justify-between items-center border-b border-stone-100 pb-3 shrink-0">
              <h4 className="font-display text-sm font-black text-stone-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-gold-500" />
                {modalType === 'followers' ? 'Os teus Seguidores' : 'Contas que Segues'}
              </h4>
              <button onClick={() => setShowFollowsModal(false)} className="text-stone-400 hover:text-stone-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 min-h-[200px] pr-1">
              {(() => {
                const targetIds = modalType === 'followers' 
                  ? followers.filter(f => f.followingId === activeUser.id).map(f => f.followerId)
                  : followers.filter(f => f.followerId === activeUser.id).map(f => f.followingId);

                const matchedUsers = users.filter(u => targetIds.includes(u.id));

                if (matchedUsers.length === 0) {
                  return (
                    <div className="text-center py-12 text-stone-400 text-xs font-bold uppercase tracking-wider">
                      Ainda não tens nenhum registo nesta lista.
                    </div>
                  );
                }

                return matchedUsers.map(u => {
                  const isUserFollowing = followers.some(f => f.followerId === activeUser.id && f.followingId === u.id);
                  return (
                    <div key={u.id} className="flex items-center justify-between p-3 border border-stone-100 rounded-xl hover:border-stone-200 transition">
                      <div 
                        className="flex items-center gap-3 cursor-pointer"
                        onClick={() => {
                          setShowFollowsModal(false);
                          setView('pesquisa');
                        }}
                      >
                        <div className="w-10 h-10 rounded-full bg-stone-50 border border-stone-200 overflow-hidden flex items-center justify-center font-display font-black text-stone-500 text-sm uppercase shrink-0">
                          {u.avatar ? (
                            <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                          ) : (
                            u.name.slice(0, 2)
                          )}
                        </div>
                        <div className="min-w-0">
                          <h5 className="text-xs font-bold text-stone-900 truncate">{u.name}</h5>
                          <span className="text-[9px] text-stone-400 font-bold uppercase block mt-0.5">
                            {u.role === 'talent' ? (u.category || 'Talento') : 'Produtora'}
                          </span>
                        </div>
                      </div>

                      {activeUser.id !== u.id && (
                        <button
                          onClick={() => isUserFollowing ? unfollowUser(u.id) : followUser(u.id)}
                          className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider shrink-0 transition ${
                            isUserFollowing 
                              ? 'bg-stone-100 hover:bg-stone-200 text-stone-600 border border-stone-200' 
                              : 'bg-gold-500 hover:bg-gold-600 text-stone-950'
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

            <div className="flex justify-end pt-2 border-t border-stone-100 shrink-0">
              <button
                onClick={() => setShowFollowsModal(false)}
                className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-750 text-[10px] font-black uppercase tracking-wider rounded-xl font-display"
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
