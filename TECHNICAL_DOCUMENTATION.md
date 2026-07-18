# AgentOS - Technical Architecture & Stack Documentation

## Project Overview

**AgentOS** is a premium AI agent workspace frontend application built with React, TypeScript, and Vite. It provides a command-center interface for autonomous task execution, combining the design patterns of ChatGPT, Claude Desktop, Cursor, and Raycast into a unified, dark-mode-first workspace.

---

## Technology Stack

### Core Framework & Build Tools

| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 19.2.1 | UI component library and state management |
| **TypeScript** | 5.6.3 | Static type checking and type safety |
| **Vite** | 7.1.9 | Lightning-fast build tool and dev server |
| **Vite Plugin React** | 5.0.4 | React Fast Refresh and JSX transformation |
| **Tailwind CSS** | 4.1.14 | Utility-first CSS framework for styling |
| **Tailwind CSS Vite** | 4.1.3 | Tailwind CSS integration with Vite |
| **PostCSS** | 8.5.6 | CSS transformation and preprocessing |
| **Autoprefixer** | 10.4.21 | Vendor prefix automation for CSS |

### UI Component Libraries

| Library | Version | Purpose |
|---------|---------|---------|
| **shadcn/ui** | Pre-built | Accessible, customizable component library |
| **Radix UI** | Various | Headless UI primitives (Accordion, Dialog, Dropdown, etc.) |
| **Lucide React** | 0.453.0 | Icon library with 450+ SVG icons |
| **Embla Carousel** | 8.6.0 | Carousel/slider component |

### Animation & Motion

| Library | Version | Purpose |
|---------|---------|---------|
| **Framer Motion** | 12.23.22 | Advanced animations and transitions |
| **Tailwind CSS Animate** | 1.0.7 | Pre-built animation utilities |
| **tw-animate-css** | 1.4.0 | Extended animation utilities |

### Form & Data Handling

| Library | Version | Purpose |
|---------|---------|---------|
| **React Hook Form** | 7.64.0 | Performant, flexible form validation |
| **@hookform/resolvers** | 5.2.2 | Schema validation resolvers (Zod, Yup, etc.) |
| **Zod** | 4.1.12 | TypeScript-first schema validation |
| **React Day Picker** | 9.11.1 | Accessible date picker component |
| **Input OTP** | 1.4.2 | One-time password input component |

### UI Utilities & Styling

| Library | Version | Purpose |
|---------|---------|---------|
| **clsx** | 2.1.1 | Conditional CSS class composition |
| **Tailwind Merge** | 3.3.1 | Merge Tailwind CSS classes intelligently |
| **Class Variance Authority** | 0.7.1 | Type-safe component variant system |
| **next-themes** | 0.4.6 | Theme management (dark/light mode) |

### Notifications & Toast Messages

| Library | Version | Purpose |
|---------|---------|---------|
| **Sonner** | 2.0.7 | Toast notification system |

### Routing & Navigation

| Library | Version | Purpose |
|---------|---------|---------|
| **Wouter** | 3.7.1 | Lightweight client-side router |

### Data Visualization & Charts

| Library | Version | Purpose |
|---------|---------|---------|
| **Recharts** | 2.15.4 | Composable charting library (deprecated - consider upgrading to v3) |

### Content & Markdown

| Library | Version | Purpose |
|---------|---------|---------|
| **Streamdown** | 1.4.0 | Markdown rendering component |

### Utilities & Helpers

| Library | Version | Purpose |
|---------|---------|---------|
| **Axios** | 1.12.2 | HTTP client for API requests |
| **nanoid** | 5.1.6 | Tiny, secure URL-friendly unique ID generator |
| **React Resizable Panels** | 3.0.6 | Resizable panel layout component |
| **Vaul** | 1.1.2 | Drawer component library |

### Development Tools

| Tool | Version | Purpose |
|------|---------|---------|
| **TypeScript** | 5.6.3 | Type checking and compilation |
| **Prettier** | 3.6.2 | Code formatter |
| **ESBuild** | 0.25.10 | Fast JavaScript bundler |
| **tsx** | 4.20.6 | TypeScript execution for Node.js |
| **Vitest** | 2.1.9 | Unit testing framework |
| **pnpm** | 10.18.1 | Fast, disk-space efficient package manager |

