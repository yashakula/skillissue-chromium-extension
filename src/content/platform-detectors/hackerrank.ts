import { PlatformDetector, ProblemData, CodeData } from '@/types/extension';

export const hackerrankDetector: PlatformDetector = {
  name: 'HackerRank',
  matches: (url: string) => url.includes('hackerrank.com/challenges/'),
  
  extractProblem: (): ProblemData | null => {
    try {
      // Extract problem name from URL: hackerrank.com/challenges/simple-array-sum -> "simple-array-sum"
      const urlMatch = window.location.pathname.match(/\/challenges\/([^\/]+)/);
      const problemSlug = urlMatch ? urlMatch[1] : 'unknown';
      const problemName = problemSlug.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' ');

      // Try multiple selectors for title
      const titleSelectors = [
        '.challenge-title',
        'h1.ui-icon-label',
        '.problem-statement h1',
        'h1[class*="title"]',
        '.challenge-name',
        'h1'
      ];

      let title = '';
      for (const selector of titleSelectors) {
        const element = document.querySelector(selector);
        if (element?.textContent) {
          title = element.textContent.trim();
          break;
        }
      }
      
      if (!title) title = problemName;

      // Look for problem description
      const descriptionSelectors = [
        '.challenge-body-html',
        '.problem-statement',
        '.challenge-text',
        '.problem-text',
        '[class*="problem-statement"]',
        '.challenge-body'
      ];

      let description = '';
      for (const selector of descriptionSelectors) {
        const element = document.querySelector(selector);
        if (element && element.textContent && element.textContent.trim().length > 50) {
          description = element.textContent.trim();
          break;
        }
      }

      // Extract difficulty
      const difficultySelectors = [
        '.difficulty',
        '.challenge-difficulty',
        '[class*="difficulty"]',
        '.problem-difficulty'
      ];

      let difficulty = '';
      for (const selector of difficultySelectors) {
        const element = document.querySelector(selector);
        if (element?.textContent) {
          difficulty = element.textContent.trim();
          break;
        }
      }

      return {
        title,
        description: description || 'Problem description not found',
        difficulty: difficulty || 'Unknown',
        platform: 'HackerRank',
        url: window.location.href
      };
    } catch (error) {
      console.error('Error extracting HackerRank problem:', error);
      return null;
    }
  },

  extractCode: (): CodeData | null => {
    try {
      // Monaco Editor
      const monacoEditor = document.querySelector('.monaco-editor textarea') as HTMLTextAreaElement;
      if (monacoEditor) {
        const code = monacoEditor.value || '';
        const languageElement = document.querySelector('.language-selector') ||
                               document.querySelector('.select-language');
        const language = languageElement?.textContent?.trim() || 'unknown';
        
        return {
          language,
          code,
          editorType: 'monaco'
        };
      }

      // CodeMirror
      const codeMirrorElement = document.querySelector('.CodeMirror');
      if (codeMirrorElement && (codeMirrorElement as any).CodeMirror) {
        const codeMirror = (codeMirrorElement as any).CodeMirror;
        const code = codeMirror.getValue() || '';
        const languageElement = document.querySelector('.language-selector') ||
                               document.querySelector('.select-language');
        const language = languageElement?.textContent?.trim() || 'unknown';
        
        return {
          language,
          code,
          editorType: 'codemirror'
        };
      }

      return null;
    } catch (error) {
      console.error('Error extracting HackerRank code:', error);
      return null;
    }
  }
};