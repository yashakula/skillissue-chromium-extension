export interface AIContext {
  problem: {
    title: string;
    description: string;
    difficulty?: string;
    platform: string;
    url: string;
    tags?: string[];
    constraints?: string;
    examples?: string[];
  } | null;

  code: {
    language: string;
    code: string;
    editorType: string;
  } | null;

  conversation: {
    messages: ChatMessage[];
    sessionStart: number;
  };

  submission?: {
    status:
      | 'accepted'
      | 'wrong_answer'
      | 'time_limit_exceeded'
      | 'memory_limit_exceeded'
      | 'runtime_error';
    runtime?: string;
    memory?: string;
    testCasesPassed?: number;
    totalTestCases?: number;
    failedTestCase?: string;
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface AIPromptTemplate {
  systemPrompt: string;
  contextPrompt: string;
  userMessage: string;
}

export interface AIProvider {
  name: string;
  apiKey: string;
  baseUrl?: string;
  model?: string;
}

export interface AIResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  model?: string;
}
