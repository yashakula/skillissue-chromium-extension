export interface ProblemData {
  title: string;
  description: string;
  difficulty?: string;
  tags?: string[];
  constraints?: string;
  examples?: string[];
  platform: string;
  url: string;
}

export interface CodeData {
  language: string;
  code: string;
  editorType: string;
}

export interface ExtractedData {
  problem: ProblemData | null;
  code: CodeData | null;
  timestamp: number;
}

export interface PlatformDetector {
  name: string;
  matches: (url: string) => boolean;
  extractProblem: () => ProblemData | null;
  extractCode: () => CodeData | null;
}