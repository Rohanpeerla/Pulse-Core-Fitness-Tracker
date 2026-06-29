import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { StepDetector, CalorieCalculator } from '../utils/StepDetector';
import { sleepDetector } from '../utils/SleepDetector';

// Types
export interface StepData {
  steps: number;
  calories: number;
  distance: number;
  activeMinutes: number;
  timestamp: number;
}

export interface WorkoutSession {
  id: string;
  type: string;
  icon: string;
  startTime: number;
  endTime?: number;
  duration: number;
  caloriesBurned: number;
  heartRateAvg: number;
  heartRateMax: number;
  heartRateMin: number;
  distance: number;
  steps: number;
  status: 'active' | 'paused' | 'completed';
  intensity: 'Low' | 'Medium' | 'High' | 'Very High';
}

export interface HeartRateReading {
  bpm: number;
  timestamp: number;
  zone: number;
}

interface FitnessContextType {
  // Steps
  currentSteps: number;
  todaySteps: number;
  stepGoal: number;
  stepHistory: StepData[];
  isStepTracking: boolean;
  stepConfidence: number;
  activityIntensity: string;
  cadence: number;
  startStepTracking: () => void;
  stopStepTracking: () => void;
  setStepGoal: (goal: number) => void;
  
  // Heart Rate
  currentHeartRate: number;
  heartRateHistory: HeartRateReading[];
  heartRateZone: number;
  isHeartRateActive: boolean;
  startHeartRateTracking: () => void;
  stopHeartRateTracking: () => void;
  
  // Workout
  activeWorkout: WorkoutSession | null;
  workoutHistory: WorkoutSession[];
  startWorkout: (type: string, icon: string) => void;
  pauseWorkout: () => void;
  resumeWorkout: () => void;
  endWorkout: () => void;
  isWorkoutActive: boolean;
  isWorkoutPaused: boolean;
  workoutElapsed: number;
  
  // Calories
  todayCalories: number;
  caloriesPerMinute: number;
  
  // Real-time stats
  currentDistance: number;
  currentPace: number;
  currentActiveMinutes: number;
  
  // Device motion
  hasMotionPermission: boolean;
  requestMotionPermission: () => Promise<boolean>;
  isMotionSupported: boolean;
  
  // Detection info
  isRealMovement: boolean;
}

const FitnessContext = createContext<FitnessContextType | undefined>(undefined);

// Heart rate zones based on max HR ~190
const MAX_HR = 190;
const getHeartRateZone = (hr: number): number => {
  const pct = hr / MAX_HR;
  if (pct >= 0.9) return 5;
  if (pct >= 0.8) return 4;
  if (pct >= 0.7) return 3;
  if (pct >= 0.6) return 2;
  return 1;
};