### Backend Runtime (Optional)

| Tool | Version | Purpose |
|------|---------|---------|
| **Express** | 4.21.2 | Node.js web framework for backend API |
| **@types/node** | 24.7.0 | TypeScript types for Node.js |
| **@types/express** | 4.17.21 | TypeScript types for Express |

### Manus-Specific Plugins

| Plugin | Version | Purpose |
|--------|---------|---------|
| **vite-plugin-manus-runtime** | 0.0.58 | Manus runtime integration for deployment |

---

## Project Structure

```
agentos/
├── client/                          # Frontend React application
│   ├── public/                      # Static assets (favicon, manifest)
│   │   ├── favicon.ico
│   │   ├── robots.txt
│   │   └── __manus__/               # Manus debug collector
│   │       └── debug-collector.js
│   ├── src/                         # React source code
│   │   ├── pages/                   # Page-level components
│   │   │   ├── Home.tsx             # Main application page
│   │   │   └── NotFound.tsx         # 404 page
│   │   ├── components/              # Reusable UI components
│   │   │   ├── ui/                  # shadcn/ui components (50+ components)
│   │   │   ├── Sidebar.tsx          # Left navigation sidebar
│   │   │   ├── Header.tsx           # Top header with status indicators
│   │   │   ├── PromptInput.tsx      # Terminal-styled prompt input
│   │   │   ├── ExecutionTimeline.tsx # Animated execution steps
│   │   │   ├── ExecutionLogs.tsx    # Real-time logs panel
│   │   │   ├── TaskResult.tsx       # Task completion results
│   │   │   ├── RightPanel.tsx       # Metrics and system info panel
│   │   │   ├── EmptyState.tsx       # Empty state UI
│   │   │   ├── ErrorBoundary.tsx    # React error boundary
│   │   │   ├── ManusDialog.tsx      # Manus integration dialog
│   │   │   ├── Map.tsx              # Google Maps integration
│   │   │   └── ResponsiveLayout.tsx # Mobile responsive wrapper
│   │   ├── contexts/                # React Context providers
│   │   │   └── ThemeContext.tsx     # Dark/light theme management
│   │   ├── hooks/                   # Custom React hooks
│   │   │   ├── useComposition.ts    # Composition utilities
│   │   │   ├── useMobile.tsx        # Mobile breakpoint detection
│   │   │   └── usePersistFn.ts      # Persistent function reference
│   │   ├── lib/                     # Utility functions
│   │   │   └── utils.ts             # Helper functions (cn, etc.)
│   │   ├── App.tsx                  # Root component with routing
│   │   ├── main.tsx                 # React entry point
│   │   └── index.css                # Global styles and design tokens
│   └── index.html                   # HTML template
├── server/                          # Backend Express server (optional)
│   └── index.ts                     # Express server setup
├── shared/                          # Shared types and constants
│   └── const.ts                     # Shared constants
├── patches/                         # pnpm patches for dependencies
│   └── wouter@3.7.1.patch           # Wouter router patch
├── package.json                     # Project dependencies and scripts
├── pnpm-lock.yaml                   # Locked dependency versions
├── tsconfig.json                    # TypeScript configuration
├── tsconfig.node.json               # TypeScript config for Node.js
├── vite.config.ts                   # Vite build configuration
├── components.json                  # shadcn/ui components config
├── .prettierrc                       # Prettier code formatting rules
├── .prettierignore                   # Files to ignore in formatting
├── .gitignore                        # Git ignore rules
└── ideas.md                          # Design philosophy documentation
```

---

## Component Architecture

### Page Components

#### **Home.tsx** (Main Application)
- **Purpose:** Root page component managing application state
- **State Management:** Tracks app state (idle, executing, complete)
- **Key Features:**
  - Sidebar navigation (collapsible on mobile)
  - Header with status indicators
  - Prompt input area
  - Execution timeline visualization
  - Real-time logs panel
  - Task results display
  - Right-side metrics panel (desktop only)
- **Dependencies:** All major components, Framer Motion for animations

### Layout Components

