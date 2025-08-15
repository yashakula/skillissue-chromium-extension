import { ExtractedData } from '@/types/extension';
import { leetcodeDetector } from './platform-detectors/leetcode';
import { hackerrankDetector } from './platform-detectors/hackerrank';

const detectors = [leetcodeDetector, hackerrankDetector];

function getCurrentDetector() {
  const currentUrl = window.location.href;
  return detectors.find(detector => detector.matches(currentUrl));
}

function extractData(): ExtractedData {
  const detector = getCurrentDetector();
  
  if (!detector) {
    return {
      problem: null,
      code: null,
      timestamp: Date.now()
    };
  }

  const problem = detector.extractProblem();
  const code = detector.extractCode();

  return {
    problem,
    code,
    timestamp: Date.now()
  };
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractData') {
    const data = extractData();
    sendResponse(data);
  }
  return true; // Keep message channel open
});