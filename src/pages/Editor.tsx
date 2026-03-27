import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  Video, 
  Image as ImageIcon, 
  Save, 
  Download, 
  Settings as SettingsIcon,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { useVideoStore } from '../store/useVideoStore';
import { generateAIImage, generateAIVideo } from '../lib/ai-apis';
import { detectEmotionAI } from '../lib/gemini';
import { cn } from '../lib/utils';

type GenerationPhase = 'idle' | 'detecting' | 'enhancing' | 'rendering' | 'complete' | 'error';

export function Editor() {
  const [text, setText] = useState('');
  const [mode, setMode] = useState<'video' | 'image'>('video');
  const [selectedStyle, setSelectedStyle] = useState('Happy (Landscape)');
  const [isDetectingEmotion, setIsDetectingEmotion] = useState(false);
  const [phase, setPhase] = useState<GenerationPhase>('idle');
  const [generatedMediaUrl, setGeneratedMediaUrl] = useState<string | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  
  const addProject = useVideoStore(state => state.addProject);
  const navigate = useNavigate();

  // Auto-emotion detection with debouncing
  useEffect(() => {
    if (text.length < 5) return;
    const timer = setTimeout(async () => {
      setIsDetectingEmotion(true);
      try {
        const emotion = await detectEmotionAI(text);
        const currentCase = selectedStyle.match(/\(([^)]+)\)/)?.[1] || 'Landscape';
        setSelectedStyle(`${emotion} (${currentCase})`);
      } catch (e) {
        console.warn("Emotion detection bypassed:", e);
      } finally {
        setIsDetectingEmotion(false);
      }
    }, 800); 
    return () => clearTimeout(timer);
  }, [text, selectedStyle]);

  const handleGenerate = async () => {
    if (!text.trim()) return;
    
    setIsDetectingEmotion(false);
    setGenerationError(null);
    setGeneratedMediaUrl(null);
    setPhase('enhancing');

    try {
      setPhase('rendering');
      const url = mode === 'image' 
        ? await generateAIImage(text, selectedStyle)
        : await generateAIVideo(text, selectedStyle);
        
      setGeneratedMediaUrl(url);
      setPhase('complete');
    } catch (e) {
      const message = (e as { message?: string } | null)?.message ?? '';
      console.error("Pipeline Error:", e);
      setPhase('error');
      if (message.includes('Failed to fetch')) {
        setGenerationError("Connection Blocked: The new industry-grade proxy requires a server restart. Please kill the current process and run 'npm run dev' again.");
      } else if (message === 'MISSING_HF_TOKEN') {
        setGenerationError("Enterprise Token Missing: Please configure your Hugging Face Token in Settings.");
      } else if (message === 'HF_API_ERROR') {
        setGenerationError("Upstream API Error: The generative model is currently busy. Please wait 10 seconds.");
      } else {
        setGenerationError("Technical Outage: The generation pipeline encountered a critical error.");
      }
    }
  };

  const handleSaveProject = () => {
    if (!generatedMediaUrl) return;
    const project = {
      id: crypto.randomUUID(),
      title: text.slice(0, 30) + '...',
      sourceText: text,
      createdAt: Date.now(),
      [mode === 'video' ? 'videoUrl' : 'imageUrl']: generatedMediaUrl,
    };
    addProject(project);
    navigate('/library');
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = generatedMediaUrl!;
    link.download = `toonify-${Date.now()}.${mode === 'video' ? 'webm' : 'png'}`;
    link.click();
  };

  return (
    <div className="h-full bg-slate-950/20 flex flex-col items-center justify-center p-6 sm:p-10 relative overflow-hidden">
      {/* Background Decorative Glows */}
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-[700px] h-[700px] bg-purple-500/10 rounded-full blur-[140px] pointer-events-none" />

      <main className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-10 relative z-10 h-full max-h-[900px]">
        
        {/* Left Control Panel: Glassmorphism */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="flex-1 bg-slate-900/40 backdrop-blur-3xl border border-slate-800/60 p-8 rounded-[40px] shadow-2xl flex flex-col">
            <header className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                  <Sparkles className="text-primary" /> AI Studio
                </h1>
                <p className="text-slate-500 font-medium mt-1">Industrial Media Engine</p>
              </div>
              <div className="flex bg-slate-950/80 p-1 rounded-2xl border border-slate-800">
                <button 
                  onClick={() => setMode('video')}
                  className={cn(
                    "px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-bold transition-all",
                    mode === 'video' ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-slate-500 hover:text-white"
                  )}
                >
                  <Video size={16} /> Video
                </button>
                <button 
                  onClick={() => setMode('image')}
                  className={cn(
                    "px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-bold transition-all",
                    mode === 'image' ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-slate-500 hover:text-white"
                  )}
                >
                  <ImageIcon size={16} /> Image
                </button>
              </div>
            </header>

            <div className="flex-1 flex flex-col gap-6">
              <div className="flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-3 px-1">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest">Concept Script</label>
                  {isDetectingEmotion && (
                    <span className="text-[10px] bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full flex items-center gap-1 font-bold">
                      <Loader2 size={10} className="animate-spin" /> AI Analyzing...
                    </span>
                  )}
                </div>
                <textarea 
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Describe your vision in any language..."
                  className="flex-1 w-full bg-slate-950/60 border border-slate-800 rounded-3xl p-6 text-white placeholder:text-slate-700 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all text-lg font-medium leading-relaxed resize-none shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-500 mb-3 uppercase tracking-widest px-1">Style & Framing</label>
                <div className="relative">
                  <select 
                    value={selectedStyle}
                    onChange={(e) => setSelectedStyle(e.target.value)}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-2xl px-6 py-4 text-white focus:ring-2 focus:ring-primary outline-none appearance-none cursor-pointer transition-all font-bold shadow-inner"
                  >
                    <option>Happy (Landscape)</option>
                    <option>Sad (Portrait)</option>
                    <option>Angry (Action Scene)</option>
                    <option>Scary (Macro Shot)</option>
                    <option>Peaceful (Aerial View)</option>
                    <option>Neutral (Landscape)</option>
                  </select>
                  <ArrowRight size={20} className="absolute right-6 top-1/2 -translate-y-1/2 text-primary pointer-events-none rotate-90" />
                </div>
              </div>

              <button 
                onClick={handleGenerate}
                disabled={phase === 'rendering' || phase === 'enhancing' || !text.trim()}
                className={cn(
                  "w-full py-6 rounded-3xl font-black text-xl transition-all flex items-center justify-center gap-3 overflow-hidden group relative shadow-2xl",
                  phase === 'rendering' || phase === 'enhancing'
                    ? "bg-slate-800 text-slate-600"
                    : "bg-gradient-to-r from-primary to-blue-600 text-white hover:scale-[1.02] active:scale-[0.98] hover:shadow-primary/40"
                )}
              >
                {(phase === 'rendering' || phase === 'enhancing') ? (
                  <Loader2 className="animate-spin" size={24} />
                ) : (
                  <Sparkles className="group-hover:rotate-12 transition-transform" />
                )}
                <span>{(phase === 'rendering' || phase === 'enhancing') ? 'Warming Up Inference...' : `Generate Masterpiece`}</span>
              </button>
            </div>
          </div>

          {/* Phase Tracker */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/60 p-6 rounded-[32px] flex items-center justify-between shadow-xl">
            <div className="flex gap-4">
              {[
                { p: 'enhancing', label: 'Analysis', i: Sparkles },
                { p: 'rendering', label: 'Warming Up', i: Loader2 },
                { p: 'complete', label: 'Success', i: CheckCircle2 }
              ].map((step, i) => (
                <div key={i} className={cn(
                  "flex flex-col items-center gap-1 transition-all duration-500",
                  phase === step.p ? "text-primary scale-110" : "text-slate-700 opacity-40"
                )}>
                  <step.i size={18} className={cn(phase === step.p && step.p === 'rendering' && "animate-spin")} />
                  <span className="text-[10px] font-black tracking-tighter uppercase">{step.label}</span>
                </div>
              ))}
            </div>
            <div className="h-1 flex-1 mx-6 bg-slate-800/50 rounded-full relative overflow-hidden">
               <div className={cn(
                 "absolute inset-y-0 left-0 bg-primary shadow-[0_0_10px_rgba(var(--primary),0.5)] transition-all duration-1000",
                 phase === 'enhancing' ? 'w-1/3' : phase === 'rendering' ? 'w-2/3' : phase === 'complete' ? 'w-full' : 'w-0'
               )} />
            </div>
          </div>
        </div>

        {/* Right Output: Studio Viewport */}
        <div className="lg:col-span-7 flex flex-col gap-6 h-full">
          <div className="flex-1 bg-black/40 backdrop-blur-2xl border border-slate-800/80 rounded-[48px] overflow-hidden flex flex-col relative group shadow-[0_0_50px_rgba(0,0,0,0.5)]">
            {generatedMediaUrl ? (
              <div className="w-full h-full relative group">
                {mode === 'image' ? (
                  <img src={generatedMediaUrl} className="w-full h-full object-cover transition-transform duration-[2000ms] group-hover:scale-110" alt="Output" />
                ) : (
                  <video src={generatedMediaUrl} className="w-full h-full object-cover" controls autoPlay />
                )}
                
                <div className="absolute inset-x-0 bottom-0 p-10 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all translate-y-6 group-hover:translate-y-0 flex justify-center gap-4 z-30">
                  <button onClick={handleDownload} className="bg-white text-slate-900 px-8 py-4 rounded-2xl font-black flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-2xl">
                    <Download size={20} /> Export Files
                  </button>
                  <button onClick={handleSaveProject} className="bg-primary text-white px-8 py-4 rounded-2xl font-black flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-primary/40">
                    <Save size={20} /> Store Natively
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-slate-950/20">
                {phase === 'error' ? (
                  <div className="bg-red-500/5 border border-red-500/20 p-12 rounded-[50px] max-w-md backdrop-blur-md">
                    <AlertTriangle className="text-red-500 mx-auto mb-6 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]" size={56} />
                    <h3 className="text-2xl font-black text-white mb-2 tracking-tight">System Fault</h3>
                    <p className="text-red-400 font-medium text-sm leading-relaxed mb-8">{generationError}</p>
                    <button onClick={() => navigate('/settings')} className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-2xl text-xs font-black border border-slate-700 transition-all flex items-center gap-2 mx-auto">
                      <SettingsIcon size={14} /> Update Environment
                    </button>
                  </div>
                ) : (
                  <div className="animate-in fade-in zoom-in duration-1000">
                    <div className="w-40 h-40 bg-slate-900/50 rounded-[40px] flex items-center justify-center mb-8 relative">
                      <div className="absolute inset-0 bg-primary/20 rounded-[40px] blur-3xl animate-pulse" />
                      {mode === 'image' ? <ImageIcon size={80} className="text-slate-700" /> : <Video size={80} className="text-slate-700" />}
                    </div>
                    <h2 className="text-4xl font-black text-white/90 mb-3 tracking-tighter uppercase">Architect Studio</h2>
                    <p className="text-slate-600 font-medium max-w-sm mx-auto leading-relaxed">
                      Deploy your concept script and our industrial inference engines will construct a cinematic response.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
