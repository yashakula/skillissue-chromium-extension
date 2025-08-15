# SkillIssue Extension - Development Plan & Progress

## Project Overview

SkillIssue is a Chrome extension that extracts coding problems and user solutions from various coding platforms, with the goal of providing AI-powered hints and guidance to help users learn algorithmic thinking.

## Architecture

### Phase 1: Core Extension (✅ COMPLETED)
Basic extension functionality for extracting problems and code from coding platforms.

**Components:**
- **Manifest V3** - Modern Chrome extension configuration
- **Content Scripts** - Extract data from coding platform pages
- **Popup Interface** - Display extracted data to users
- **Background Service Worker** - Handle extension lifecycle and storage
- **Platform Detectors** - Modular system for supporting different coding platforms

### Phase 2: AI Integration (🚧 PLANNED)
Add LLM integration for providing intelligent hints and guidance.

**Components:**
- **API Integration** - Claude API (primary), OpenAI (secondary)
- **Prompt Engineering** - Custom prompts for algorithmic guidance
- **Hint System** - UI for displaying AI-generated suggestions
- **Provider Management** - Extensible system for multiple LLM providers

## Current Status

### ✅ Completed Tasks

1. **Extension Structure Setup**
   - Manifest V3 configuration with proper permissions
   - TypeScript build system with Vite
   - ESLint and Prettier configuration
   - Project structure and type definitions

2. **Content Script Implementation**
   - Platform detection system
   - LeetCode problem and code extraction
   - HackerRank problem and code extraction
   - Auto-extraction on page load and navigation
   - Support for Monaco Editor and CodeMirror

3. **Popup Interface**
   - Clean, responsive UI design
   - Real-time data extraction
   - History tracking and management
   - Error handling and loading states
   - Platform-specific data display

4. **Background Service Worker**
   - Extension lifecycle management
   - Automatic cleanup of old data
   - Message handling between components

5. **Build System**
   - Vite configuration for extension bundling
   - Automated build script with file copying
   - Development and production builds

### 🚧 In Progress

6. **Testing & Validation**
   - Manual testing across platforms
   - Edge case handling
   - Performance optimization

### 📋 Planned Features (Phase 2)

7. **AI Integration Foundation**
   - API key management system
   - Secure storage for credentials
   - Rate limiting and error handling

8. **Claude API Integration**
   - Custom prompt templates
   - Context building from problem + code
   - Response parsing and formatting

9. **Hint System UI**
   - Expandable hint sections in popup
   - Progressive disclosure of suggestions
   - Complexity analysis display

10. **Multi-Provider Support**
    - Extensible LLM provider system
    - OpenAI GPT integration
    - Provider selection interface

## Technical Specifications

### Supported Platforms
- ✅ **LeetCode** - Full problem and code extraction
- ✅ **HackerRank** - Full problem and code extraction
- 🚧 **CodeWars** - Planned
- 🚧 **Codeforces** - Planned
- 🚧 **AtCoder** - Planned

### Code Editor Support
- ✅ **Monaco Editor** (LeetCode new interface)
- ✅ **CodeMirror** (LeetCode legacy, HackerRank)
- ✅ **Textarea fallback** (Generic support)

### Browser Compatibility
- ✅ **Chrome** (Primary target)
- ✅ **Edge** (Chromium-based)
- ✅ **Brave** (Chromium-based)
- ✅ **Opera** (Chromium-based)

## File Structure

```
skillissue-extension/
├── manifest.json                 # Extension manifest
├── package.json                  # Node.js dependencies
├── vite.config.ts               # Build configuration
├── tsconfig.json                # TypeScript configuration
├── src/
│   ├── types/
│   │   └── extension.d.ts       # Type definitions
│   ├── content/
│   │   ├── content.ts           # Main content script
│   │   └── platform-detectors/
│   │       ├── leetcode.ts      # LeetCode extraction logic
│   │       └── hackerrank.ts    # HackerRank extraction logic
│   ├── popup/
│   │   ├── popup.html           # Popup interface
│   │   ├── popup.css            # Popup styling
│   │   └── popup.ts             # Popup logic
│   └── background/
│       └── service-worker.ts    # Background service worker
├── scripts/
│   └── build.js                 # Custom build script
├── docs/
│   ├── PLAN.md                  # This file
│   └── TESTING.md               # Testing instructions
└── dist/                        # Built extension (generated)
```

## Development Workflow

### Setup
```bash
npm install          # Install dependencies
npm run build        # Build extension
npm run dev          # Watch mode for development
npm run type-check   # TypeScript validation
npm run lint         # Code linting
npm run format       # Code formatting
```

### Testing
1. Build extension: `npm run build`
2. Load `dist/` folder in Chrome extensions
3. Test on supported platforms
4. Verify extraction and UI functionality

## Next Steps

### Immediate (Phase 1 Completion)
1. **Icon Creation** - Design and add proper extension icons
2. **Additional Platform Support** - Implement CodeWars, Codeforces detectors
3. **Edge Case Testing** - Handle malformed pages, network issues
4. **Performance Optimization** - Minimize content script impact

### Phase 2 Planning
1. **API Integration Design** - Plan secure credential management
2. **Prompt Engineering** - Design effective prompts for algorithmic guidance
3. **UI/UX Design** - Plan hint display and interaction patterns
4. **Privacy Considerations** - Ensure user code privacy and security

## Success Metrics

### Phase 1
- ✅ Successfully extract problems from 2+ platforms
- ✅ Capture user code from multiple editor types
- ✅ Clean, intuitive popup interface
- ✅ Reliable history and storage system

### Phase 2 (Planned)
- Provide helpful algorithmic hints without giving away solutions
- Support multiple LLM providers
- Maintain user privacy and code security
- Positive user feedback on hint quality

## Risk Mitigation

### Technical Risks
- **Platform Changes** - Modular detector system allows quick updates
- **API Rate Limits** - Built-in rate limiting and error handling
- **Privacy Concerns** - Local processing where possible, clear data policies

### User Experience Risks
- **Over-helpful AI** - Careful prompt engineering to provide hints, not solutions
- **Platform Compatibility** - Extensive testing across browsers and platforms
- **Performance Impact** - Lightweight content scripts, efficient extraction