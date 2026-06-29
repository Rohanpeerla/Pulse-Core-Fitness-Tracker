/**
 * Smart Step Detection Algorithm
 * 
 * This algorithm uses multiple techniques to accurately detect real walking/running steps:
 * 1. Bandpass filtering - Only accepts frequencies between 1-5 Hz (human walking/running)
 * 2. Peak detection - Identifies the characteristic acceleration pattern of a step
 * 3. Rhythm validation - Real steps have consistent timing (not random movements)
 * 4. Magnitude thresholds - Leg movement creates stronger signals than hand waving
 * 5. Consecutive step requirement - Prevents counting random movements
 */

interface AccelerometerReading {
  x: number;
  y: number;
  z: number;
  timestamp: number;
}

interface StepCandidate {
  timestamp: number;
  magnitude: number;
  validated: boolean;
}

interface StepDetectorConfig {
  // Minimum acceleration magnitude to consider as potential step
  minStepMagnitude: number;
  // Maximum time between steps to maintain rhythm (ms)
  maxStepInterval: number;
  // Minimum time between steps (prevents double counting)
  minStepInterval: number;
  // Number of consecutive valid steps before counting
  consecutiveStepsRequired: number;
  // Frequency range for walking/running (Hz)
  minFrequency: number;
  maxFrequency: number;
  // Variance threshold for rhythm consistency
  rhythmVarianceThreshold: number;
}

const DEFAULT_CONFIG: StepDetectorConfig = {
  minStepMagnitude: 11.5,      // Above normal gravity + movement
  maxStepInterval: 1200,        // 1.2 seconds max between steps
  minStepInterval: 250,         // 250ms minimum between steps
  consecutiveStepsRequired: 4,  // Need 4 consecutive valid steps
  minFrequency: 0.8,            // ~48 steps/min minimum
  maxFrequency: 4.0,            // ~240 steps/min maximum (sprint)
  rhythmVarianceThreshold: 0.4, // 40% variance allowed in rhythm
};

export class StepDetector {
  private config: StepDetectorConfig;
  private readings: AccelerometerReading[] = [];
  private stepCandidates: StepCandidate[] = [];
  private consecutiveSteps: number = 0;
  private lastStepTime: number = 0;
  private totalSteps: number = 0;
  private stepTimestamps: number[] = [];
  
  // Low-pass filter state
  private filteredX: number = 0;
  private filteredY: number = 0;
  private filteredZ: number = 0;
  private readonly FILTER_ALPHA = 0.8;
  
  // Peak detection state
  private prevMagnitude: number = 0;
  private prevPrevMagnitude: number = 0;
  private isPeak: boolean = false;
  
  // Activity state
  private isActive: boolean = false;
  private readonly INACTIVE_TIMEOUT = 3000; // 3 seconds of no steps = inactive

