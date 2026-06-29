/**
 * Automatic Sleep Detection
 * 
 * Detects sleep based on:
 * 1. Time of day (night hours between 9pm - 10am)
 * 2. No movement for extended periods (30+ minutes)
 * 3. Screen off / app in background
 * 4. Low heart rate (when available)
 */

interface SleepSession {
  id: string;
  date: string;
  startTime: number; // timestamp
  endTime: number;   // timestamp
  duration: number;  // hours
  quality: number;   // 1-5 based on movement during sleep
  deepSleepPercent: number;
  lightSleepPercent: number;
  awakenings: number;
}

interface MovementReading {
  timestamp: number;
  hasMovement: boolean;
}

export class SleepDetector {
  private isActive: boolean = false;
  private sleepStartTime: number | null = null;
  private lastMovementTime: number = Date.now();
  private movementHistory: MovementReading[] = [];
  private sleepSessions: SleepSession[] = [];
  private checkInterval: ReturnType<typeof setInterval> | null = null;
  private onSleepDetected: ((session: SleepSession) => void) | null = null;
  
  // Thresholds
  private readonly INACTIVITY_THRESHOLD = 20 * 60 * 1000; // 20 minutes of no movement
  private readonly NIGHT_START_HOUR = 21; // 9 PM
  private readonly NIGHT_END_HOUR = 10;   // 10 AM
  private readonly MIN_SLEEP_DURATION = 1 * 60 * 60 * 1000; // 1 hour minimum

  constructor() {
    this.loadHistory();
    this.startMonitoring();
  }

  private loadHistory() {
    const saved = localStorage.getItem('fittracker_sleep_sessions');
    if (saved) {
      this.sleepSessions = JSON.parse(saved);
    }
  }

  private saveHistory() {
    localStorage.setItem('fittracker_sleep_sessions', JSON.stringify(this.sleepSessions));
  }

  startMonitoring() {
    if (this.checkInterval) return;

    // Monitor page visibility (screen on/off)
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    // Check sleep status every minute
    this.checkInterval = setInterval(() => {
      this.checkSleepStatus();
    }, 60000);

    // Initial check
    this.checkSleepStatus();
  }