#### **Sidebar.tsx**
- **Purpose:** Left navigation panel
- **Features:**
  - "New Task" button
  - Recent tasks list
  - Saved tasks section
  - Settings and About links
  - Mobile collapsible drawer
- **UI Library:** shadcn/ui Button, Collapsible
- **Icons:** Lucide React

#### **Header.tsx**
- **Purpose:** Top status bar
- **Features:**
  - Agent name display
  - System status badge (Ready/Executing/Complete)
  - Connected tools count
  - Mobile menu toggle
- **Animations:** Framer Motion for status pulsing

### Content Components

#### **PromptInput.tsx**
- **Purpose:** Terminal-styled task input interface
- **Features:**
  - Textarea with monospace font
  - Terminal window chrome (traffic lights)
  - Character counter
  - Quick-start example prompts
  - Execute button with loading state
  - Keyboard shortcuts (Shift+Enter for newline)
- **Styling:** Terminal-inspired design with accent colors
- **Animations:** Fade-in, scale effects on mount

#### **ExecutionTimeline.tsx**
- **Purpose:** Visual representation of task execution steps
- **Features:**
  - Animated step progression
  - Status indicators (pending, executing, complete)
  - Timestamps for each step
  - Cascading entrance animations
- **Animations:** Staggered animations, progress indicators

#### **ExecutionLogs.tsx**
- **Purpose:** Real-time execution logs display
- **Features:**
  - Collapsible logs panel
  - Timestamp for each log entry
  - Log type indicators (info, success, warning, error)
  - Scrollable log history
- **Styling:** Monospace font, color-coded by type

#### **TaskResult.tsx**
- **Purpose:** Task completion results and summary
- **Features:**
  - Success/failure indicator
  - Summary message
  - Detailed metrics (files processed, time elapsed, etc.)
  - "New Task" button for next execution
- **Animations:** Entrance animations on completion

#### **RightPanel.tsx**
- **Purpose:** System metrics and execution information (desktop only)
- **Features:**
  - Token usage tracking
  - Memory consumption
  - Execution time
  - System status
  - Tool inventory
- **Responsive:** Hidden on mobile devices

#### **EmptyState.tsx**
- **Purpose:** Placeholder for initial load state
- **Features:**
  - Welcome message
  - Getting started guide
  - Feature highlights

### UI Components (shadcn/ui)

The project includes 50+ pre-built shadcn/ui components:

**Form Components:**
- Button, Input, Textarea, Select, Checkbox, Radio Group, Toggle, Switch
- Form, Field, Label

**Display Components:**
- Card, Badge, Alert, Avatar, Separator, Skeleton

**Interactive Components:**
- Dialog, Drawer, Popover, Dropdown Menu, Context Menu, Hover Card
- Accordion, Tabs, Collapsible, Tooltip

**Layout Components:**
- Sidebar, Resizable Panels, Scroll Area, Pagination

**Data Display:**
- Table, Progress, Slider, Chart (Recharts integration)

---

## Styling Architecture

### Design System

