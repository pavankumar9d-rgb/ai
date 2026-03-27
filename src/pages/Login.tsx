import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';

export function Login() {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center min-h-screen bg-background relative overflow-hidden">
      {/* Subtle background AI model glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="bg-card/80 backdrop-blur-xl border border-slate-800 p-10 rounded-3xl shadow-2xl max-w-md w-full text-center flex flex-col items-center relative z-10">
        <div className="w-20 h-20 bg-primary/20 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-primary/20 border border-primary/30">
          <span className="text-4xl">🎬</span>
        </div>
        <h1 className="text-4xl font-extrabold text-white mb-3 tracking-tight">
          ToonifyAI
        </h1>
        <p className="text-slate-400 mb-8 font-medium leading-relaxed">
          Sign in to access your generative studio and unmetered AI pipelines.
        </p>
        
        <div className="bg-white/5 p-1 rounded-xl w-full flex justify-center hover:bg-white/10 transition-colors">
          <GoogleLogin
            size="large"
            theme="filled_black"
            text="continue_with"
            shape="rectangular"
            onSuccess={credentialResponse => {
              if (credentialResponse.credential) {
                sessionStorage.setItem('auth-token', credentialResponse.credential);
                navigate('/');
              }
            }}
            onError={() => {
              console.warn("Google OAuth Client ID not configured.");
            }}
            // useOneTap is disabled to prevent FedCM/AbortError warnings in some browser configurations
          />
        </div>

        <button 
          onClick={() => {
            sessionStorage.setItem('auth-token', 'demo-bypass');
            navigate('/');
          }}
          className="mt-6 w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-medium transition-all border border-slate-700 shadow-lg"
        >
          🚀 Skip Authentication (Sandbox Mode)
        </button>

        <p className="text-xs text-slate-500 mt-6 leading-relaxed">
          By continuing, you agree strictly to the Platform Terms of Service.
        </p>
      </div>
    </div>
  );
}
