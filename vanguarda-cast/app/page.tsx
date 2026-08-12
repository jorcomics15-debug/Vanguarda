'use client';

import React from 'react';
import { AppProvider, useAppStore } from '@/lib/store';
import AuthScreen from '@/components/AuthScreen';
import AppShell from '@/components/AppShell';

// Producer Views
import ProducerDashboard from '@/components/views/ProducerDashboard';
import ProducerCandidatures from '@/components/views/ProducerCandidatures';

// Talent Views
import TalentDashboard from '@/components/views/TalentDashboard';
import TalentProfile from '@/components/views/TalentProfile';
import TalentFeed from '@/components/views/TalentFeed';
import TalentPortfolio from '@/components/views/TalentPortfolio';
import TalentCastings from '@/components/views/TalentCastings';
import TalentAuditions from '@/components/views/TalentAuditions';

// Shared Views
import CalendarView from '@/components/views/CalendarView';
import MessagesView from '@/components/views/MessagesView';
import GlobalSearchView from '@/components/views/GlobalSearchView';

// Extra secondary Views
import { 
  PublishCastingView, TalentBankView, CompanyProfileView, 
  AnalyticsReportsView, SettingsView 
} from '@/components/views/ExtraViews';

function MainAppContent() {
  const { activeUser, activeView } = useAppStore();

  // If session is empty, show modern split Login/SignUp Panel (Image 1)
  if (!activeUser) {
    return <AuthScreen />;
  }

  // Render correct view inside App Shell based on role and selected view state
  const renderView = () => {
    if (activeUser.role === 'talent') {
      switch (activeView) {
        case 'dashboard':
          return <TalentDashboard />;
        case 'perfil':
          return <TalentProfile />;
        case 'feed':
          return <TalentFeed />;
        case 'portfolio':
          return <TalentPortfolio />;
        case 'castings':
        case 'casting-detail':
          return <TalentCastings />;
        case 'audicoes':
          return <TalentAuditions />;
        case 'mensagens':
          return <MessagesView />;
        case 'pesquisa':
          return <GlobalSearchView />;
        case 'agenda':
          return <CalendarView />;
        case 'estatisticas':
          return <AnalyticsReportsView />;
        case 'definicoes':
          return <SettingsView />;
        default:
          return <TalentDashboard />;
      }
    } else {
      // Producer views
      switch (activeView) {
        case 'dashboard':
          return <ProducerDashboard />;
        case 'perfil-empresa':
          return <CompanyProfileView />;
        case 'publicar-casting':
          return <PublishCastingView />;
        case 'candidaturas':
          return <ProducerCandidatures />;
        case 'banco-talentos':
          return <TalentBankView />;
        case 'mensagens':
          return <MessagesView />;
        case 'pesquisa':
          return <GlobalSearchView />;
        case 'agenda':
          return <CalendarView />;
        case 'relatorios':
          return <AnalyticsReportsView />;
        case 'definicoes':
          return <SettingsView />;
        default:
          return <ProducerDashboard />;
      }
    }
  };

  return (
    <AppShell>
      {renderView()}
    </AppShell>
  );
}

export default function Page() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
