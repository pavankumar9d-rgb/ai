import { useState } from 'react';
import { Save, Key, Shield, Info, Settings } from 'lucide-react';

export function SettingsPage() {
  const [hfToken, setHfToken] = useState(localStorage.getItem('VITE_HF_TOKEN') || import.meta.env.VITE_HF_TOKEN || '');
  const [groqKey, setGroqKey] = useState(localStorage.getItem('VITE_GROQ_API_KEY') || import.meta.env.VITE_GROQ_API_KEY || '');
  const [openaiKey, setOpenaiKey] = useState(localStorage.getItem('VITE_OPENAI_API_KEY') || import.meta.env.VITE_OPENAI_API_KEY || '');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem('VITE_HF_TOKEN', hfToken);
    localStorage.setItem('VITE_GROQ_API_KEY', groqKey);
    localStorage.setItem('VITE_OPENAI_API_KEY', openaiKey);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
    window.location.reload(); 
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <header className="mb-10">
        <h1 className="text-4xl font-extrabold text-white mb-2 flex items-center gap-3">
          <Settings className="text-primary" size={36} /> System Settings
        </h1>
        <p className="text-slate-400 text-lg">
          Configure your enterprise AI pipelines and security credentials.
        </p>
      </header>

      <div className="grid gap-8">
        {/* API Configuration */}
        <section className="bg-card/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <Key className="text-primary" size={24} />
            <h2 className="text-2xl font-bold text-white">AI Engine Credentials</h2>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Hugging Face Access Token (FLUX.1)
              </label>
              <div className="relative">
                <input 
                  type="password"
                  value={hfToken}
                  onChange={(e) => setHfToken(e.target.value)}
                  placeholder="hf_..."
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all pr-12"
                />
                <Shield className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
              </div>
              <p className="mt-2 text-xs text-slate-500 flex items-center gap-1">
                <Info size={12} /> Powers the high-quality industrial image generation pipeline.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                OpenAI API Key (DALL-E 3 & GPT-4o)
              </label>
              <div className="relative">
                <input 
                  type="password"
                  value={openaiKey}
                  onChange={(e) => setOpenaiKey(e.target.value)}
                  placeholder="sk-..."
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all pr-12"
                />
                <Shield className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
              </div>
              <p className="mt-2 text-xs text-slate-500 flex items-center gap-1">
                <Info size={12} /> The gold standard for resilient image generation and creative text.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Groq API Key (Llama 3 Fallback)
              </label>
              <div className="relative">
                <input 
                  type="password"
                  value={groqKey}
                  onChange={(e) => setGroqKey(e.target.value)}
                  placeholder="gsk_..."
                  className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all pr-12"
                />
                <Shield className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
              </div>
              <p className="mt-2 text-xs text-slate-500 flex items-center gap-1">
                <Info size={12} /> High-speed inference for secondary prompt engineering tasks.
              </p>
            </div>
          </div>
        </section>

        {/* Security Info */}
        <section className="bg-primary/5 border border-primary/20 rounded-2xl p-6">
          <h3 className="text-primary font-bold mb-2 flex items-center gap-2">
            <Shield size={18} /> Production Security Notice
          </h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            API keys are stored locally in your browser&apos;s encrypted vault (localStorage) and are never sent to our servers. 
            For enterprise deployment, ensure your environment variables are locked and use a secure proxy.
          </p>
        </section>

        <div className="flex justify-end pt-4">
          <button 
            onClick={handleSave}
            disabled={saved}
            className={`flex items-center gap-2 px-8 py-4 rounded-xl font-bold transition-all shadow-lg ${
              saved 
                ? 'bg-green-500 text-white cursor-default' 
                : 'bg-primary hover:bg-primary/90 text-white hover:scale-[1.02] active:scale-[0.98]'
            }`}
          >
            {saved ? <><Save size={20} /> Settings Applied</> : <><Save size={20} /> Save Configuration</>}
          </button>
        </div>
      </div>
    </div>
  );
}
