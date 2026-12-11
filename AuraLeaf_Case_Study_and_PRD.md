# AuraLeaf — Product Design Case Study, Portfolio Blueprint & Lean PRD

> **Designing a Low-Friction Ambient Study Workspace**  
> **Role:** Product Designer & Frontend Engineer · **Live:** [auraleaf.vercel.app](https://auraleaf.vercel.app)  
> **Stack:** React 19, Custom CSS Design Tokens (`src/App.css`), Web Audio API, `localStorage`, `react-draggable`, `react-player`, `jquery.ripples`, `lucide-react`  
> **Platforms:** Responsive Web (Desktop `1440px`, Tablet `768px`, Mobile `390px`)

---

## Part 1: Portfolio Case Study

### 1. Overview
AuraLeaf is an ambient focus workspace that brings together a Pomodoro timer, curated nature soundscapes, single-task priority surfacing, pastel scratchpad notes, and an embedded YouTube player in a single zero-login browser tab.

- **Origin:** Built for a student who kept losing focus while juggling separate browser tabs for timers, ambient audio, lofi streams, and notes.
- **Core Thesis:** Remove tab switching and setup overhead so a user can open the app and start a focus block in seconds.

> **Portfolio Screen Slot 1 — Hero Composite:**  
> Display a 2-device mockup on the portfolio canvas: **Desktop (`1440px`)** in the *Forest* or *Rain* scene with the Timer showing `"Focusing on: Review HCI lecture notes"`, paired with **Mobile (`390px`)** showing the anchored Timer and 5-item thumb-zone dock.

---

### 2. The Challenge — Tab Sprawl During Study Blocks
Entering a typical study session required coordinating four or five separate tools: a web timer, a YouTube stream, an ambient sound generator, a to-do app, and a scratchpad.

- **Context-Switching Exit Ramps:** Switching tabs simply to check remaining time or jot down a transient thought repeatedly pulled attention into unrelated feeds and messages.
- **Project-Tool Overload:** General productivity tools like Notion or Todoist surface full backlogs, tags, and workspace settings—creating friction when a user only needs one clear task for the next 25 minutes.
- **Audio & Visual Friction:** Balancing separate YouTube streams and ambient tracks across tabs caused volume mismatches, while rigid desktop-only layouts failed on tablets and phones.

> **Portfolio Screen Slot 2 — Flow Comparison Diagram:**  
> A minimal horizontal diagram comparing `5 Separate Tabs (Timer + YouTube + Noise + Tasks + Notes) -> Context-Switching Loop` against `1 Single-Screen Workspace (Zero Login, Instant Start)`.

---

### 3. The Core UX Pivot — Dropping Free-Floating V1 Widgets
The most consequential design change happened between V1 and V2:

- **What Failed in V1:** V1 treated the viewport like an open desktop where tasks, sticky notes, audio controls, and the timer all floated independently. In practice, dragging and arranging panels became its own distraction—replacing tab clutter with window-management clutter and breaking down on narrower viewports.
- **What Changed in V2:** I restructured the workspace around **progressive disclosure** and **device ergonomics**:
  1. **Unified Slide-Out Drawer & Mobile Sheets:** Consolidated `To Do` and `Notes` into a single right-hand glass drawer on Desktop/Tablet and swipe-to-dismiss Bottom Sheets on Mobile (`MobileBottomSheet.jsx`).
  2. **5-Action Primary Dock (`Scene`, `Ambience`, `Tasks`, `Mixer`, `More`):** Kept the primary dock focused on immediate study actions (`Tasks` promoted to 1-tap access) while grouping secondary utilities (`Notes`, `YouTube`, `Focus Mode`, `Ripple On/Off`, `Reset Layout`, `Minimize Dock`) inside the `"More"` popover.
  3. **Tablet Canvas Reflow (`768px–1150px`):** Opening the right drawer shifts the Timer card and Bottom Dock to the center of the remaining workspace width (`calc((100% - 310px) / 2)`), preventing the drawer from covering dock controls.

> **Portfolio Screen Slot 3 — V1 vs. V2 Before/After Split:**  
> **Left:** V1 overlapping floating-widget layout. **Right:** V2 Desktop (`1440px`) with the `To Do | Notes` drawer open cleanly on the right, annotated with 3 callouts: `(1) Consolidated right drawer`, `(2) 5-action primary dock`, `(3) "More" popover for secondary tools`.

---

### 4. Key Interaction & Craft Decisions

#### A. Single-Task Focus Injection (Reducing Backlog Anxiety)
Rather than keeping an entire task list on screen while the clock runs, `Timer.jsx` listens for `todos-updated` events and pulls **only the first incomplete task** from `localStorage` into a clickable `"Focusing on: …"` pill on the Timer card. Clicking the pill opens the `To Do` drawer, where tasks support inline editing (`Enter` to save, `Escape` to cancel, automatic focus return).

> **Portfolio Screen Slot 4A:** Tight crop of the Timer's `"Focusing on: …"` pill connected to the top unchecked item in the `To Do` drawer (showing inline edit state).

#### B. Inactivity-Driven Focus Mode (Zero-Chrome Immersion)
Starting the timer dims the background scene (`.dim-overlay.active`). After 3 seconds without mouse, keyboard, or touch activity, the top `AuraLeaf` badge, drawer, and dock fade out (`opacity: 0`) so only the countdown remains. Moving the cursor, pressing a key, or tapping restores controls immediately, alongside an explicit manual `Focus Mode` toggle (`Exit Focus Mode` pill).

> **Portfolio Screen Slot 4B:** Side-by-side comparison of the **Active Workspace** vs. **Focus Mode (3s idle — dimmed canvas + numerals only)**.

#### C. Fast Sensory Setup Without Mixer Paralysis
Multi-slider ambient apps often trap users in tweaking audio levels instead of starting work. AuraLeaf separates quick atmosphere from fine control:
- **1-Click `Scene` Cycling:** Cycles paired photography, overlay contrast, and audio (`Mountain`, `Ocean`, `Forest`, `Rain`).
- **`Ambience` (`Soundscapes`) Modal:** Lets users switch among 5 loops (`White/Brown Noise`, `Mountain Wind Noise`, `Ocean Waves`, `Forest Bird Noise`, `Rainfall`) with mutually exclusive playback so tracks never clash.
- **`Mixer` Control:** Isolates `Master Volume` and `Mute audio` (shared across ambient loops and the YouTube player).
- **Zero-Asset Web Audio Chime:** When the countdown reaches `00:00`, `Timer.jsx` synthesizes a gentle C-Major triad (`C5: 523.25Hz`, `E5: 659.25Hz`, `G5: 783.99Hz`) via the native `AudioContext`, eliminating network lag or broken audio files offline.

> **Portfolio Screen Slot 4C:** `Soundscapes` modal open alongside the `"More"` popover, highlighting the unified dark-slate glass surface and `#4ade80` active states.

#### D. Comfortable Multi-Line Notes Capture
Pastel sticky notes (`StickyNotes.jsx`) auto-grow smoothly from `104px` up to `240px` before enabling a subtle dark-ink scrollbar (`overflow-y: auto`), keeping newly inserted newlines scrolled into view inside both the desktop drawer and mobile bottom sheets.

---

### 5. Device-Adaptive Architecture (`useAdaptiveDevice`)
Building the React frontend directly allowed adapting **interaction models** per viewport rather than simply shrinking desktop containers:

- **Mobile Anchored Workspace (`<768px`):** Disables free-dragging (`react-draggable`), anchors the Timer card, converts `To Do | Notes`, `Soundscapes`, `Mixer`, and `YouTube` into `82dvh` swipeable Bottom Sheets, and enforces `44×44px` touch hitboxes via `::after` pseudo-elements.
- **Persistent Mobile Media Mini-Bar:** Minimizing the `YouTube` bottom sheet keeps `ReactPlayer` mounted behind a compact `YouTube Stream Active` pill above the dock so study audio continues uninterrupted while checking tasks or notes.
- **Adaptive WebGL Ripple Throttling:** Interactive liquid ripples (`jquery.ripples`) run at `384px` resolution on Desktop and `256px` on Tablet, and disable automatically on Mobile (`resolution: 0`) to preserve battery and frame rate.

> **Portfolio Screen Slot 5 — 3-Phone Mobile Row (`390×844`):**  
> **(1)** Anchored Timer + 5-item thumb-zone dock (`38px` active icon pill) · **(2)** `Notes` Bottom Sheet with multi-line pastel sticky note & `To Do | Notes` toggle · **(3)** Persistent `YouTube Stream Active` mini-bar above the dock + `"More"` popover open cleanly on the right.

---

### 6. Unified Visual & Token System
All workspace surfaces share a single set of CSS custom properties in [src/App.css](src/App.css):

| Token / Role | Value | Usage |
| :--- | :--- | :--- |
| `--bg-base` | `#111822` | Neutral smoked-slate backdrop |
| `--text-primary` / `--text-secondary` / `--text-muted` | `#f8fafc` (`100%` / `74%` / `52%`) | Primary headings, inactive labels, helper captions |
| `--surface-glass` (single surface for every panel) | `rgba(18, 24, 33, 0.56)` + `blur(22px)` + `1px` `rgba(255,255,255,0.16)` border | Timer card, top `AuraLeaf` badge, dock, `"More"` popover, `To Do / Notes` sidebar, `Soundscapes` / `Mixer`, `YouTube` widget, bottom sheets, landing card |
| `--text-on-accent` | `#0f172a` | Text on `#4ade80` controls |
| `--accent` / `--accent-soft` / `--accent-border` | `#4ade80` (`100%` / `16%` / `36%`) | Leaf emblem, active indicators, Play/Add actions, keyboard focus rings |
| Pastel Note Swatches | Yellow, Mint, Sky, Pink (`0.95` alpha) + `#1e293b` ink | Tactile physical-note contrast inside the dark glass drawer |
| Typography | `Outfit` + `font-variant-numeric: tabular-nums` | Prevents horizontal digit jitter during 1-second timer ticks |

> **Portfolio Screen Slot 6 — Compact Token Strip:**  
> One horizontal strip showing the 3 slate-glass elevation tiers, `#4ade80` accent, 4 pastel note fills with `#1e293b` ink, and `Outfit` (`tabular-nums`) timer numerals.

---

### 7. Shipped Reality, Trade-Offs & Next Validation Step
- **What Shipped:** Live client-side web app at [auraleaf.vercel.app](https://auraleaf.vercel.app) with a `<95 kB` gzipped JS+CSS production bundle, offline-resilient `localStorage` persistence, synthesized Web Audio alerts, and automated component/responsive tests covering Desktop (`1440px`), Tablet (`768px`), and Mobile (`390px`).
- **Intentional Trade-Off:** Selected `localStorage` over user accounts and cloud sync so anyone can open the page and start a focus block immediately—accepting single-device persistence in exchange for zero sign-up drop-off.
- **Planned Validation:** Run a 5-student task-based observation comparing AuraLeaf V2 against a multi-tab setup, measuring time-to-timer-start, mid-session scene switching frequency, and whether single-task binding reduces list-checking during focus intervals.

---

## Part 2: System Architecture & Flows

### Component Hierarchy

```mermaid
graph TD
    App["App.jsx\n(Entry state: hasStarted)"]
    App -->|false| LP["LandingPage.jsx\n(Hero portal & Start CTA)"]
    App -->|true| SM["StudyMode.jsx\n(Scene, Audio, Zen Mode & Dock state)"]

    SM --> WRB["WaterRippleBackground\n(Scene backdrop + adaptive WebGL ripples)"]
    SM --> TM["Timer.jsx\n(Focus/Break, Web Audio C-Major chime, Space/R)"]
    SM --> SB["Sidebar.jsx\n(Desktop/Tablet drawer or MobileBottomSheet)"]
    SM --> YT["YouTubeWidget.jsx\n(Draggable player or Mobile Sheet + mini-bar)"]
    SM --> NM["NoiseMenu.jsx\n(Soundscapes & Master Mixer)"]

    SB --> TL["TodoList.jsx\n('auraleaf-todos' + inline editing)"]
    SB --> SN["StickyNotes.jsx\n('auraleaf-notes' + auto-scroll pastel notes)"]
```

### Study Session User Flow

```mermaid
flowchart TD
    Start(["Open AuraLeaf"]) --> LP["Landing Page\n(Click 'Start Studying')"]
    LP --> Workspace["Study Mode Workspace\n(Default: Mountain scene)"]

    Workspace --> Prep{"Optional Setup"}
    Prep -->|"Cycle Scene / Open Ambience"| Audio["Select Soundscape & Volume"]
    Prep -->|"Open Tasks / Notes"| Tasks["Add Task in Drawer\n(First open task binds to Timer)"]
    Prep -->|"Start Immediately"| TimerReady["Timer Card Ready (25:00)"]

    Audio --> TimerReady
    Tasks --> TimerReady

    TimerReady --> Run["Click Play or Press Space"]
    Run --> IdleCheck{"3s Inactivity?"}
    IdleCheck -->|Yes| Zen["Focus Mode\n(Dimmed canvas; dock & badge fade out)"]
    IdleCheck -->|No| Run
    Zen -->|"Mouse / Key / Tap"| Run

    Run --> Done["00:00 Reached\n(Synthesized C-Major Chime + Session +1)"]
    Done --> Break["Switch to Short Break (5:00)"]
```

---

## Part 3: Lean Product Requirements Document (PRD)

| Section | Specification |
| :--- | :--- |
| **Product Goal** | Provide students and solo deep-work users with a single, zero-login browser tab combining timeboxing, ambient acoustics, single-task focus, and quick capture without window-management clutter. |
| **Primary Users** | University students and solo builders who study or work in 25–50 minute blocks and lose concentration when switching across separate timer, audio, YouTube, and notes tabs. |
| **Core Scope (P0)** | **1. Pomodoro Timer:** Focus (`25m` default) & Short Break (`5m` default), `±5 min` adjustments (`1–120m`), `Space` (play/pause) & `R` (reset) shortcuts, synthesized Web Audio C-Major chime, minimize-to-pill mode, session counter.<br>**2. Single-Task Binding & To-Do Drawer:** `localStorage` task CRUD (`auraleaf-todos`) with inline `Enter`/`Escape` editing; automatically surfaces the first incomplete task inside the Timer card.<br>**3. Multi-Line Pastel Sticky Notes:** `localStorage` persistence (`auraleaf-notes`), 4 pastel paper swatches, auto-sizing (`104px–240px`) with caret-aware auto-scroll on `Enter`.<br>**4. Sensory & Media Controls:** 4 visual/audio scenes (`Mountain`, `Ocean`, `Forest`, `Rain`), 5 mutually exclusive soundscapes, unified Master Volume & Mute mixer, and YouTube player (`ReactPlayer`) with a persistent mobile mini-bar.<br>**5. Focus Mode:** Background dimming during active sessions, 3-second inactivity chrome fade-out, and manual Focus Mode lock. |
| **Explicit Non-Goals** | User accounts or cloud database sync (preserves instant zero-login entry), multi-channel 10+ slider mixing boards (prevents tweaking paralysis), and full Kanban/calendar project management. |
| **UX & Technical Constraints** | 100% client-side privacy (`localStorage`), `<100 kB` gzipped core bundle, `44×44px` minimum touch hitboxes on compact controls, `tabular-nums` timer readout, automatic WebGL ripple disablement on mobile (`resolution: 0`), and layout parity across `1440px`, `768px`, and `390px`. |
| **Evaluation Criteria** *(Design Targets — Not Claimed Metrics)* | Time-to-First-Focus under `10s` from page load; zero horizontal overflow or drawer/dock overlap across `1440px`, `768px`, and `390px` viewports; uninterrupted media playback when minimizing the mobile YouTube sheet. |
