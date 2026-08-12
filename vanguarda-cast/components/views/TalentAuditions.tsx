'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  Video, ChevronLeft, AlertCircle, Camera, Check, 
  Lightbulb, AlertOctagon, HelpCircle 
} from 'lucide-react';

export default function TalentAuditions() {
  const { 
    activeUser, castings, applyToCasting, 
    selectedCastingId, setView, setSelectedCastingId 
  } = useAppStore();

  const [isRecording, setIsRecording] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [hasCameraAccess, setHasCameraAccess] = useState<boolean | null>(null);
  const [useSimulation, setUseSimulation] = useState(false);
  const [success, setSuccess] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const activeCasting = castings.find(c => c.id === selectedCastingId) || castings[0];

  // Request camera on mount
  useEffect(() => {
    async function initCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        mediaStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasCameraAccess(true);
        setUseSimulation(false);
      } catch (err) {
        console.warn('Camera access denied or unavailable in sandbox frame. Using fallback simulation:', err);
        setHasCameraAccess(false);
        setUseSimulation(true);
      }
    }
    
    if (activeCasting) {
      initCamera();
    }

    return () => {
      // Cleanup stream
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [activeCasting]);

  const handleStopRecording = () => {
    setIsRecording(false);
    setRecorded(true);
  };

  // Handle timer ticker during recording
  useEffect(() => {
    if (isRecording) {
      timerIntervalRef.current = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev >= 120) { // Limit to 2 minutes
            handleStopRecording();
            return 120;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isRecording]);

  const formatTime = (secs: number) => {
    const minutes = Math.floor(secs / 60);
    const seconds = secs % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const handleStartRecording = () => {
    setIsRecording(true);
    setRecorded(false);
    setTimerSeconds(0);
  };

  const handleReRecord = () => {
    setRecorded(false);
    setTimerSeconds(0);
    setIsRecording(false);
  };

  const handleContinue = () => {
    if (!activeCasting) return;
    
    // Save application to store
    applyToCasting(
      activeCasting.id, 
      'https://picsum.photos/seed/audition_recording/800/600' // simulated video url
    );

    setSuccess(true);
    
    setTimeout(() => {
      setView('castings');
      setSelectedCastingId(null);
    }, 2000);
  };

  if (!activeCasting) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center text-stone-400 text-sm">
        Nenhum casting selecionado para a audição online. Por favor vá ao quadro de Castings e escolha um projeto!
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto" id="audition-workspace">
      
      {/* Return link */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => { setView('castings'); setSelectedCastingId(null); }}
          className="flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-stone-900 transition"
        >
          <ChevronLeft className="w-4 h-4" /> Cancelar audição
        </button>

        {/* Wizard progress exactly matching design */}
        <span className="text-xs font-bold text-stone-400">
          Audição: <span className="text-stone-800 font-extrabold">{activeCasting.title}</span> — Passo 2 de 4
        </span>
      </div>

      {success ? (
        /* Celebration success container */
        <div className="bg-white border border-stone-200 rounded-2xl p-16 text-center space-y-4 shadow-sm flex flex-col items-center justify-center min-h-[400px]">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center border-2 border-emerald-500/30">
            <Check className="w-8 h-8 font-black" />
          </div>
          <div>
            <h3 className="font-display text-xl font-black text-stone-900">Candidatura Submetida!</h3>
            <p className="text-sm text-stone-500 max-w-sm mt-1">
              O seu vídeo de audição foi carregado e vinculado com sucesso ao projeto. A produtora será notificada!
            </p>
          </div>
        </div>
      ) : (
        /* Main double columns layout matching Image 6 */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left panel instructions card */}
          <div className="space-y-5 bg-white border border-stone-200/80 rounded-2xl p-5 shadow-sm h-fit">
            <div className="space-y-2">
              <h3 className="font-display font-black text-stone-900 text-sm">Instruções</h3>
              <p className="text-xs text-stone-600 font-medium leading-relaxed font-sans">
                Grave um vídeo de apresentação dizendo o seu nome, idade e porque é ideal para este projeto.
              </p>
            </div>

            <div className="space-y-1 bg-stone-50 p-3.5 rounded-xl border border-stone-200/40">
              <span className="block text-[10px] font-semibold text-stone-400 uppercase tracking-wider">
                Duração máxima
              </span>
              <span className="block font-display text-base font-extrabold text-stone-900">
                02:00 minutos
              </span>
            </div>

            <div className="space-y-3 pt-3 border-t border-stone-100">
              <h4 className="font-display font-extrabold text-stone-900 text-xs flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                Dicas
              </h4>
              <ul className="space-y-2 text-xs text-stone-500 font-semibold font-sans list-disc pl-4">
                <li>Grave em um lugar bem iluminado</li>
                <li>Fale claramente</li>
                <li>Seja natural</li>
              </ul>
            </div>
          </div>

          {/* Right panel live camera recorder window */}
          <div className="lg:col-span-2 space-y-4">
            
            <div className="aspect-video bg-stone-950 border border-stone-850 rounded-2xl overflow-hidden shadow-sm relative flex items-center justify-center select-none">
              
              {useSimulation ? (
                /* Falling camera simulation animation for iframe constraints */
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 bg-gradient-to-t from-stone-950 to-stone-900">
                  <div className="w-16 h-16 rounded-full bg-stone-900 text-stone-600 flex items-center justify-center border border-stone-800 animate-pulse mb-3 relative">
                    <Camera className="w-7 h-7" />
                    {isRecording && (
                      <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full animate-ping" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-stone-300">Câmara Virtual Ativada</h4>
                    <p className="text-[10px] text-stone-500 max-w-xs mt-1">
                      (Restrições de segurança do iframe impediram acesso à webcam física. Clique no botão vermelho abaixo para simular gravação com perfeição!)
                    </p>
                  </div>
                </div>
              ) : (
                /* HTML5 Live Video stream element */
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform scale-x-[-1]"
                />
              )}

              {/* Black overlay if finished */}
              {recorded && !isRecording && (
                <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-25 text-center">
                  <div className="w-12 h-12 rounded-full bg-white text-stone-950 flex items-center justify-center shadow-lg mb-2">
                    <Check className="w-6 h-6 stroke-[3px]" />
                  </div>
                  <h4 className="font-display font-black text-sm text-white">Vídeo Gravado com Sucesso!</h4>
                  <p className="text-[10px] text-stone-400">Clique em &quot;Continuar&quot; para submeter.</p>
                </div>
              )}

              {/* Running duration timer Overlay conforming to Image 6 */}
              {isRecording && (
                <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-sm px-3 py-1 text-white font-display text-xs font-bold rounded-lg flex items-center gap-2 border border-white/10 z-30">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                  <span>{formatTime(timerSeconds)}</span>
                </div>
              )}

            </div>

            {/* Recorder Controls footer bar exactly matching Image 6 */}
            <div className="bg-white border border-stone-200/80 rounded-2xl p-4 shadow-sm flex items-center justify-between">
              
              {/* Re-record action button on left */}
              <button
                type="button"
                onClick={handleReRecord}
                disabled={!recorded && !isRecording}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition ${
                  recorded || isRecording
                    ? 'hover:bg-stone-100 text-stone-700'
                    : 'text-stone-300 cursor-not-allowed'
                }`}
              >
                Regravar
              </button>

              {/* Large circular record button in center */}
              <button
                type="button"
                onClick={isRecording ? handleStopRecording : handleStartRecording}
                className={`w-14 h-14 rounded-full border-4 border-white shadow-xl flex items-center justify-center transition shrink-0 ${
                  isRecording 
                    ? 'bg-red-500 hover:bg-red-600 scale-95 animate-pulse' 
                    : 'bg-stone-900 hover:bg-stone-850 hover:scale-105'
                }`}
                title={isRecording ? 'Parar gravação' : 'Começar a gravar'}
              >
                {isRecording ? (
                  <div className="w-4 h-4 bg-white rounded-sm" />
                ) : (
                  <div className="w-5 h-5 bg-red-500 rounded-full" />
                )}
              </button>

              {/* Continue yellow button on right */}
              <button
                type="button"
                onClick={handleContinue}
                disabled={!recorded && !isRecording}
                className={`py-2 px-5 font-display text-xs font-extrabold rounded-xl transition ${
                  recorded || isRecording
                    ? 'bg-gold-500 hover:bg-gold-600 text-stone-950 shadow-md shadow-gold-500/10'
                    : 'bg-stone-100 text-stone-300 cursor-not-allowed'
                }`}
              >
                Continuar
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
