import { PlatformDetector, ProblemData, CodeData } from '@/types/extension';

export const leetcodeDetector: PlatformDetector = {
  name: 'LeetCode',
  matches: (url: string) => url.includes('leetcode.com/problems/'),

  extractProblem: (): ProblemData | null => {
    try {
      const urlMatch = window.location.pathname.match(/\/problems\/([^\/]+)/);
      const problemSlug = urlMatch ? urlMatch[1] : 'unknown';
      const problemName = problemSlug
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

      const titleElement =
        document.querySelector('[data-cy="question-title"]') ||
        document.querySelector('h1[class*="title"]') ||
        document.querySelector('.css-v3d350') ||
        document.querySelector('h1');

      const title = titleElement?.textContent?.trim() || problemName;

      const descriptionSelectors = [
        '[data-track-load="description_content"]',
        '.content__u3I1',
        '.question-content',
        '[class*="content"] [class*="description"]',
        '.elfjS',
        '[data-cy="question-detail-main-tabs"] div[class*="content"]',
      ];

      let description = '';
      for (const selector of descriptionSelectors) {
        const element = document.querySelector(selector);
        if (
          element &&
          element.textContent &&
          element.textContent.trim().length > 50
        ) {
          description = element.textContent.trim();
          break;
        }
      }

      const difficultySelectors = [
        '[diff]',
        '.difficulty',
        '[data-degree]',
        '[class*="difficulty"]',
        'div[class*="text-difficulty"]',
      ];

      let difficulty = '';
      for (const selector of difficultySelectors) {
        const element = document.querySelector(selector);
        if (element?.textContent) {
          difficulty = element.textContent.trim();
          break;
        }
      }

      const tagsElements = document.querySelectorAll(
        '[data-cy="topic-tag"], .topic-tag, [class*="tag"]'
      );
      const tags = Array.from(tagsElements)
        .map((el) => el.textContent?.trim())
        .filter((tag) => tag && tag.length > 0) as string[];

      return {
        title,
        description: description || 'Problem description not found',
        difficulty: difficulty || 'Unknown',
        tags,
        platform: 'LeetCode',
        url: window.location.href,
      };
    } catch (error) {
      console.error('Error extracting LeetCode problem:', error);
      return null;
    }
  },

  extractCode: (): CodeData | null => {
    try {
      console.log('=== EXTRACTING CODE FROM LEETCODE ===');

      // Method 1: Monaco models
      if ((window as any).monaco) {
        console.log('Monaco available, checking models...');
        const models = (window as any).monaco.editor.getModels();
        if (models && models.length > 0) {
          for (const model of models) {
            const code = model.getValue();
            console.log(
              'Model found - URI:',
              model.uri.toString(),
              'Length:',
              code.length
            );
            if (code && code.trim() && code.length > 50) {
              console.log('SUCCESS: Found substantial code via Monaco model');
              console.log('Code preview:', code.substring(0, 200));
              return {
                language: 'python',
                code,
                editorType: 'monaco-model',
              };
            }
          }
        }

        // Method 2: Monaco editors
        const editors = (window as any).monaco.editor.getEditors();
        if (editors && editors.length > 0) {
          for (const editor of editors) {
            const code = editor.getValue();
            console.log('Editor found - Length:', code.length);
            if (code && code.trim() && code.length > 50) {
              console.log('SUCCESS: Found substantial code via Monaco editor');
              console.log('Code preview:', code.substring(0, 200));
              return {
                language: 'python',
                code,
                editorType: 'monaco-editor',
              };
            }
          }
        }
      }

      // Method 3: DOM extraction from Monaco container
      const monacoContainers = document.querySelectorAll('.monaco-editor');
      console.log('Found', monacoContainers.length, 'Monaco containers');

      for (let i = 0; i < monacoContainers.length; i++) {
        const container = monacoContainers[i];
        console.log('Checking container', i);

        // Get all text from container
        const allText = container.textContent || '';
        console.log('Container text length:', allText.length);

        if (allText.trim() && allText.length > 100) {
          // Clean up the text (remove line numbers, extra whitespace)
          const lines = allText.split('\n');
          const codeLines = lines.filter((line) => {
            const trimmed = line.trim();
            // Skip empty lines and lines that are just numbers (line numbers)
            return trimmed && !/^\d+$/.test(trimmed);
          });

          const cleanCode = codeLines.join('\n').trim();
          console.log('Cleaned code length:', cleanCode.length);

          if (cleanCode.length > 50) {
            console.log('SUCCESS: Found code via DOM extraction');
            console.log('Code preview:', cleanCode.substring(0, 200));
            return {
              language: 'python',
              code: cleanCode,
              editorType: 'monaco-dom',
            };
          }
        }
      }

      // Method 4: Fallback to any substantial text
      const allElements = document.querySelectorAll('*');
      for (let i = 0; i < allElements.length; i++) {
        const element = allElements[i];
        const text = element.textContent || '';

        // Look for Python-like code patterns
        if (
          text.length > 100 &&
          (text.includes('def ') ||
            text.includes('class ') ||
            text.includes('return ')) &&
          (text.includes('self') ||
            text.includes('edges') ||
            text.includes('visited'))
        ) {
          console.log(
            'SUCCESS: Found Python-like code in element:',
            element.tagName
          );
          console.log('Code preview:', text.substring(0, 200));
          return {
            language: 'python',
            code: text.trim(),
            editorType: 'dom-search',
          };
        }
      }

      console.log('FAILED: No code found with any method');
      return null;
    } catch (error) {
      console.error('Error extracting LeetCode code:', error);
      return null;
    }
  },
};