**Color Palette (OKLCH Format):**
- **Primary:** Blue (#3B82F6) - Electric blue for CTAs and accents
- **Background:** Near-black (#09090B) - Dark workspace aesthetic
- **Foreground:** Light gray (#D4D4D8) - High contrast text
- **Secondary:** Subtle gray (#27272A) - Secondary elements
- **Accent:** Electric blue (#3B82F6) - Interactive elements
- **Destructive:** Red (#DC2626) - Error states

**Typography:**
- **Display Font:** Geist Sans (bold, 3xl-4xl) - Headlines
- **Body Font:** Geist Sans (regular, base-lg) - Body text
- **Code Font:** Monospace (JetBrains Mono) - Terminal and code blocks

**Spacing System:**
- Base unit: 0.25rem (4px)
- Multiples: 0.5rem, 1rem, 1.5rem, 2rem, 3rem, 4rem, 6rem, 8rem

**Border Radius:**
- Small: 0.375rem (6px)
- Medium: 0.5rem (8px)
- Large: 0.75rem (12px)
- Extra Large: 1rem (16px)

### CSS Architecture

**Global Styles (index.css):**
- Tailwind CSS imports
- CSS custom properties (variables) for theming
- Design token definitions
- Layer-based component styling
- Dark mode color overrides

**Component Styling:**
- Tailwind utility classes (primary method)
- CSS-in-JS via Framer Motion for animations
- Conditional classes via `clsx` and `cn` utility
- Component variants via Class Variance Authority

---

## State Management

### React Context (ThemeContext.tsx)

**Purpose:** Manage dark/light theme state globally

**Provider Setup:**
```typescript
<ThemeProvider defaultTheme="dark">
  {/* Application content */}
</ThemeProvider>
```

**Hook Usage:**
```typescript
const { theme, toggleTheme } = useTheme();
```

### Component State (Home.tsx)

**Application States:**
- `idle` - Waiting for user input
- `executing` - Task is running
- `complete` - Task finished

**Execution State:**
```typescript
interface ExecutionState {
  prompt: string;
  steps: ExecutionStep[];
  logs: LogEntry[];
  result?: TaskResultData;
  currentStep: number;
  executionTime: number;
}
```

---

## Animation & Interaction

### Framer Motion Integration

**Used Throughout:**
- Page transitions (AnimatePresence)
- Component entrance animations (initial → animate)
- Hover effects and interactive states
- Loading spinners and progress indicators
- Staggered list animations

**Animation Patterns:**
- **Fade In:** opacity 0 → 1 (300-400ms)
- **Scale In:** scale(0.95) → 1 (300-400ms)
- **Slide In:** y: 20 → 0 (300-400ms)
- **Stagger:** 30-80ms delay between items
- **Easing:** cubic-bezier(0.23, 1, 0.32, 1) for snappy feel

### Micro-interactions

**Button States:**
- Hover: opacity increase, subtle scale
- Active: scale(0.97) with transition
- Disabled: opacity 50%, cursor not-allowed

**Input Focus:**
- Ring outline (accent color)
- Border color change
- Background subtle highlight

---

## Responsive Design

### Breakpoints (Tailwind)

| Breakpoint | Width | Usage |
|-----------|-------|-------|
| `sm` | 640px | Tablets |
| `md` | 768px | Small laptops |
| `lg` | 1024px | Desktops |
| `xl` | 1280px | Large screens |
| `2xl` | 1536px | Ultra-wide |

### Mobile-First Strategy

**Mobile (< 640px):**
- Single column layout
- Collapsible sidebar (drawer)
- Stacked components
- Larger touch targets (44px minimum)
- Hidden right panel

**Tablet (640px - 1024px):**
- Two-column layout possible
- Sidebar visible but narrower
- Optimized spacing

**Desktop (> 1024px):**
- Three-column layout (sidebar, main, right panel)
- Full feature visibility
- Persistent navigation

### Responsive Components

**Sidebar.tsx:**
```typescript
const isMobile = useIsMobile(); // Custom hook
if (isMobile) {
  return <Drawer>...</Drawer>; // Mobile drawer
} else {
  return <Sidebar>...</Sidebar>; // Desktop sidebar
}
```

---

## Build & Deployment Configuration

### Vite Configuration (vite.config.ts)

**Key Settings:**
- **Root:** `client/` directory
- **Build Output:** `dist/public/`
- **Dev Server Port:** 3000 (fallback to next available)
- **Allowed Hosts:** Manus domains, localhost

**Plugins:**
1. React Fast Refresh (`@vitejs/plugin-react`)
2. Tailwind CSS (`@tailwindcss/vite`)
3. Manus Runtime (`vite-plugin-manus-runtime`)
4. Debug Collector (custom Vite plugin)
5. Storage Proxy (custom Vite plugin)

**Path Aliases:**
```typescript
"@": "client/src"
"@shared": "shared"
"@assets": "attached_assets"
```

### Build Scripts (package.json)

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `vite --host` | Start dev server |
| `build` | `vite build && esbuild...` | Production build |
| `start` | `NODE_ENV=production node dist/index.js` | Run production server |
| `preview` | `vite preview --host` | Preview production build |
| `check` | `tsc --noEmit` | Type checking |
| `format` | `prettier --write .` | Code formatting |

---

## API Integration

### Axios Configuration

**Purpose:** HTTP client for backend communication

**Usage Pattern:**
```typescript
import axios from 'axios';

const response = await axios.get('/api/tasks');
const data = response.data;
```

### Environment Variables

**Available Variables:**
- `VITE_ANALYTICS_ENDPOINT` - Analytics service URL
- `VITE_ANALYTICS_WEBSITE_ID` - Analytics website ID
- `VITE_APP_ID` - Application identifier
- `VITE_APP_TITLE` - Application title
- `VITE_APP_LOGO` - Logo URL
- `VITE_FRONTEND_FORGE_API_URL` - Manus Forge API URL
- `VITE_FRONTEND_FORGE_API_KEY` - Manus Forge API key
- `VITE_OAUTH_PORTAL_URL` - OAuth portal URL

---

## Performance Optimizations

### Code Splitting

- **Vite Automatic:** Routes and components automatically code-split
- **Dynamic Imports:** `React.lazy()` for route-based splitting

### Lazy Loading

- **Components:** Lazy load heavy components
- **Images:** Use responsive image optimization
- **Fonts:** Google Fonts preconnect and font-display: swap

### Memoization

- **useMemo:** Memoize expensive computations
- **useCallback:** Memoize event handlers
- **React.memo:** Memoize component renders

### Bundle Analysis

**Tools:**
- Vite build analyzer for bundle size inspection
- Tree-shaking enabled by default

---

## Testing Strategy

### Vitest Framework

**Purpose:** Unit testing for components and utilities

**Test Structure:**
```typescript
describe('Component', () => {
  it('should render correctly', () => {
    // Test implementation
  });
});
```

---

## Development Workflow

### Local Development

1. **Install Dependencies:**
   ```bash
   pnpm install
   ```

2. **Start Dev Server:**
   ```bash
   pnpm dev
   ```

3. **Type Checking:**
   ```bash
   pnpm check
   ```

4. **Code Formatting:**
   ```bash
   pnpm format
   ```

### Production Build

```bash
pnpm build
pnpm start
```

---

## Key Design Decisions

### Why Vite?

- **Speed:** Instant server start and HMR (Hot Module Replacement)
- **Modern:** Native ES modules support
- **Optimized:** Automatic code splitting and tree-shaking

### Why Tailwind CSS?

- **Utility-First:** Rapid UI development
- **Customizable:** Full design token control
- **Performance:** Purges unused CSS in production

### Why shadcn/ui?

- **Accessible:** Built on Radix UI primitives
- **Customizable:** Copy-paste components, not locked in
- **Type-Safe:** Full TypeScript support

### Why Framer Motion?

- **Performance:** GPU-accelerated animations
- **Intuitive API:** Declarative animation syntax
- **Advanced:** Gesture recognition and layout animations

### Why React Context + Local State?

- **Simplicity:** No external state management library needed
- **Performance:** Minimal re-renders with proper memoization
- **Scalability:** Can upgrade to Redux/Zustand if needed

---

## Future Enhancement Opportunities

1. **Backend Integration:** Connect to real agent execution backend
2. **WebSocket Support:** Real-time log streaming
3. **User Authentication:** Manus OAuth integration
4. **Database:** Store task history and user preferences
5. **Advanced Analytics:** Detailed execution metrics and reporting
6. **Collaborative Features:** Multi-user task sharing
7. **Plugin System:** Extensible tool ecosystem
8. **Mobile App:** React Native version for iOS/Android

---

## Troubleshooting

### Common Issues

**Issue:** `'vite' is not recognized`
- **Solution:** Run `pnpm install` to install dependencies

**Issue:** Port 3000 already in use
- **Solution:** Vite will automatically use next available port

**Issue:** TypeScript errors
- **Solution:** Run `pnpm check` to see full error report

**Issue:** Styles not applying
- **Solution:** Clear browser cache, restart dev server

---

## Resources & Documentation

- **React:** https://react.dev
- **TypeScript:** https://www.typescriptlang.org
- **Vite:** https://vitejs.dev
- **Tailwind CSS:** https://tailwindcss.com
- **shadcn/ui:** https://ui.shadcn.com
- **Framer Motion:** https://www.framer.com/motion
- **Radix UI:** https://www.radix-ui.com

---

**Last Updated:** July 18, 2026
**Project Version:** 1.0.0
**Status:** Production Ready
