export interface PostIt {
  id: string;
  text: string;
  color: string; // Tailwind bg color class or hex, e.g. "bg-amber-100"
  createdAt: number;
}

export interface CanvasBlock {
  id: string;
  name: string;
  iconName: string; // Lucide icon identifier
  description: string;
  placeholder: string;
  questions: string[];
  items: PostIt[];
  order: number; // Suggested fill order: 1 for segments, 2 for proposals, etc.
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

export type BizzMood = 'neutral' | 'happy' | 'thinking' | 'curious' | 'excited' | 'idea';
