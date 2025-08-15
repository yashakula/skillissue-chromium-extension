import { ExtractedData, ProblemData, CodeData } from '@/types/extension';
import { AIContext, ChatMessage, AIProvider } from '@/types/ai';
import { PromptBuilder } from '@/utils/promptBuilder';
import { MarkdownFormatter } from '@/utils/markdownFormatter';

class SidePanelManager {
  private messages: ChatMessage[] = [];
  private currentProblem: ProblemData | null = null;
  private currentCode: CodeData | null = null;
  private sessionStart: number = Date.now();
  private currentProvider: AIProvider | null = null;
  private lastProblemUrl: string | null = null;

  constructor() {
    this.initializeElements();
    this.attachEventListeners();
    this.setupNavigationDetection();
    this.initialize();
  }

  private initializeElements() {
    // All DOM element initialization will be done in event handlers to avoid null references
  }

  private setupNavigationDetection() {
    // Listen for tab updates to detect navigation
    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
      if (changeInfo.url && tab.url?.includes('leetcode.com/problems/')) {
        // URL changed to a different problem, reinitialize
        setTimeout(() => this.initialize(), 1000);
      }
    });
  }

  private attachEventListeners() {
    // Use more specific event listeners instead of delegation
    setTimeout(() => {
      // Settings button
      const settingsBtn = document.getElementById('settings-btn');
      if (settingsBtn) {
        console.log('Settings button found, adding listener');
        settingsBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          console.log('Settings button clicked directly');
          this.showSettings();
        });
      } else {
        console.log('Settings button not found');
      }

      // Help button
      const helpBtn = document.getElementById('help-btn');
      if (helpBtn) {
        helpBtn.addEventListener('click', () => this.startChat());
      }

      // Back buttons
      const backBtn = document.getElementById('back-btn');
      const settingsBackBtn = document.getElementById('settings-back-btn');
      if (backBtn) backBtn.addEventListener('click', () => this.showOverview());
      if (settingsBackBtn)
        settingsBackBtn.addEventListener('click', () => this.showOverview());

      // Settings page buttons
      const saveBtn = document.getElementById('save-settings');
      const testBtn = document.getElementById('test-connection');
      const toggleBtn = document.getElementById('toggle-key-visibility');

      if (saveBtn) saveBtn.addEventListener('click', () => this.saveSettings());
      if (testBtn)
        testBtn.addEventListener('click', () => this.testConnection());
      if (toggleBtn)
        toggleBtn.addEventListener('click', () =>
          this.toggleApiKeyVisibility()
        );

      // Chat buttons
      const sendBtn = document.getElementById('send-btn');
      const reviewCodeBtn = document.getElementById('review-code-btn');
      if (sendBtn) sendBtn.addEventListener('click', () => this.sendMessage());
      if (reviewCodeBtn)
        reviewCodeBtn.addEventListener('click', () => this.reviewCode());

      // Retry button
      const retryBtn = document.getElementById('retry-btn');
      if (retryBtn) retryBtn.addEventListener('click', () => this.initialize());
    }, 100); // Small delay to ensure DOM is ready

    document.addEventListener('keydown', (e) => {
      const target = e.target as HTMLElement;
      if (target.id === 'chat-input' && e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });

    document.addEventListener('input', (e) => {
      const target = e.target as HTMLTextAreaElement;
      if (target.id === 'chat-input') {
        target.style.height = 'auto';
        target.style.height = Math.min(target.scrollHeight, 120) + 'px';
      }
    });
  }

  private async initialize() {
    this.setState('loading');

    try {
      const data = await this.extractProblemData();

      if (!data.problem && !data.code) {
        throw new Error(
          'Please navigate to a LeetCode problem page to get started.'
        );
      }

      // Check if this is a new problem - clear session if so
      const currentProblemUrl = data.problem?.title || '';
      if (this.lastProblemUrl && this.lastProblemUrl !== currentProblemUrl) {
        this.clearSession();
      }

      this.lastProblemUrl = currentProblemUrl;
      this.currentProblem = data.problem;
      this.currentCode = data.code;

      this.updateOverviewDisplay();
      this.setState('overview');
    } catch (error) {
      this.showError(
        error instanceof Error ? error.message : 'Failed to load problem data'
      );
    }
  }

  private async extractProblemData(): Promise<ExtractedData> {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    if (!tab.id) {
      throw new Error('No active tab found');
    }

    if (!tab.url?.includes('leetcode.com/problems/')) {
      throw new Error('Please navigate to a LeetCode problem page');
    }

    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content/content.js'],
      });
    } catch (error) {
      console.log('Content script injection:', error);
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));

    const response = await chrome.tabs.sendMessage(tab.id, {
      action: 'extractData',
    });

    if (!response) {
      throw new Error(
        'Failed to extract problem data. Please refresh the page and try again.'
      );
    }

    return response;
  }

  private updateOverviewDisplay() {
    const problemTitle = document.getElementById('problem-title');
    const problemDesc = document.getElementById('problem-desc');
    const difficultyBadge = document.getElementById('difficulty-badge');
    const platformBadge = document.getElementById('platform-badge');
    const codeDisplay = document.getElementById('code-display');
    const codeLanguage = document.getElementById('code-language');
    const codeLines = document.getElementById('code-lines');

    if (
      this.currentProblem &&
      problemTitle &&
      problemDesc &&
      difficultyBadge &&
      platformBadge
    ) {
      problemTitle.textContent = this.currentProblem.title;
      problemDesc.textContent =
        this.currentProblem.description || 'Problem description not available';

      difficultyBadge.textContent = this.currentProblem.difficulty || 'Unknown';
      difficultyBadge.className = `difficulty-badge ${(this.currentProblem.difficulty || 'unknown').toLowerCase()}`;

      platformBadge.textContent = this.currentProblem.platform;
    }

    if (codeDisplay && codeLanguage && codeLines) {
      if (this.currentCode) {
        // Display the code as-is, preserving original indentation
        const cleanCode = this.currentCode.code?.trim() || '';

        codeDisplay.textContent = cleanCode || '# No code detected yet';
        codeLanguage.textContent = this.currentCode.language.toLowerCase();

        const lineCount = cleanCode
          .split('\n')
          .filter((line) => line.trim().length > 0).length;
        codeLines.textContent = `${lineCount} lines`;
      } else {
        codeDisplay.textContent = '# Start coding to see your solution here';
        codeLanguage.textContent = 'python';
        codeLines.textContent = '0 lines';
      }
    }
  }

  private startChat(initialMessage?: string) {
    this.setState('chat');

    const chatProblemTitle = document.getElementById('chat-problem-title');
    const chatDifficulty = document.getElementById('chat-difficulty');

    // Update chat header
    if (this.currentProblem && chatProblemTitle && chatDifficulty) {
      chatProblemTitle.textContent = this.currentProblem.title;
      chatDifficulty.textContent = this.currentProblem.difficulty || 'Unknown';
      chatDifficulty.className = `difficulty-badge ${(this.currentProblem.difficulty || 'unknown').toLowerCase()}`;
    }

    // Clear previous messages except welcome message
    this.messages = [];
    this.renderMessages();

    // Send initial message if provided
    if (initialMessage) {
      const chatInput = document.getElementById(
        'chat-input'
      ) as HTMLTextAreaElement;
      if (chatInput) {
        chatInput.value = initialMessage;
        setTimeout(() => this.sendMessage(), 100);
      }
    }
  }

  private async sendMessage() {
    console.log('sendMessage called');

    const chatInput = document.getElementById(
      'chat-input'
    ) as HTMLTextAreaElement;
    if (!chatInput) {
      console.error('Chat input element not found');
      return;
    }

    const content = chatInput.value.trim();
    console.log('Message content:', content);
    if (!content) return;

    // Check if API key is configured
    console.log('Current provider before check:', this.currentProvider);

    if (!this.currentProvider?.apiKey) {
      console.log('No current provider, loading from storage');
      const result = await chrome.storage.local.get(['claudeApiKey']);
      console.log('Storage result:', result);

      if (!result.claudeApiKey) {
        console.error('No API key found in storage');
        this.showError(
          'Please configure your Claude API key in settings first.'
        );
        return;
      }

      this.currentProvider = {
        name: 'claude',
        apiKey: result.claudeApiKey,
        baseUrl: 'https://api.anthropic.com',
        model: 'claude-3-5-sonnet-20241022',
      };

      console.log('Set current provider from storage:', this.currentProvider);
    } else {
      console.log('Using existing provider:', this.currentProvider);
    }

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    this.messages.push(userMessage);
    chatInput.value = '';
    chatInput.style.height = 'auto';
    this.renderMessages();
    this.hideQuickSuggestions();

    // Show typing indicator
    this.showTypingIndicator();

    try {
      // Get AI response
      const aiResponse = await this.getAIResponse(content);

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponse,
        timestamp: Date.now(),
      };

      this.messages.push(assistantMessage);
      this.hideTypingIndicator();
      this.renderMessages();
    } catch (error) {
      this.hideTypingIndicator();
      console.error('AI response error details:', error);

      let errorMessage =
        'Failed to get AI response. Please check your API key and try again.';
      if (error instanceof Error) {
        errorMessage = `AI Error: ${error.message}`;
      }

      this.showError(errorMessage);
    }
  }

  private async getAIResponse(userMessage: string): Promise<string> {
    console.log('getAIResponse called with message:', userMessage);

    if (!this.currentProvider) {
      console.error('No AI provider configured');
      throw new Error('No AI provider configured');
    }

    console.log('Current provider:', this.currentProvider);
    console.log('API key length:', this.currentProvider.apiKey?.length);

    // Build context for AI
    const context: AIContext = {
      problem: this.currentProblem,
      code: this.currentCode,
      conversation: {
        messages: this.messages,
        sessionStart: this.sessionStart,
      },
    };

    console.log('Built context:', context);

    // Build prompt using PromptBuilder
    const promptTemplate = PromptBuilder.buildPrompt(context, userMessage);
    console.log('Prompt template:', promptTemplate);

    const apiPayload = PromptBuilder.formatForAPI(promptTemplate);
    console.log('API payload:', apiPayload);

    const requestBody = {
      model: this.currentProvider.model,
      max_tokens: 1000,
      system: apiPayload.system,
      messages: apiPayload.messages,
    };

    console.log('Request body for Claude API:', requestBody);

    // Call Claude API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.currentProvider.apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify(requestBody),
    });

    console.log('Claude API response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Claude API error details:', {
        status: response.status,
        statusText: response.statusText,
        errorText: errorText,
      });

      let userFriendlyError = `API request failed: ${response.status}`;
      try {
        const errorData = JSON.parse(errorText);
        if (errorData.error?.message) {
          userFriendlyError = errorData.error.message;
        }
      } catch (e) {
        // Error text is not JSON
      }

      throw new Error(userFriendlyError);
    }

    const data = await response.json();
    console.log('Claude API success response:', data);

    if (!data.content || !data.content[0] || !data.content[0].text) {
      console.error('Unexpected response format:', data);
      throw new Error('Unexpected response format from Claude API');
    }

    return data.content[0].text;
  }

  private renderMessages() {
    const messagesContainer = document.getElementById('messages-container');
    if (!messagesContainer) return;

    // Keep the welcome message and add new messages
    const welcomeMessage = messagesContainer.querySelector('.ai-message');
    messagesContainer.innerHTML = '';

    if (welcomeMessage && this.messages.length === 0) {
      messagesContainer.appendChild(welcomeMessage);
    }

    this.messages.forEach((message) => {
      const messageEl = this.createMessageElement(message);
      messagesContainer.appendChild(messageEl);
    });

    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  private createMessageElement(message: ChatMessage): HTMLElement {
    const messageDiv = document.createElement('div');
    messageDiv.className = `${message.role}-message`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = message.role === 'assistant' ? '🤖' : '👤';

    const content = document.createElement('div');
    content.className = 'message-content';

    if (message.role === 'assistant') {
      // Format AI responses with markdown
      const formattedContent = MarkdownFormatter.formatMessage(message.content);
      content.innerHTML = formattedContent;
    } else {
      // Keep user messages as plain text
      const p = document.createElement('p');
      p.textContent = message.content;
      content.appendChild(p);
    }

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);

    return messageDiv;
  }

  private showTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    const messagesContainer = document.getElementById('messages-container');

    if (typingIndicator) {
      typingIndicator.classList.remove('hidden');
    }
    if (messagesContainer) {
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
  }

  private hideTypingIndicator() {
    const typingIndicator = document.getElementById('typing-indicator');
    if (typingIndicator) {
      typingIndicator.classList.add('hidden');
    }
  }

  private hideQuickSuggestions() {
    const quickSuggestions = document.getElementById('quick-suggestions');
    if (quickSuggestions) {
      quickSuggestions.style.display = 'none';
    }
  }

  private showSettings() {
    console.log('showSettings called');
    this.setState('settings');
    this.loadSettings();
  }

  private async loadSettings() {
    try {
      const result = await chrome.storage.local.get(['claudeApiKey']);
      const apiKeyInput = document.getElementById(
        'api-key'
      ) as HTMLInputElement;

      if (result.claudeApiKey && apiKeyInput) {
        apiKeyInput.value = result.claudeApiKey;
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  }

  private toggleApiKeyVisibility() {
    const apiKeyInput = document.getElementById('api-key') as HTMLInputElement;
    const toggleBtn = document.getElementById('toggle-key-visibility');

    if (apiKeyInput && toggleBtn) {
      const isPassword = apiKeyInput.type === 'password';
      apiKeyInput.type = isPassword ? 'text' : 'password';
      toggleBtn.innerHTML = `<span class="icon">${isPassword ? '🙈' : '👁️'}</span>`;
    }
  }

  private async saveSettings() {
    try {
      const apiKeyInput = document.getElementById(
        'api-key'
      ) as HTMLInputElement;
      if (!apiKeyInput) return;

      const apiKey = apiKeyInput.value.trim();

      if (!apiKey) {
        this.showSettingsStatus('Please enter your Claude API key', 'error');
        return;
      }

      await chrome.storage.local.set({
        claudeApiKey: apiKey,
      });

      this.currentProvider = {
        name: 'claude',
        apiKey,
        baseUrl: 'https://api.anthropic.com',
        model: 'claude-3-5-sonnet-20241022',
      };

      this.showSettingsStatus('Settings saved successfully!', 'success');
    } catch (error) {
      console.error('Failed to save settings:', error);
      this.showSettingsStatus('Failed to save settings', 'error');
    }
  }

  private async testConnection() {
    try {
      const apiKeyInput = document.getElementById(
        'api-key'
      ) as HTMLInputElement;
      if (!apiKeyInput) {
        console.error('API key input not found');
        return;
      }

      const apiKey = apiKeyInput.value.trim();
      console.log('Testing with API key length:', apiKey.length);
      console.log('API key starts with:', apiKey.substring(0, 10) + '...');

      if (!apiKey) {
        this.showSettingsStatus('Please enter your API key first', 'error');
        return;
      }

      // Validate API key format (Claude keys start with 'sk-ant-')
      if (!apiKey.startsWith('sk-ant-')) {
        this.showSettingsStatus(
          'Invalid API key format. Claude keys should start with "sk-ant-"',
          'error'
        );
        return;
      }

      this.showSettingsStatus('Testing connection...', 'info');

      console.log('Making request to Claude API...');

      // Test Claude API connection with a simple request
      const requestBody = {
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Hi' }],
      };

      console.log('Request body:', requestBody);

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify(requestBody),
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);

      if (response.ok) {
        const data = await response.json();
        console.log('Success response:', data);
        this.showSettingsStatus('Connection successful!', 'success');
      } else {
        const errorText = await response.text();
        console.error('API test failed:', response.status, response.statusText);
        console.error('Error response:', errorText);

        let errorMessage = `Connection failed: ${response.status}`;

        try {
          const errorData = JSON.parse(errorText);
          if (errorData.error && errorData.error.message) {
            errorMessage = errorData.error.message;
          }
        } catch (e) {
          // Error text is not JSON, use as is
          if (errorText.length < 100) {
            errorMessage = errorText;
          }
        }

        this.showSettingsStatus(errorMessage, 'error');
      }
    } catch (error) {
      console.error('Connection test failed with exception:', error);

      let errorMessage = 'Connection test failed';

      if (error instanceof TypeError && error.message.includes('fetch')) {
        errorMessage = 'Network error - check your internet connection';
      } else if (error instanceof Error) {
        errorMessage = `Error: ${error.message}`;
      }

      this.showSettingsStatus(errorMessage, 'error');
    }
  }

  private showSettingsStatus(
    message: string,
    type: 'success' | 'error' | 'info'
  ) {
    const settingsStatus = document.getElementById('settings-status');
    const statusMessage = document.getElementById('status-message');

    if (settingsStatus && statusMessage) {
      statusMessage.textContent = message;
      settingsStatus.className = `settings-status ${type}`;
      settingsStatus.classList.remove('hidden');

      // Hide after 3 seconds for success/info messages
      if (type !== 'error') {
        setTimeout(() => {
          settingsStatus.classList.add('hidden');
        }, 3000);
      }
    }
  }

  private clearSession() {
    console.log('Clearing session for new problem');
    this.messages = [];
    this.sessionStart = Date.now();
  }

  private setState(
    state: 'loading' | 'overview' | 'chat' | 'error' | 'settings'
  ) {
    const states = [
      'overview-state',
      'chat-state',
      'loading-state',
      'error-state',
      'settings-state',
    ];

    // Hide all states
    states.forEach((stateId) => {
      const element = document.getElementById(stateId);
      if (element) {
        element.classList.add('hidden');
      }
    });

    // Show current state
    const currentStateId = `${state}-state`;
    const currentElement = document.getElementById(currentStateId);
    if (currentElement) {
      currentElement.classList.remove('hidden');
    }
  }

  private showOverview() {
    this.setState('overview');
  }

  private showError(message: string) {
    const errorMessageEl = document.getElementById('error-message');
    if (errorMessageEl) {
      errorMessageEl.textContent = message;
    }
    this.setState('error');
  }

  private async reviewCode() {
    console.log('reviewCode called');

    try {
      // First, get the latest code from the page
      await this.refreshCodeFromPage();

      if (!this.currentCode || !this.currentCode.code.trim()) {
        this.showError('No code detected to review. Start coding first!');
        return;
      }

      // Check if API key is configured
      if (!this.currentProvider?.apiKey) {
        const result = await chrome.storage.local.get(['claudeApiKey']);
        if (!result.claudeApiKey) {
          this.showError(
            'Please configure your Claude API key in settings first.'
          );
          return;
        }
        this.currentProvider = {
          name: 'claude',
          apiKey: result.claudeApiKey,
          baseUrl: 'https://api.anthropic.com',
          model: 'claude-3-5-sonnet-20241022',
        };
      }

      // Show typing indicator
      this.showTypingIndicator();

      // Build context for code review
      const context: AIContext = {
        problem: this.currentProblem,
        code: this.currentCode,
        conversation: {
          messages: this.messages,
          sessionStart: this.sessionStart,
        },
      };

      // Build code review prompt
      const reviewTemplate = PromptBuilder.buildCodeReviewPrompt(context);

      // Call Claude API for code review
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.currentProvider.apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: this.currentProvider.model,
          max_tokens: 1000,
          system: reviewTemplate.systemPrompt,
          messages: [
            {
              role: 'user',
              content:
                reviewTemplate.contextPrompt +
                '\n\n' +
                reviewTemplate.userMessage,
            },
          ],
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Code review API error:', response.status, errorText);
        throw new Error(`Code review failed: ${response.status}`);
      }

      const data = await response.json();
      const reviewContent = data.content[0].text;

      // Add code review message to chat
      const reviewMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: `🔍 **Code Review:**\n\n${reviewContent}`,
        timestamp: Date.now(),
      };

      this.messages.push(reviewMessage);
      this.hideTypingIndicator();
      this.renderMessages();
    } catch (error) {
      this.hideTypingIndicator();
      console.error('Code review error:', error);
      this.showError('Failed to review code. Please try again.');
    }
  }

  private async refreshCodeFromPage() {
    try {
      const [tab] = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });

      if (!tab.id) {
        return;
      }

      // Re-extract code from the page
      const response = await chrome.tabs.sendMessage(tab.id, {
        action: 'extractData',
      });

      if (response && response.code) {
        this.currentCode = response.code;
        console.log('Refreshed code from page:', this.currentCode);
      }
    } catch (error) {
      console.error('Failed to refresh code from page:', error);
    }
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new SidePanelManager();
});
