import { ExtractedData } from '@/types/extension';

class PopupManager {
  private extractBtn: HTMLButtonElement;
  private currentDataDiv: HTMLElement;
  private loading: HTMLElement;
  private error: HTMLElement;
  private errorMessage: HTMLElement;

  constructor() {
    this.extractBtn = document.getElementById('extract-btn') as HTMLButtonElement;
    this.currentDataDiv = document.getElementById('current-data') as HTMLElement;
    this.loading = document.getElementById('loading') as HTMLElement;
    this.error = document.getElementById('error') as HTMLElement;
    this.errorMessage = document.getElementById('error-message') as HTMLElement;

    this.init();
  }

  private init() {
    this.extractBtn.addEventListener('click', () => this.extractCurrentPage());
  }

  private async extractCurrentPage() {
    this.showLoading();
    this.hideError();

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab.id) {
        throw new Error('No active tab found');
      }

      // Check if we're on a supported platform
      if (!tab.url?.includes('leetcode.com/problems/')) {
        throw new Error('Please navigate to a LeetCode problem page');
      }

      // Inject content script if needed
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ['content/content.js']
        });
      } catch (injectionError) {
        // Content script might already be injected, continue
        console.log('Content script injection:', injectionError);
      }

      // Wait a moment for script to load
      await new Promise(resolve => setTimeout(resolve, 500));

      const response = await chrome.tabs.sendMessage(tab.id, { action: 'extractData' });
      
      if (!response) {
        throw new Error('No response from content script. Please refresh the page and try again.');
      }

      this.displayCurrentData(response);
      
    } catch (error) {
      this.showError(error instanceof Error ? error.message : 'Failed to extract data');
    } finally {
      this.hideLoading();
    }
  }

  private displayCurrentData(data: ExtractedData) {
    if (!data.problem && !data.code) {
      this.currentDataDiv.innerHTML = `
        <div class="empty-state">
          <p>No problem or code detected</p>
          <p>Make sure you're on a supported platform</p>
        </div>
      `;
      return;
    }

    let html = '';

    if (data.problem) {
      html += `
        <div class="data-item">
          <div class="data-label">Problem</div>
          <div class="data-value">
            <strong>${this.escapeHtml(data.problem.title)}</strong>
            <span class="platform-badge">${data.problem.platform}</span>
          </div>
        </div>
      `;

      if (data.problem.difficulty) {
        html += `
          <div class="data-item">
            <div class="data-label">Difficulty</div>
            <div class="data-value">${this.escapeHtml(data.problem.difficulty)}</div>
          </div>
        `;
      }

      if (data.problem.description) {
        const truncatedDesc = data.problem.description.length > 200 
          ? data.problem.description.substring(0, 200) + '...'
          : data.problem.description;
        
        html += `
          <div class="data-item">
            <div class="data-label">Description</div>
            <div class="data-value">${this.escapeHtml(truncatedDesc)}</div>
          </div>
        `;
      }
    }

    if (data.code) {
      const truncatedCode = data.code.code.length > 300
        ? data.code.code.substring(0, 300) + '\n...'
        : data.code.code;

      html += `
        <div class="data-item">
          <div class="data-label">Code (${this.escapeHtml(data.code.language)})</div>
          <div class="data-value code">${this.escapeHtml(truncatedCode)}</div>
        </div>
      `;
    }

    this.currentDataDiv.innerHTML = html;
  }



  private showLoading() {
    this.loading.classList.remove('hidden');
  }

  private hideLoading() {
    this.loading.classList.add('hidden');
  }

  private showError(message: string) {
    this.errorMessage.textContent = message;
    this.error.classList.remove('hidden');
  }

  private hideError() {
    this.error.classList.add('hidden');
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new PopupManager();
});