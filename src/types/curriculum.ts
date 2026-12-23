export type TopicLevel = 'Basic' | 'Intermediate' | 'Advanced';

export type CodeLanguage =
  | 'c'
  | 'cpp'
  | 'java'
  | 'python'
  | 'javascript'
  | 'sql'
  | 'html'
  | 'typescript'
  | 'bash'
  | 'yaml';

export type SubjectTrack = 'systems' | 'code' | 'engineering' | 'career';

export type DiagramId =
  | 'logic-pipeline'
  | 'os-lifecycle'
  | 'dbms-acid'
  | 'tcp-handshake'
  | 'dsa-complexity'
  | 'toc-hierarchy'
  | 'compiler-phases'
  | 'sdlc-cycle'
  | 'web-request'
  | 'cloud-layers'
  | 'cia-triad'
  | 'interview-funnel';

export interface CodeSnippet {
  language: CodeLanguage;
  label: string;
  code: string;
  explanation?: string;
}

export interface ComparisonTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface TopicSection {
  heading: string;
  body?: string;
  bullets?: string[];
  table?: ComparisonTable;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Topic {
  id: string;
  title: string;
  level: TopicLevel;
  readTime: string;
  summary: string;
  analogy: string;
  sections: TopicSection[];
  codeExamples?: CodeSnippet[];
  keyPoints: string[];
  quiz?: QuizQuestion;
}

export interface Subject {
  id: string;
  order: string;
  title: string;
  shortTitle: string;
  track: SubjectTrack;
  tagline: string;
  overview: string;
  accentHex: string;
  image?: string;
  diagramId: DiagramId;
  topics: Topic[];
}

export type LanguageCode =
  | 'en'
  | 'hi'
  | 'es'
  | 'fr'
  | 'de'
  | 'zh'
  | 'ar'
  | 'ja'
  | 'pt'
  | 'ko';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
}

export interface TranslatedTopicContent {
  title: string;
  summary: string;
  analogy: string;
  sections: Array<{
    heading: string;
    body: string;
    bullets: string[];
  }>;
  keyPoints: string[];
}

export interface PlaygroundTemplate {
  id: string;
  title: string;
  description: string;
  python: string;
  javascript: string;
}
