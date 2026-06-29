# 💓 PulseCore

A modern, mobile-first fitness tracking web app built with React, TypeScript & Tailwind CSS.

## Features

- 👟 **Smart Step Tracking** - Motion detection with noise filtering
- 🏋️ **Workout Timer** - Start/pause/resume with 9 workout types
- ❤️ **Heart Rate Zones** - Live BPM with 5-zone tracking
- 🔥 **Calorie Tracking** - MET & heart-rate based calculations
- 💧 **Water Intake** - Daily hydration tracking
- 🌙 **Auto Sleep Detection** - Tracks sleep automatically
- 🌸 **Cycle Tracking** - Menstrual cycle with predictions
- ⚖️ **BMI Calculator** - Real-time BMI with visual gauge
- 🏆 **Achievements** - Unlockable badges system
- 🌤️ **Live Weather** - Real-time weather with activity suggestions
- 📊 **Daily Reports** - Performance score & insights
- 🔐 **Multi-Auth** - Email, Google & Apple sign-in

## Tech Stack

- React 19 + TypeScript
- Vite 7
- Tailwind CSS 4
- Device Motion API
- Open-Meteo Weather API
- LocalStorage persistence

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Demo Account

- **Email:** `demo@pulsecore.com`
- **Password:** `demo123`

## Screenshots

### Login
![Login](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Workout
![Workout](screenshots/workout.png)

## Project Structure

```
src/
├── components/     # UI components
├── context/        # React contexts (Auth, Fitness)
├── pages/          # Page components
├── utils/          # Utility functions
├── App.tsx         # Main app
├── index.css       # Global styles
└── main.tsx        # Entry point
```

## Features in Detail

### Step Detection
Uses accelerometer data with bandpass filtering, peak detection, and rhythm validation to count only real steps.

### Sleep Tracking
Automatically detects sleep based on:
- Time of day (9PM - 10AM)
- No movement for 20+ minutes
- Screen off detection

### Weather Integration
- Auto-detects location
- Shows temperature, humidity, wind
- Suggests indoor/outdoor activities
- Smart greetings based on weather

## License

MIT

## Author

Built with ❤️
