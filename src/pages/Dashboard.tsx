import { Link } from 'react-router-dom';
import { useVideoStore } from '../store/useVideoStore';
import { Edit3, Plus, Film } from 'lucide-react';

export function Dashboard() {
  const projects = useVideoStore(state => state.projects);
  const recentProjects = projects.slice(0, 3);

  return (
    <div className="p-8 max-w-6xl mx-auto w-full">
      <header className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-bold mb-2">Welcome Back! 👋</h1>
          <p className="text-slate-400">Ready to create your next animated masterpiece?</p>
        </div>
        
        <Link 
          to="/editor" 
          className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 shadow-lg shadow-primary/20 transition-all"
        >
          <Plus size={20} />
          Create New Video
        </Link>
      </header>
      
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Film className="text-primary" size={24} />
            Recent Videos
          </h2>
          <Link to="/library" className="text-primary hover:underline text-sm font-medium">View All</Link>
        </div>

        {recentProjects.length === 0 ? (
          <div className="bg-card border border-slate-800 rounded-2xl p-12 text-center">
            <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Film className="text-slate-400" size={32} />
            </div>
            <h3 className="text-lg font-medium text-slate-200 mb-2">No videos yet</h3>
            <p className="text-slate-500 mb-6">Create your first animated video in seconds.</p>
            <Link 
              to="/editor" 
              className="inline-flex bg-slate-800 hover:bg-slate-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              Start Generating
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentProjects.map(project => (
              <div key={project.id} className="bg-card border border-slate-800 rounded-xl overflow-hidden hover:border-slate-700 transition-colors group">
                <div className="aspect-video bg-slate-900 border-b border-slate-800 relative flex items-center justify-center">
                  {project.imageUrl ? (
                    <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover" />
                  ) : (
                    <Film className="text-slate-700" size={48} />
                  )}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Link to="/editor" className="bg-primary hover:bg-primary/90 text-white p-3 rounded-full">
                      <Edit3 size={20} />
                    </Link>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-medium truncate">{project.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">{new Date(project.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
