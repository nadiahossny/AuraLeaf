# AuraLeaf 🍃

AuraLeaf is a beautifully crafted, immersive study companion and ambient focus environment. A fully-fledged productivity tool designed to create a peaceful and customizable workspace.

![AuraLeaf Preview](src/assets/5.png)

## ✨ Key Features
- **Ambient Soundscapes:** Immerse yourself in high-quality background noises including Mountain Wind, Ocean Waves, Forest Birds, and Rain.
- **Focus Timer:** Built-in Pomodoro-style study timer to keep track of your work sessions.
- **Adaptive Workspace:** Calm dock-based interface on Desktop/Tablet (`react-draggable` Timer & YouTube) that automatically adapts into swipeable Bottom Sheets and a persistent media mini-bar on mobile.
- **Interactive Tools:**
  - **Single-Task Focus & To-Do Drawer:** Tasks sync to `localStorage` with inline editing, and the top incomplete task surfaces directly inside the Pomodoro timer card.
  - **Multi-Line Sticky Notes:** Auto-expanding, scrollable pastel sticky notes with 4 color swatches.
  - **Media Player & Mixer:** Integrated YouTube player (`react-player`) plus master volume/mute controls shared across ambient audio and video.
- **Immersive UI/UX:**
  - Interactive viscous water ripple effects (`jquery.ripples`, automatically throttled/disabled on mobile).
  - Unified slate-glass design system (`src/App.css`) with automatic inactivity Focus Mode dimming.
  - Responsive layouts verified across Desktop (`1440px`), Tablet (`768px`), and Mobile (`390px`).

## 🚀 Live Demo
Experience AuraLeaf live: [auraleaf.vercel.app](https://auraleaf.vercel.app/)

## 🛠️ Tech Stack & Technologies
- **Frontend:** React 19, JavaScript, HTML5, CSS3, Web Audio API
- **Styling:** Custom CSS3 Design Tokens (`src/App.css`), Glassmorphic UI System, Responsive Breakpoints
- **State Management & UI:** Custom React Hooks
- **Key Libraries:** 
  - `react-draggable` for floating windows
  - `react-player` for seamless video integration
  - `lucide-react` for beautiful iconography
  - `jquery.ripples` for interactive water animations

## 📦 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/nadiahossny/AuraLeaf.git
   ```
2. Navigate to the project directory:
   ```bash
   cd auraleaf
   ```
3. Install dependencies:
   ```bash
   npm install
   ```

### Running for Development
Start the local development server with either command:
```bash
npm run dev
# or
npm start
```
The app will be available at `http://localhost:3000`.

### Building for Production
To generate a production-ready build:
```bash
npm run build
```
The optimized files will be generated in the `build/` folder.

## 📁 Project Architecture
```text
src/
├── assets/          # Scene photography, icons, and ambient audio files
├── components/      # React components (StudyMode, Timer, Sidebar, MobileBottomSheet, TodoList, StickyNotes, NoiseMenu, YouTubeWidget, LandingPage)
├── hooks/           # Custom hooks (useAdaptiveDevice for responsive/touch detection)
├── App.css          # Unified CSS design tokens, glassmorphic surfaces & responsive styles
├── App.jsx          # Main application container
└── index.js         # React entry point
```

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page if you want to contribute.

## 📄 License
This project is for personal and educational use.
