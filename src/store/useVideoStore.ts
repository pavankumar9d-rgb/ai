import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export interface VideoProject {
  id: string;
  title: string;
  sourceText: string;
  createdAt: number;
  videoUrl?: string;
  imageUrl?: string;
}

interface VideoStore {
  projects: VideoProject[];
  addProject: (project: VideoProject) => void;
  deleteProject: (id: string) => void;
  updateProject: (id: string, updates: Partial<VideoProject>) => void;
}

export const useVideoStore = create<VideoStore>()(
  persist(
    (set) => ({
      projects: [],
      addProject: (project) => set((state) => ({ 
        projects: [project, ...state.projects] 
      })),
      deleteProject: (id) => set((state) => ({ 
        projects: state.projects.filter(p => p.id !== id) 
      })),
      updateProject: (id, updates) => set((state) => ({ 
        projects: state.projects.map(p => p.id === id ? { ...p, ...updates } : p) 
      })),
    }),
    {
      name: 'toonify-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
