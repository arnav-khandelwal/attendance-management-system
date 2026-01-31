# Attendance Management System

A modern attendance tracking application built with React, Vite, and Supabase.

## Features

- 📚 **Subject Management** - Add, edit, and delete subjects with custom class types
- ✅ **Attendance Tracking** - Mark attendance with date, status, class type, and notes
- 📊 **Statistics & Analytics** - View attendance percentages, streaks, and breakdowns by class type
- 🧮 **Attendance Calculator** - Calculate classes needed to reach target percentage
- 🎨 **Theme Support** - Multiple themes including dark mode
- 📱 **Responsive Design** - Works on desktop and mobile
- 💾 **Offline Cache** - localStorage backup when offline
- 📥 **CSV Export** - Export attendance data to CSV
- ⚠️ **Low Attendance Warnings** - Get notified when attendance drops below required level
- 🔥 **Attendance Streaks** - Track your consecutive attendance days

## Tech Stack

- **Framework**: React 18 (Vite)
- **Styling**: SCSS (Global styles)
- **Database & Auth**: Supabase
- **Routing**: React Router v6

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- A Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/arnav-khandelwal/attendance-management-system.git
   cd attendance-management-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   
   a. Create a new project at [supabase.com](https://supabase.com)
   
   b. Go to Project Settings > API and copy your Project URL and anon key
   
   c. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
   
   d. Update `.env` with your Supabase credentials:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
   
   e. Run the SQL setup in Supabase SQL Editor (see `src/services/supabase.js` for full SQL)

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser** at `http://localhost:5173`

## Project Structure

```
src/
├── assets/          # Icons and images
├── components/      # Reusable React components
├── pages/           # Page components (Dashboard, SubjectPage, Auth)
├── hooks/           # Custom React hooks
├── services/        # Supabase client and API services
├── styles/          # SCSS stylesheets
├── utils/           # Utility functions
├── App.jsx          # Main app with routing
└── main.jsx         # Entry point
```

## Themes

5 built-in themes: Default, Ocean, Sunset, Forest, Dark

## License

MIT

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
