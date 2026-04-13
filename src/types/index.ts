export type Theme = 'dark' | 'light';

export type Category = 
  | 'all'
  | 'pdf' 
  | 'image' 
  | 'document' 
  | 'text' 
  | 'security' 
  | 'design'
  | 'converter';

export interface Tool {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: Category;
  hasPreview: boolean;
  acceptMultiple?: boolean;
  acceptTypes: string[];
}

export interface TaskHistory {
  id: string;
  toolId: string;
  toolName: string;
  timestamp: number;
  inputFiles: string[];
  outputFiles: string[];
  status: 'success' | 'error';
  duration: number;
}

export interface UserProfile {
  name: string;
  avatar: string;
  theme: Theme;
  recentTools: string[];
  favoriteTools: string[];
}

export interface ProcessingState {
  isProcessing: boolean;
  progress: number;
  status: string;
}