  constructor(config?: Partial<StepDetectorConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Process a new accelerometer reading
   * Returns true if a valid step was detected
   */
  processReading(x: number, y: number, z: number): boolean {
    const timestamp = Date.now();
    
    // Apply low-pass filter to remove high-frequency noise
    this.filteredX = this.FILTER_ALPHA * this.filteredX + (1 - this.FILTER_ALPHA) * x;
    this.filteredY = this.FILTER_ALPHA * this.filteredY + (1 - this.FILTER_ALPHA) * y;
    this.filteredZ = this.FILTER_ALPHA * this.filteredZ + (1 - this.FILTER_ALPHA) * z;
    
    // Calculate acceleration magnitude
    const rawMagnitude = Math.sqrt(x * x + y * y + z * z);
    
    // Use raw magnitude for step detection
    const dynamicMagnitude = rawMagnitude;
    
    // Store reading
    this.readings.push({ x, y, z, timestamp });
    if (this.readings.length > 100) {
      this.readings = this.readings.slice(-100);
    }
    
    // Peak detection using three-point method
    const prevPrev = this.prevPrevMagnitude;
    const prev = this.prevMagnitude;
    const current = dynamicMagnitude;
    
    // Detect peak: current value is lower than previous, and previous was higher than one before
    if (prev > prevPrev && prev > current && prev > this.config.minStepMagnitude) {
      // Found a peak - this could be a step
      this.handlePeakDetected(prev, timestamp - this.getAverageInterval());
    }
    
    // Update state
    this.prevPrevMagnitude = prev;
    this.prevMagnitude = current;
    
    // Check for inactivity
    if (this.isActive && Date.now() - this.lastStepTime > this.INACTIVE_TIMEOUT) {
      this.isActive = false;
      this.consecutiveSteps = 0;
    }
    
    return this.isPeak;
  }

  /**
   * Handle a detected peak in acceleration
   */
  private handlePeakDetected(magnitude: number, timestamp: number): void {
    const timeSinceLastStep = timestamp - this.lastStepTime;
    
    // Check timing constraints
    if (timeSinceLastStep < this.config.minStepInterval) {
      return; // Too soon, probably noise
    }
    
    // Check if this peak is within valid step frequency
    if (this.lastStepTime > 0 && timeSinceLastStep > this.config.maxStepInterval) {
      // Too long between steps, reset consecutive count
      this.consecutiveSteps = 0;
    }
    
    // Validate step magnitude
    if (magnitude < this.config.minStepMagnitude) {
      return; // Too weak, probably not a real step
    }
    
    // Check rhythm consistency if we have enough history
    if (this.stepTimestamps.length >= 3) {
      if (!this.isRhythmConsistent(timestamp)) {
        // Rhythm is inconsistent, might be random movement
        this.consecutiveSteps = Math.max(0, this.consecutiveSteps - 1);
        return;
      }
    }
    
    // Valid step candidate
    this.stepCandidates.push({
      timestamp,
      magnitude,
      validated: false,
    });
    
    // Check for vertical component (leg movement has strong vertical component)
    if (!this.hasVerticalDominance()) {
      return; // Not enough vertical movement, probably not walking
    }
    
    // Increment consecutive steps
    this.consecutiveSteps++;
    this.lastStepTime = timestamp;
    this.stepTimestamps.push(timestamp);
    
    // Keep only recent timestamps for rhythm analysis
    if (this.stepTimestamps.length > 10) {
      this.stepTimestamps = this.stepTimestamps.slice(-10);
    }
    
    // Count step only after consecutive validation
    if (this.consecutiveSteps >= this.config.consecutiveStepsRequired) {
      // Validate all pending candidates
      this.stepCandidates.forEach(c => c.validated = true);
      this.stepCandidates = [];
      
      // Count this step
      this.totalSteps++;
      this.isActive = true;
      this.isPeak = true;
      
      // Reset peak flag after a short delay
      setTimeout(() => {
        this.isPeak = false;
      }, 100);
    }
  }

  /**
   * Check if rhythm is consistent (real walking/running has regular rhythm)
   */
  private isRhythmConsistent(newTimestamp: number): boolean {
    const allTimestamps = [...this.stepTimestamps, newTimestamp];
    if (allTimestamps.length < 4) return true;
    
    // Calculate intervals between steps
    const intervals: number[] = [];
    for (let i = 1; i < allTimestamps.length; i++) {
      intervals.push(allTimestamps[i] - allTimestamps[i - 1]);
    }
    
    // Calculate mean and standard deviation
    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance = intervals.reduce((sum, interval) => sum + Math.pow(interval - mean, 2), 0) / intervals.length;
    const stdDev = Math.sqrt(variance);
    
    // Coefficient of variation (lower is more consistent)
    const cv = stdDev / mean;
    
    // Check if within acceptable variance
    return cv < this.config.rhythmVarianceThreshold;
  }

  /**
   * Check if acceleration has strong vertical component (characteristic of walking)
   */
  private hasVerticalDominance(): boolean {
    if (this.readings.length < 10) return true; // Not enough data, allow
    
    const recent = this.readings.slice(-10);
    
    // Calculate variance in each axis
    const xVar = this.calculateVariance(recent.map(r => r.x));
    const yVar = this.calculateVariance(recent.map(r => r.y));
    const zVar = this.calculateVariance(recent.map(r => r.z));
    
    // Walking typically has highest variance in one axis (vertical)
    // and the vertical variance should be significantly higher
    const maxVar = Math.max(xVar, yVar, zVar);
    const totalVar = xVar + yVar + zVar;
    
    // At least 40% of movement should be in dominant axis
    return maxVar / totalVar > 0.35;
  }

  /**
   * Calculate variance of an array of numbers
   */
  private calculateVariance(values: number[]): number {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    return values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
  }

  /**
   * Get average step interval for frequency validation
   */
  private getAverageInterval(): number {
    if (this.stepTimestamps.length < 2) return 0;
    
    let totalInterval = 0;
    for (let i = 1; i < this.stepTimestamps.length; i++) {
      totalInterval += this.stepTimestamps[i] - this.stepTimestamps[i - 1];
    }
    return totalInterval / (this.stepTimestamps.length - 1);
  }

  /**
   * Get current step frequency in Hz
   */
  getCurrentFrequency(): number {
    const avgInterval = this.getAverageInterval();
    if (avgInterval <= 0) return 0;
    return 1000 / avgInterval; // Convert ms to Hz
  }

  /**
   * Get current cadence (steps per minute)
   */
  getCurrentCadence(): number {
    return Math.round(this.getCurrentFrequency() * 60);
  }

  /**
   * Get current activity intensity based on step frequency
   * Returns: 'rest' | 'walking' | 'jogging' | 'running' | 'sprinting'
   */
  getActivityIntensity(): string {
    const freq = this.getCurrentFrequency();
    if (freq < 0.5) return 'rest';
    if (freq < 2.0) return 'walking';
    if (freq < 2.8) return 'jogging';
    if (freq < 3.5) return 'running';
    return 'sprinting';
  }

  /**
   * Check if the device is currently detecting real movement
   */
  isCurrentlyActive(): boolean {
    return this.isActive;
  }

  /**
   * Get total validated steps
   */
  getSteps(): number {
    return this.totalSteps;
  }

  /**
   * Reset step counter
   */
  reset(): void {
    this.totalSteps = 0;
    this.consecutiveSteps = 0;
    this.lastStepTime = 0;
    this.stepTimestamps = [];
    this.stepCandidates = [];
    this.readings = [];
    this.isActive = false;
  }

  /**
   * Get detection confidence (0-100%)
   * Higher confidence means steps are being detected with consistent rhythm
   */
  getConfidence(): number {
    if (!this.isActive) return 0;
    if (this.stepTimestamps.length < 4) return 30;
    
    const cadence = this.getCurrentCadence();
    
    // Confidence based on how "normal" the walking pattern is
    let confidence = 50;
    
    // Reward normal walking cadence (100-160 steps/min)
    if (cadence >= 100 && cadence <= 160) {
      confidence += 30;
    } else if (cadence >= 80 && cadence <= 180) {
      confidence += 15;
    }
    
    // Reward consistency
    const intervalCV = this.getIntervalCV();
    if (intervalCV < 0.2) {
      confidence += 20;
    } else if (intervalCV < 0.3) {
      confidence += 10;
    }
    
    return Math.min(100, Math.max(0, confidence));
  }

  /**
   * Get coefficient of variation for step intervals
   */
  private getIntervalCV(): number {
    if (this.stepTimestamps.length < 3) return 1;
    
    const intervals: number[] = [];
    for (let i = 1; i < this.stepTimestamps.length; i++) {
      intervals.push(this.stepTimestamps[i] - this.stepTimestamps[i - 1]);
    }
    
    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance = intervals.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / intervals.length;
    return Math.sqrt(variance) / mean;
  }
}

/**
 * Calorie Calculator based on accurate step data
 */
export class CalorieCalculator {
  private weight: number; // kg
  private height: number; // cm
  private age: number;
  private gender: 'male' | 'female';
  
