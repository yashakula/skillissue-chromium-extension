export class MarkdownFormatter {
  static formatMessage(text: string): string {
    let formatted = text;

    // Code blocks (```code```)
    formatted = formatted.replace(
      /```(\w+)?\n([\s\S]*?)```/g,
      '<div class="code-block"><div class="code-header">$1</div><pre><code class="language-$1">$2</code></pre></div>'
    );

    // Inline code (`code`)
    formatted = formatted.replace(
      /`([^`]+)`/g,
      '<code class="inline-code">$1</code>'
    );

    // Bold text (**text**)
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Italic text (*text*)
    formatted = formatted.replace(/\*([^*]+)\*/g, '<em>$1</em>');

    // Headers (### Header)
    formatted = formatted.replace(
      /^### (.*$)/gm,
      '<h3 class="ai-header">$1</h3>'
    );
    formatted = formatted.replace(
      /^## (.*$)/gm,
      '<h2 class="ai-header">$1</h2>'
    );

    // Bullet points (- item)
    formatted = formatted.replace(
      /^- (.*)$/gm,
      '<li class="ai-list-item">$1</li>'
    );

    // Wrap consecutive list items in ul
    formatted = formatted.replace(
      /(<li class="ai-list-item">.*<\/li>(?:\s*<li class="ai-list-item">.*<\/li>)*)/gs,
      '<ul class="ai-list">$1</ul>'
    );

    // Numbered lists (1. item)
    formatted = formatted.replace(
      /^\d+\. (.*)$/gm,
      '<li class="ai-list-item">$1</li>'
    );

    // Questions/prompts (lines ending with ?)
    formatted = formatted.replace(
      /^(.*\?)$/gm,
      '<div class="ai-question">$1</div>'
    );

    // Line breaks
    formatted = formatted.replace(/\n\n/g, '</p><p class="ai-paragraph">');
    formatted = formatted.replace(/\n/g, '<br>');

    // Wrap in paragraph if doesn't start with block element
    if (!formatted.match(/^<(h[1-6]|div|ul|ol|pre)/)) {
      formatted = '<p class="ai-paragraph">' + formatted + '</p>';
    }

    return formatted;
  }

  static highlightCode(code: string, language: string): string {
    // Basic syntax highlighting for common languages
    if (language === 'javascript' || language === 'js') {
      return this.highlightJavaScript(code);
    } else if (language === 'python') {
      return this.highlightPython(code);
    } else if (language === 'java') {
      return this.highlightJava(code);
    }
    return code;
  }

  private static highlightJavaScript(code: string): string {
    let highlighted = code;

    // Keywords
    const keywords = [
      'function',
      'const',
      'let',
      'var',
      'if',
      'else',
      'for',
      'while',
      'return',
      'class',
      'extends',
      'import',
      'export',
    ];
    keywords.forEach((keyword) => {
      highlighted = highlighted.replace(
        new RegExp(`\\b${keyword}\\b`, 'g'),
        `<span class="keyword">${keyword}</span>`
      );
    });

    // Strings
    highlighted = highlighted.replace(
      /(["'])((?:\\.|(?!\1)[^\\])*?)\1/g,
      '<span class="string">$1$2$1</span>'
    );

    // Comments
    highlighted = highlighted.replace(
      /\/\/(.*?)$/gm,
      '<span class="comment">//$1</span>'
    );

    // Numbers
    highlighted = highlighted.replace(
      /\b(\d+)\b/g,
      '<span class="number">$1</span>'
    );

    return highlighted;
  }

  private static highlightPython(code: string): string {
    let highlighted = code;

    // Keywords
    const keywords = [
      'def',
      'class',
      'if',
      'else',
      'elif',
      'for',
      'while',
      'return',
      'import',
      'from',
      'try',
      'except',
      'with',
      'as',
    ];
    keywords.forEach((keyword) => {
      highlighted = highlighted.replace(
        new RegExp(`\\b${keyword}\\b`, 'g'),
        `<span class="keyword">${keyword}</span>`
      );
    });

    // Strings
    highlighted = highlighted.replace(
      /(["'])((?:\\.|(?!\1)[^\\])*?)\1/g,
      '<span class="string">$1$2$1</span>'
    );

    // Comments
    highlighted = highlighted.replace(
      /#(.*?)$/gm,
      '<span class="comment">#$1</span>'
    );

    return highlighted;
  }

  private static highlightJava(code: string): string {
    let highlighted = code;

    // Keywords
    const keywords = [
      'public',
      'private',
      'class',
      'interface',
      'extends',
      'implements',
      'if',
      'else',
      'for',
      'while',
      'return',
      'int',
      'String',
      'boolean',
      'void',
    ];
    keywords.forEach((keyword) => {
      highlighted = highlighted.replace(
        new RegExp(`\\b${keyword}\\b`, 'g'),
        `<span class="keyword">${keyword}</span>`
      );
    });

    // Strings
    highlighted = highlighted.replace(
      /(["'])((?:\\.|(?!\1)[^\\])*?)\1/g,
      '<span class="string">$1$2$1</span>'
    );

    // Comments
    highlighted = highlighted.replace(
      /\/\/(.*?)$/gm,
      '<span class="comment">//$1</span>'
    );

    return highlighted;
  }
}
