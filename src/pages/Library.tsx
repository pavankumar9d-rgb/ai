import { useVideoStore } from '../store/useVideoStore';
import { Play, Trash2, Calendar, Download, Eye, Sparkles, Film } from 'lucide-react';
import { Link } from 'react-router-dom';
import { describeImagePixtral } from '../lib/ollama';
import { useState } from 'react';

export function Library() {
  const { projects, deleteProject } = useVideoStore();
  const [analyzing, setAnalyzing] = useState<string | null>(null);
  const [insights, setInsights] = useState<Record<string, string>>({});

  const handleAnalyze = async (id: string, url: string) => {
    setAnalyzing(id);
    try {
      const desc = await describeImagePixtral(url);
      setInsights(prev => ({ ...prev, [id]: desc }));
    } catch (error) {
      console.error("Error analyzing image:", error);
      setInsights(prev => ({ ...prev, [id]: "Analysis currently unavailable." }));
    } finally {
      setAnalyzing(null);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto w-full">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-black flex items-center gap-3 text-white tracking-tight">
          <Film className="text-primary" size={32} /> Creative Library
        </h1>
        <Link to="/editor" className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg hover:scale-105 active:scale-95">
          New Masterpiece
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-3xl p-20 text-center mt-12 shadow-2xl">
          <Sparkles className="text-primary mx-auto mb-6 opacity-20" size={64} />
          <h3 className="text-2xl font-black text-white mb-3">Your Gallery is Empty</h3>
          <p className="text-slate-500 mb-8 max-w-md mx-auto font-medium">Start deploying your visions into the AI Studio to build your industrial media collection.</p>
          <Link to="/editor" className="bg-primary/10 hover:bg-primary/20 text-primary px-10 py-4 rounded-2xl font-bold transition-all border border-primary/20">
            Open AI Studio
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map(project => (
            <div key={project.id} className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-[32px] overflow-hidden hover:border-primary/30 transition-all shadow-2xl group flex flex-col">
              <div className="aspect-video bg-black/40 border-b border-slate-800/60 relative overflow-hidden">
                {project.videoUrl ? (
                  <video src={project.videoUrl} className="w-full h-full object-cover" controls />
                ) : project.imageUrl ? (
                  <img src={project.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[2000ms]" alt="AI Gen" />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <Film className="text-slate-800" size={64} />
                  </div>
                )}
                
                <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                  <button 
                    onClick={() => deleteProject(project.id)}
                    className="bg-red-500 hover:bg-red-600 text-white p-3 rounded-2xl shadow-xl transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-xl text-white truncate max-w-[70%] tracking-tight">{project.title}</h3>
                  <div className="flex items-center gap-1 text-[10px] bg-slate-800 px-2 py-1 rounded-lg text-slate-400 font-black">
                    <Calendar size={10} /> {new Date(project.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="text-sm text-slate-500 line-clamp-2 italic mb-6 bg-black/20 p-4 rounded-2xl border border-slate-800/40 font-medium">
                  &quot;{project.sourceText}&quot;
                </div>

                {/* Pixtral AI Insight Section */}
                <div className="mt-auto space-y-4">
                  <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 relative overflow-hidden group/insight">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black text-primary uppercase tracking-[2px] flex items-center gap-1">
                        <Sparkles size={10} /> AI Vision Insight
                      </span>
                      {!insights[project.id] && (
                        <button 
                          onClick={() => handleAnalyze(project.id, project.imageUrl || project.videoUrl || '')}
                          disabled={analyzing === project.id}
                          className="text-[10px] bg-primary text-white px-2 py-0.5 rounded-full font-bold hover:scale-105 active:scale-95 transition-all flex items-center gap-1"
                        >
                          {analyzing === project.id ? <Loader2 size={10} className="animate-spin" /> : <Eye size={10} />} Analyze
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed font-medium">
                      {insights[project.id] || "Run Pixtral analysis to decode complex visual patterns in this generation."}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <a 
                      href={project.videoUrl || project.imageUrl} 
                      download={`export-${project.id}`} 
                      className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all border border-slate-700"
                    >
                      <Download size={14} /> Export
                    </a>
                    <button className="bg-primary/10 hover:bg-primary/20 text-primary px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all border border-primary/20">
                      <Play size={14} /> View Full
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const Loader2 = ({ className, size }: { className?: string, size?: number }) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);
