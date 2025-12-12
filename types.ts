export interface User {
  email: string;
  name: string;
  fullName?: string;
  dob?: string;
  gender?: string;
  avatar?: string; // base64 string
  grade: string;
  level: number;
  streak: number;
  joinDate?: string;
  password?: string; // Note: In a real app, never store password in frontend state like this
}

export type SubjectType = 'Toán' | 'Vật Lý' | 'Hóa Học' | 'Sinh Học' | 'Lịch Sử' | 'Địa Lý' | 'GDCD' | 'Tin Học' | 'Công Nghệ';

export enum QuestionType {
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  TEXT = 'TEXT'
}

export interface Question {
  id: string;
  content: string; // Can include LaTeX-like syntax
  options: string[];
  correctAnswer: string; // The text of the correct option
  explanation?: string;
}

export interface QuizResult {
  id: string;
  subject?: string;
  topic: string;
  score: number;
  totalQuestions: number;
  date: string;
  timeSpentSeconds: number;
  difficulty: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string; // base64
  isError?: boolean;
}

export type ViewState = 'LOGIN' | 'HOME' | 'PRACTICE' | 'CHAT' | 'PROGRESS' | 'HISTORY' | 'PROFILE';

export interface AttendanceDay {
  day: number;
  label: string;
  checked: boolean;
}