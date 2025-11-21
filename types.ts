export enum Sender {
  USER = 'user',
  BOT = 'bot'
}

export interface Attachment {
  mimeType: string;
  data: string; // Base64 string without prefix
  previewUrl?: string; // URL for displaying in UI
  fileName?: string;
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: Date;
  isError?: boolean;
  attachments?: Attachment[];
}

export type GradeLevel = 6 | 7 | 8 | 9 | null;

export interface GradeConfig {
  level: number;
  label: string;
  color: string;
  activeColor: string;
  description: string;
}