# SkillIssue - Coding Problem Assistant

A Chrome extension that extracts coding problems and solutions from various platforms for AI-powered assistance.

## Features

- **Problem Extraction**: Automatically detects and extracts problem statements from coding platforms
- **Code Detection**: Captures user's code from various editors (Monaco, CodeMirror, etc.)
- **Multi-Platform Support**: Works with LeetCode, HackerRank, and more
- **History Tracking**: Stores recent extractions for easy access
- **Clean UI**: Simple popup interface to view extracted data

## Supported Platforms

- ✅ LeetCode
- ✅ HackerRank
- 🚧 CodeWars (coming soon)
- 🚧 Codeforces (coming soon)
- 🚧 AtCoder (coming soon)

## Development

### Prerequisites

- Node.js 16+
- npm or yarn

### Setup

```bash
# Install dependencies
npm install

# Build the extension
npm run build

# Development mode (watch for changes)
npm run dev

# Type checking
npm run type-check

# Linting
npm run lint

# Format code
npm run format
```

### Loading the Extension

1. Build the extension: `npm run build`
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked" and select the `dist` folder

## Usage

1. Navigate to a supported coding platform (e.g., LeetCode)
2. Open a problem page
3. Click the SkillIssue extension icon
4. Click "Extract Problem & Code" to capture current data
5. View extracted problems and code in the popup
6. Access history of previous extractions

## Architecture

```
src/
├── manifest.json          # Extension manifest
├── popup/                 # Popup UI
│   ├── popup.html
│   ├── popup.ts
│   └── popup.css
├── content/               # Content scripts
│   ├── content.ts
│   └── platform-detectors/
│       ├── leetcode.ts
│       └── hackerrank.ts
├── background/            # Service worker
│   └── service-worker.ts
└── types/                 # TypeScript definitions
    └── extension.d.ts
```

## Future Features

- 🔮 AI-powered hints and guidance
- 🔮 Multiple LLM provider support (Claude, OpenAI, etc.)
- 🔮 Complexity analysis
- 🔮 Algorithm suggestions
- 🔮 Export functionality

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

MIT License - see LICENSE file for details