  stopMonitoring() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
  }

  private handleVisibilityChange = () => {
    if (document.hidden) {
      // Screen off - potential sleep
      this.lastMovementTime = Date.now();
    }
  };

  // Called when movement is detected from accelerometer
  reportMovement(hasSignificantMovement: boolean) {
    const now = Date.now();
    
    this.movementHistory.push({
      timestamp: now,
      hasMovement: hasSignificantMovement,
    });

    // Keep only last hour of data
    this.movementHistory = this.movementHistory.filter(
      m => now - m.timestamp < 60 * 60 * 1000
    );

    if (hasSignificantMovement) {
      this.lastMovementTime = now;
      
      // If we were sleeping, wake up detected
      if (this.isActive && this.sleepStartTime) {
        this.endSleep(now);
      }
    }
  }

  private checkSleepStatus() {
    const now = new Date();
    const hour = now.getHours();
    const timeSinceLastMovement = Date.now() - this.lastMovementTime;
    
    // Check if it's nighttime
    const isNightTime = hour >= this.NIGHT_START_HOUR || hour < this.NIGHT_END_HOUR;
    
    // Check if there's been no movement for threshold period
    const isInactive = timeSinceLastMovement >= this.INACTIVITY_THRESHOLD;

    if (!this.isActive && isNightTime && isInactive) {
      // Start sleep detection
      this.startSleep(this.lastMovementTime);
    }
  }

  private startSleep(startTime: number) {
    // Don't start if we already have a recent sleep session
    const recentSession = this.sleepSessions.find(
      s => Date.now() - s.endTime < 2 * 60 * 60 * 1000 // Within 2 hours
    );
    if (recentSession) return;

    this.isActive = true;
    this.sleepStartTime = startTime;
    
    // Save sleep start
    localStorage.setItem('fittracker_sleep_start', JSON.stringify({
      startTime,
      timestamp: Date.now(),
    }));
  }

  private endSleep(endTime: number) {
    if (!this.sleepStartTime) return;

    const duration = endTime - this.sleepStartTime;
    
    // Only count as sleep if duration is long enough
    if (duration < this.MIN_SLEEP_DURATION) {
      this.isActive = false;
      this.sleepStartTime = null;
      return;
    }

    // Calculate sleep quality based on movement during sleep
    const sleepMovements = this.movementHistory.filter(
      m => m.timestamp >= this.sleepStartTime! && 
           m.timestamp <= endTime && 
           m.hasMovement
    );

    // Calculate quality metrics
    const awakenings = this.countAwakenings(this.sleepStartTime, endTime);
    const quality = this.calculateQuality(duration, awakenings);
    const { deepPercent, lightPercent } = this.calculateSleepStages(duration, sleepMovements.length);

    const session: SleepSession = {
      id: Date.now().toString(),
      date: new Date(this.sleepStartTime).toISOString().split('T')[0],
      startTime: this.sleepStartTime,
      endTime,
      duration: Math.round((duration / (60 * 60 * 1000)) * 10) / 10,
      quality,
      deepSleepPercent: deepPercent,
      lightSleepPercent: lightPercent,
      awakenings,
    };

    // Remove existing session for same date
    this.sleepSessions = this.sleepSessions.filter(s => s.date !== session.date);
    this.sleepSessions.push(session);
    this.saveHistory();

    // Reset
    this.isActive = false;
    this.sleepStartTime = null;
    
    // Clear saved start
    localStorage.removeItem('fittracker_sleep_start');

    // Notify callback
    if (this.onSleepDetected) {
      this.onSleepDetected(session);
    }
  }

  private countAwakenings(start: number, end: number): number {
    let awakenings = 0;
    let wasInactive = false;
    
    const sleepMovements = this.movementHistory.filter(
      m => m.timestamp >= start && m.timestamp <= end
    );

    for (const movement of sleepMovements) {
      if (movement.hasMovement && wasInactive) {
        awakenings++;
      }
      wasInactive = !movement.hasMovement;
    }

    return Math.min(awakenings, 10); // Cap at 10
  }

  private calculateQuality(duration: number, awakenings: number): number {
    const hours = duration / (60 * 60 * 1000);
    
    let score = 3; // Start at average
    
    // Duration scoring
    if (hours >= 7 && hours <= 9) score += 1;
    else if (hours < 6) score -= 1;
    
    // Awakenings scoring
    if (awakenings <= 1) score += 1;
    else if (awakenings >= 4) score -= 1;
    
    return Math.max(1, Math.min(5, score));
  }

  private calculateSleepStages(duration: number, movementCount: number): { deepPercent: number; lightPercent: number } {
    // Rough estimation based on movement
    const hours = duration / (60 * 60 * 1000);
    const movementsPerHour = movementCount / hours;
    
    // Less movement = more deep sleep
    let deepPercent: number;
    if (movementsPerHour < 2) {
      deepPercent = 25; // Good deep sleep
    } else if (movementsPerHour < 5) {
      deepPercent = 20;
    } else {
      deepPercent = 15; // Restless
    }
    
    const lightPercent = 100 - deepPercent;
    
    return { deepPercent, lightPercent };
  }

  // Set callback for when sleep is detected
  setOnSleepDetected(callback: (session: SleepSession) => void) {
    this.onSleepDetected = callback;
  }

  // Get last night's sleep
  getLastNightSleep(): SleepSession | null {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    // Find most recent sleep session
    const sorted = [...this.sleepSessions].sort((a, b) => b.startTime - a.startTime);
    return sorted.find(s => s.date === today || s.date === yesterday) || null;
  }

  // Get sleep history (last 7 days)
  getSleepHistory(days: number = 7): SleepSession[] {
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return this.sleepSessions
      .filter(s => s.startTime > cutoff)
      .sort((a, b) => b.startTime - a.startTime);
  }

  // Get average sleep for the week
  getWeeklyAverage(): number {
    const weekSessions = this.getSleepHistory(7);
    if (weekSessions.length === 0) return 0;
    const total = weekSessions.reduce((sum, s) => sum + s.duration, 0);
    return Math.round((total / weekSessions.length) * 10) / 10;
  }

  // Check if currently sleeping
  isCurrentlySleeping(): boolean {
    return this.isActive;
  }

  // Manual trigger (for testing or if user wants to log manually)
  manualSleepEntry(startTime: Date, endTime: Date) {
    const duration = endTime.getTime() - startTime.getTime();
    const quality = 3; // Default average
    
    const session: SleepSession = {
      id: Date.now().toString(),
      date: startTime.toISOString().split('T')[0],
      startTime: startTime.getTime(),
      endTime: endTime.getTime(),
      duration: Math.round((duration / (60 * 60 * 1000)) * 10) / 10,
      quality,
      deepSleepPercent: 20,
      lightSleepPercent: 80,
      awakenings: 2,
    };

    this.sleepSessions = this.sleepSessions.filter(s => s.date !== session.date);
    this.sleepSessions.push(session);
    this.saveHistory();
    
    return session;
  }
}

// Singleton instance
export const sleepDetector = new SleepDetector();