export const FitnessProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Step detector instance
  const stepDetectorRef = useRef<StepDetector>(new StepDetector());
  const calorieCalculatorRef = useRef<CalorieCalculator>(new CalorieCalculator(70, 175, 30, 'male'));
  
  // Step tracking state - starts at zero, only loads today's data
  const [currentSteps, setCurrentSteps] = useState(() => {
    const saved = localStorage.getItem('fittracker_steps');
    if (saved) {
      const data = JSON.parse(saved);
      const savedDate = new Date(data.timestamp).toDateString();
      if (savedDate === new Date().toDateString()) {
        return data.steps || 0;
      }
    }
    return 0;
  });
  const [stepGoal, setStepGoal] = useState(10000);
  const [isStepTracking, setIsStepTracking] = useState(false);
  const [stepConfidence, setStepConfidence] = useState(0);
  const [activityIntensity, setActivityIntensity] = useState('rest');
  const [cadence, setCadence] = useState(0);
  const [isRealMovement, setIsRealMovement] = useState(false);
  
  // Heart rate state
  const [currentHeartRate, setCurrentHeartRate] = useState(72);
  const [heartRateHistory, setHeartRateHistory] = useState<HeartRateReading[]>([]);
  const [isHeartRateActive, setIsHeartRateActive] = useState(false);
  const heartRateIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Workout state
  const [activeWorkout, setActiveWorkout] = useState<WorkoutSession | null>(null);
  const [workoutHistory, setWorkoutHistory] = useState<WorkoutSession[]>(() => {
    const saved = localStorage.getItem('fittracker_workouts');
    return saved ? JSON.parse(saved) : [];
  });
  const [isWorkoutActive, setIsWorkoutActive] = useState(false);
  const [isWorkoutPaused, setIsWorkoutPaused] = useState(false);
  const [workoutElapsed, setWorkoutElapsed] = useState(0);
  const workoutTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const workoutStartTimeRef = useRef(0);
  const workoutPausedDurationRef = useRef(0);
  const workoutPauseStartRef = useRef(0);
  const workoutStepsRef = useRef(0);

  // Real-time stats
  const [todayCalories, setTodayCalories] = useState(() => {
    const saved = localStorage.getItem('fittracker_today');
    if (saved) {
      const data = JSON.parse(saved);
      const savedDate = new Date(data.timestamp).toDateString();
      if (savedDate === new Date().toDateString()) {
        return data.calories || 0;
      }
    }
    return 0;
  });
  const [currentDistance, setCurrentDistance] = useState(0);
  const [currentPace, setCurrentPace] = useState(0);
  const [currentActiveMinutes, setCurrentActiveMinutes] = useState(0);
  const [caloriesPerMinute, setCaloriesPerMinute] = useState(0);

  // Device motion
  const [hasMotionPermission, setHasMotionPermission] = useState(false);
  const [isMotionSupported, setIsMotionSupported] = useState(false);

  // Check device motion support
  useEffect(() => {
    const supported = 'DeviceMotionEvent' in window;
    setIsMotionSupported(supported);
    
    if (supported && typeof (DeviceMotionEvent as any).requestPermission === 'function') {
      setHasMotionPermission(false);
    } else if (supported) {
      setHasMotionPermission(true);
    }
  }, []);

  // Request motion permission
  const requestMotionPermission = useCallback(async (): Promise<boolean> => {
    if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
      try {
        const permission = await (DeviceMotionEvent as any).requestPermission();
        const granted = permission === 'granted';
        setHasMotionPermission(granted);
        return granted;
      } catch {
        return false;
      }
    }
    setHasMotionPermission(true);
    return true;
  }, []);

  // Process accelerometer data with smart detection
  const handleDeviceMotion = useCallback((event: DeviceMotionEvent) => {
    const { accelerationIncludingGravity } = event;
    if (!accelerationIncludingGravity) return;

    const { x, y, z } = accelerationIncludingGravity;
    if (x === null || y === null || z === null) return;

    const detector = stepDetectorRef.current;
    detector.processReading(x || 0, y || 0, z || 0);
    
    // Report movement to sleep detector
    const hasSignificantMovement = Math.abs(x || 0) > 2 || Math.abs(y || 0) > 2 || Math.abs(z || 0) > 2;
    sleepDetector.reportMovement(hasSignificantMovement);
    
    // Update state from detector
    const newSteps = detector.getSteps();
    const confidence = detector.getConfidence();
    const intensity = detector.getActivityIntensity();
    const currentCadence = detector.getCurrentCadence();
    const isActive = detector.isCurrentlyActive();
    
    // Update steps
    if (newSteps !== currentSteps) {
      setCurrentSteps(newSteps);
      
      // Calculate distance using height-based stride
      const distance = calorieCalculatorRef.current.calculateDistance(newSteps);
      setCurrentDistance(distance);
      
      // Calculate calories based on activity intensity
      const calories = calorieCalculatorRef.current.calculateFromSteps(newSteps, intensity);
      setTodayCalories(calories);
      
      // Track workout steps
      if (isWorkoutActive && !isWorkoutPaused) {
        workoutStepsRef.current = newSteps - (activeWorkout ? 0 : newSteps);
      }
      
      // Save to localStorage
      localStorage.setItem('fittracker_steps', JSON.stringify({ 
        steps: newSteps, 
        timestamp: Date.now() 
      }));
    }
    
    // Update detection metrics
    setStepConfidence(confidence);
    setActivityIntensity(intensity);
    setCadence(currentCadence);
    setIsRealMovement(isActive);
    
    // Update heart rate based on activity
    if (isActive && isWorkoutActive) {
      const baseHR = intensity === 'sprinting' ? 175 : 
                     intensity === 'running' ? 160 : 
                     intensity === 'jogging' ? 145 : 
                     intensity === 'walking' ? 110 : 85;
      const variance = Math.random() * 10 - 5;
      const newHR = Math.round(baseHR + variance);
      setCurrentHeartRate(Math.min(195, Math.max(60, newHR)));
    }
  }, [currentSteps, isWorkoutActive, isWorkoutPaused, activeWorkout]);

  // Simulation mode for desktop (more restrictive)
  const simulationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  
  const startSimulation = useCallback(() => {
    if (simulationIntervalRef.current) return;
    
    let simulatedSteps = stepDetectorRef.current.getSteps();
    let movementPhase = 0;
    
    simulationIntervalRef.current = setInterval(() => {
      // Simulate realistic walking pattern with pauses
      movementPhase += 0.1;
      
      // Walking pattern: active for ~5 seconds, pause for ~2 seconds
      const isActivePhase = Math.sin(movementPhase * 0.5) > -0.3;
      
      if (isActivePhase) {
        // Add 1-2 steps at realistic walking cadence (~100-120 steps/min)
        const stepsToAdd = Math.random() > 0.4 ? 1 : 0;
        
        if (stepsToAdd > 0) {
          simulatedSteps += stepsToAdd;
          stepDetectorRef.current['totalSteps'] = simulatedSteps;
          
          setCurrentSteps(simulatedSteps);
          setIsRealMovement(true);
          setActivityIntensity('walking');
          setCadence(110 + Math.floor(Math.random() * 10));
          setStepConfidence(85 + Math.floor(Math.random() * 10));
          
          // Update calories
          const calories = calorieCalculatorRef.current.calculateFromSteps(simulatedSteps, 'walking');
          setTodayCalories(calories);
          
          // Update distance
          const distance = calorieCalculatorRef.current.calculateDistance(simulatedSteps);
          setCurrentDistance(distance);
          
          localStorage.setItem('fittracker_steps', JSON.stringify({ 
            steps: simulatedSteps, 
            timestamp: Date.now() 
          }));
        }
      } else {
        setIsRealMovement(false);
        setCadence(0);
        setStepConfidence(0);
      }
    }, 500); // Check every 500ms
  }, []);

  // Start step tracking
  const startStepTracking = useCallback(async () => {
    setIsStepTracking(true);
    
    if (isMotionSupported && hasMotionPermission) {
      window.addEventListener('devicemotion', handleDeviceMotion);
    } else {
      // Desktop simulation
      startSimulation();
    }
  }, [isMotionSupported, hasMotionPermission, handleDeviceMotion, startSimulation]);

  // Stop step tracking
  const stopStepTracking = useCallback(() => {
    setIsStepTracking(false);
    window.removeEventListener('devicemotion', handleDeviceMotion);
    
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }
  }, [handleDeviceMotion]);

  // Heart rate simulation (when not using real sensor)
  const startHeartRateTracking = useCallback(() => {
    setIsHeartRateActive(true);
    
    const updateHeartRate = () => {
      // Base heart rate varies by workout state
      let baseHR = 72;
      let variance = 3;
      
      if (isWorkoutActive && activeWorkout) {
        const intensityMap: Record<string, { base: number; variance: number }> = {
          'Running': { base: 155, variance: 15 },
          'HIIT': { base: 170, variance: 20 },
          'Cycling': { base: 140, variance: 12 },
          'Swimming': { base: 138, variance: 10 },
          'Boxing': { base: 160, variance: 18 },
          'Strength Training': { base: 125, variance: 15 },
          'Walking': { base: 100, variance: 8 },
          'Yoga': { base: 90, variance: 5 },
          'Dance': { base: 130, variance: 12 },
          'Stretching': { base: 80, variance: 5 },
        };
        const config = intensityMap[activeWorkout.type] || { base: 120, variance: 10 };
        baseHR = config.base;
        variance = config.variance;
      }

      const hr = Math.round(baseHR + (Math.random() - 0.5) * variance * 2);
      const newHR = Math.max(50, Math.min(200, hr));
      
      setCurrentHeartRate(newHR);
      setHeartRateHistory(prev => {
        const newHistory = [...prev, { bpm: newHR, timestamp: Date.now(), zone: getHeartRateZone(newHR) }];
        return newHistory.slice(-100);
      });
      
      // Update calories from heart rate if working out
      if (isWorkoutActive && !isWorkoutPaused) {
        const hrCalories = calorieCalculatorRef.current.calculateFromHeartRate(newHR, 1/60);
        setCaloriesPerMinute(hrCalories);
      }
    };

    heartRateIntervalRef.current = setInterval(updateHeartRate, 1000 + Math.random() * 1000);
    updateHeartRate();
  }, [activeWorkout, isWorkoutActive, isWorkoutPaused]);

  // Stop heart rate tracking
  const stopHeartRateTracking = useCallback(() => {
    setIsHeartRateActive(false);
    if (heartRateIntervalRef.current) {
      clearInterval(heartRateIntervalRef.current);
      heartRateIntervalRef.current = null;
    }
  }, []);

  // Start workout
  const startWorkout = useCallback((type: string, icon: string) => {
    const session: WorkoutSession = {
      id: Date.now().toString(),
      type,
      icon,
      startTime: Date.now(),
      duration: 0,
      caloriesBurned: 0,
      heartRateAvg: 0,
      heartRateMax: 0,
      heartRateMin: 200,
      distance: 0,
      steps: 0,
      status: 'active',
      intensity: 'Medium',
    };
    
    setActiveWorkout(session);
    setIsWorkoutActive(true);
    setIsWorkoutPaused(false);
    setWorkoutElapsed(0);
    workoutStartTimeRef.current = Date.now();
    workoutPausedDurationRef.current = 0;
    workoutStepsRef.current = 0;

    // Start tracking if not already
    if (!isStepTracking) {
      startStepTracking();
    }
    if (!isHeartRateActive) {
      startHeartRateTracking();
    }

    // Start workout timer
    workoutTimerRef.current = setInterval(() => {
      setWorkoutElapsed(prev => prev + 1);
    }, 1000);
  }, [isStepTracking, isHeartRateActive, startStepTracking, startHeartRateTracking]);

  // Pause workout
  const pauseWorkout = useCallback(() => {
    setIsWorkoutPaused(true);
    setActiveWorkout(prev => prev ? { ...prev, status: 'paused' } : null);
    workoutPauseStartRef.current = Date.now();
    
    if (workoutTimerRef.current) {
      clearInterval(workoutTimerRef.current);
      workoutTimerRef.current = null;
    }
  }, []);

  // Resume workout
  const resumeWorkout = useCallback(() => {
    setIsWorkoutPaused(false);
    setActiveWorkout(prev => prev ? { ...prev, status: 'active' } : null);
    
    // Add paused duration
    if (workoutPauseStartRef.current > 0) {
      workoutPausedDurationRef.current += Date.now() - workoutPauseStartRef.current;
      workoutPauseStartRef.current = 0;
    }

    workoutTimerRef.current = setInterval(() => {
      setWorkoutElapsed(prev => prev + 1);
    }, 1000);
  }, []);

  // End workout
  const endWorkout = useCallback(() => {
    if (workoutTimerRef.current) {
      clearInterval(workoutTimerRef.current);
      workoutTimerRef.current = null;
    }

    const endTime = Date.now();
    const totalDuration = endTime - workoutStartTimeRef.current;
    const activeDuration = totalDuration - workoutPausedDurationRef.current;
    const durationMinutes = Math.floor(activeDuration / 60000);
    
    // Calculate workout stats
    const hrHistory = heartRateHistory;
    const avgHR = hrHistory.length > 0 
      ? Math.round(hrHistory.reduce((a, b) => a + b.bpm, 0) / hrHistory.length)
      : currentHeartRate;
    const maxHR = hrHistory.length > 0 ? Math.max(...hrHistory.map(h => h.bpm)) : currentHeartRate;
    const minHR = hrHistory.length > 0 ? Math.min(...hrHistory.map(h => h.bpm)) : currentHeartRate;

    // Calculate calories from heart rate data (more accurate)
    const caloriesFromHR = calorieCalculatorRef.current.calculateFromHeartRate(avgHR, durationMinutes);
    
    const intensity = avgHR > 160 ? 'Very High' : avgHR > 140 ? 'High' : avgHR > 110 ? 'Medium' : 'Low';

    if (activeWorkout) {
      const completed: WorkoutSession = {
        ...activeWorkout,
        endTime,
        duration: Math.max(durationMinutes, 1),
        caloriesBurned: caloriesFromHR,
        heartRateAvg: avgHR,
        heartRateMax: maxHR,
        heartRateMin: minHR,
        status: 'completed',
        intensity,
        distance: currentDistance,
        steps: currentSteps,
      };

      const updatedHistory = [completed, ...workoutHistory];
      setWorkoutHistory(updatedHistory);
      localStorage.setItem('fittracker_workouts', JSON.stringify(updatedHistory.slice(0, 50)));
    }

    setActiveWorkout(null);
    setIsWorkoutActive(false);
    setIsWorkoutPaused(false);
    setWorkoutElapsed(0);
    workoutPausedDurationRef.current = 0;
    workoutPauseStartRef.current = 0;
  }, [heartRateHistory, currentHeartRate, currentDistance, currentSteps, activeWorkout, workoutHistory]);

  // Auto-save today's data
  useEffect(() => {
    const interval = setInterval(() => {
      const data = {
        steps: currentSteps,
        calories: todayCalories,
        distance: currentDistance,
        timestamp: Date.now(),
      };
      localStorage.setItem('fittracker_today', JSON.stringify(data));
    }, 5000);
    return () => clearInterval(interval);
  }, [currentSteps, todayCalories, currentDistance]);

  // Load saved today data
  useEffect(() => {
    const saved = localStorage.getItem('fittracker_today');
    if (saved) {
      const data = JSON.parse(saved);
      const savedDate = new Date(data.timestamp).toDateString();
      const today = new Date().toDateString();
      if (savedDate === today) {
        setCurrentSteps(data.steps || 0);
        setTodayCalories(data.calories || 0);
        setCurrentDistance(data.distance || 0);
        stepDetectorRef.current['totalSteps'] = data.steps || 0;
      }
    }
  }, []);

  // Update active minutes based on real movement
  useEffect(() => {
    if (isRealMovement) {
      setCurrentActiveMinutes(prev => prev + 1/60); // Add 1 second
    }
  }, [currentSteps, isRealMovement]);

  // Update pace
  useEffect(() => {
    if (currentDistance > 0 && currentActiveMinutes > 0) {
      setCurrentPace(Math.round(currentDistance / (currentActiveMinutes / 60)));
    }
  }, [currentDistance, currentActiveMinutes]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopStepTracking();
      stopHeartRateTracking();
    };
  }, []);

  return (
    <FitnessContext.Provider
      value={{
        currentSteps,
        todaySteps: currentSteps,
        stepGoal,
        stepHistory: [],
        isStepTracking,
        stepConfidence,
        activityIntensity,
        cadence,
        startStepTracking,
        stopStepTracking,
        setStepGoal,
        currentHeartRate,
        heartRateHistory,
        heartRateZone: getHeartRateZone(currentHeartRate),
        isHeartRateActive,
        startHeartRateTracking,
        stopHeartRateTracking,
        activeWorkout,
        workoutHistory,
        startWorkout,
        pauseWorkout,
        resumeWorkout,
        endWorkout,
        isWorkoutActive,
        isWorkoutPaused,
        workoutElapsed,
        todayCalories,
        caloriesPerMinute,
        currentDistance,
        currentPace,
        currentActiveMinutes,
        hasMotionPermission,
        requestMotionPermission,
        isMotionSupported,
        isRealMovement,
      }}
    >
      {children}
    </FitnessContext.Provider>
  );
};

export const useFitness = () => {
  const context = useContext(FitnessContext);
  if (context === undefined) {
    throw new Error('useFitness must be used within a FitnessProvider');
  }
  return context;
};