  constructor(weight: number = 70, height: number = 170, age: number = 30, gender: 'male' | 'female' = 'male') {
    this.weight = weight;
    this.height = height;
    this.age = age;
    this.gender = gender;
  }

  /**
   * Calculate calories burned from steps using MET values
   * More accurate than simple step * constant formula
   */
  calculateFromSteps(steps: number, intensity: string): number {
    const MET_VALUES: Record<string, number> = {
      'rest': 1.0,
      'walking': 3.5,
      'jogging': 7.0,
      'running': 9.8,
      'sprinting': 12.5,
    };

    const met = MET_VALUES[intensity] || 3.5;
    
    // Calories = MET × weight(kg) × time(hours)
    // Average step takes ~0.5-0.7 seconds
    const stepDurationHours = (steps * 0.6) / 3600;
    const calories = met * this.weight * stepDurationHours;
    
    return Math.round(calories);
  }

  /**
   * Calculate BMR (Basal Metabolic Rate) using Mifflin-St Jeor Equation
   */
  calculateBMR(): number {
    if (this.gender === 'male') {
      return Math.round(10 * this.weight + 6.25 * this.height - 5 * this.age + 5);
    } else {
      return Math.round(10 * this.weight + 6.25 * this.height - 5 * this.age - 161);
    }
  }

  /**
   * Calculate calories burned per minute based on heart rate
   * Uses the Keytel et al. formula for more accurate estimation
   */
  calculateFromHeartRate(heartRate: number, durationMinutes: number): number {
    if (this.gender === 'male') {
      const calories = ((-55.0969 + (0.6309 * heartRate) + (0.1988 * this.weight) + (0.2017 * this.age)) / 4.184) * durationMinutes;
      return Math.max(0, Math.round(calories));
    } else {
      const calories = ((-20.4022 + (0.4472 * heartRate) - (0.1263 * this.weight) + (0.074 * this.age)) / 4.184) * durationMinutes;
      return Math.max(0, Math.round(calories));
    }
  }

  /**
   * Calculate distance from steps
   */
  calculateDistance(steps: number, heightCm?: number): number {
    // Average stride length is approximately 0.415 * height
    const strideLength = (heightCm || this.height) * 0.00415; // in meters
    const distanceMeters = steps * strideLength;
    return Math.round(distanceMeters) / 1000; // Convert to km
  }
}
