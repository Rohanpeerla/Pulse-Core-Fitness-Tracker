interface WeatherData {
  temperature: number;
  condition: string;
  description: string;
  emoji: string;
  humidity: number;
  windSpeed: number;
  city: string;
  greeting: string;
  activitySuggestion: string;
  isGoodForOutdoor: boolean;
}

// Get weather emoji based on condition
const getWeatherEmoji = (code: number, isNight: boolean): string => {
  // WMO Weather interpretation codes
  if (code === 0) return isNight ? '🌙' : '☀️';
  if (code === 1) return isNight ? '🌙' : '🌤️';
  if (code === 2) return '⛅';
  if (code === 3) return '☁️';
  if (code >= 45 && code <= 48) return '🌫️';
  if (code >= 51 && code <= 55) return '🌦️';
  if (code >= 56 && code <= 57) return '🌧️';
  if (code >= 61 && code <= 65) return '🌧️';
  if (code >= 66 && code <= 67) return '🌧️';
  if (code >= 71 && code <= 77) return '❄️';
  if (code >= 80 && code <= 82) return '🌧️';
  if (code >= 85 && code <= 86) return '❄️';
  if (code >= 95 && code <= 99) return '⛈️';
  return '🌤️';
};

// Get condition text
const getConditionText = (code: number): string => {
  if (code === 0) return 'Clear';
  if (code === 1) return 'Mainly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Cloudy';
  if (code >= 45 && code <= 48) return 'Foggy';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code >= 61 && code <= 67) return 'Rainy';
  if (code >= 71 && code <= 77) return 'Snowy';
  if (code >= 80 && code <= 82) return 'Rain Showers';
  if (code >= 85 && code <= 86) return 'Snow Showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Clear';
};

// Get greeting based on time and weather
const getGreeting = (hour: number, temp: number, condition: string): string => {
  let timeGreeting = '';
  if (hour < 6) timeGreeting = 'Good night';
  else if (hour < 12) timeGreeting = 'Good morning';
  else if (hour < 17) timeGreeting = 'Good afternoon';
  else if (hour < 21) timeGreeting = 'Good evening';
  else timeGreeting = 'Good night';

  let weatherNote = '';
  if (condition.includes('Rain') || condition.includes('Drizzle')) {
    weatherNote = '☔ Perfect day for indoor workouts!';
  } else if (condition.includes('Snow')) {
    weatherNote = '❄️ Bundle up if going outside!';
  } else if (condition.includes('Thunderstorm')) {
    weatherNote = '⛈️ Stay safe indoors today!';
  } else if (temp > 30) {
    weatherNote = '🔥 It\'s hot! Stay hydrated!';
  } else if (temp > 25) {
    weatherNote = '☀️ Great weather for outdoor activities!';
  } else if (temp > 15) {
    weatherNote = '🌤️ Perfect weather to get moving!';
  } else if (temp > 5) {
    weatherNote = '🧥 A bit chilly, warm up first!';
  } else {
    weatherNote = '❄️ Cold outside, indoor workout recommended!';
  }

  return `${timeGreeting}! ${weatherNote}`;
};

// Get activity suggestion
const getActivitySuggestion = (temp: number, condition: string, windSpeed: number): string => {
  const isRainy = condition.includes('Rain') || condition.includes('Drizzle') || condition.includes('Thunderstorm');
  const isSnowy = condition.includes('Snow');
  const isWindy = windSpeed > 30;

  if (isRainy || isSnowy) {
    return 'Try an indoor workout today';
  }
  if (isWindy) {
    return 'Windy conditions - consider indoor activities';
  }
  if (temp > 30) {
    return 'Exercise early morning or evening to avoid heat';
  }
  if (temp < 0) {
    return 'Bundle up for outdoor activities or stay indoors';
  }
  if (temp >= 15 && temp <= 25 && !isRainy) {
    return 'Perfect conditions for outdoor exercise!';
  }
  return 'Good day for any activity!';
};

// Check if weather is good for outdoor activities
const isGoodForOutdoor = (temp: number, condition: string, windSpeed: number): boolean => {
  const isRainy = condition.includes('Rain') || condition.includes('Drizzle') || condition.includes('Thunderstorm');
  const isSnowy = condition.includes('Snow');
  return !isRainy && !isSnowy && temp > 5 && temp < 35 && windSpeed < 40;
};

export const fetchWeather = async (): Promise<WeatherData | null> => {
  try {
    // Get user location
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        timeout: 10000,
        maximumAge: 300000, // 5 minutes cache
      });
    });

    const { latitude, longitude } = position.coords;

    // Fetch weather from Open-Meteo API (free, no API key)
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m&timezone=auto`
    );

    if (!response.ok) throw new Error('Weather fetch failed');

    const data = await response.json();
    const current = data.current;

    // Get city name from reverse geocoding
    let city = 'Your Location';
    try {
      const geoResponse = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
      );
      if (geoResponse.ok) {
        const geoData = await geoResponse.json();
        city = geoData.address?.city || geoData.address?.town || geoData.address?.village || geoData.address?.county || 'Your Location';
      }
    } catch {
      // Keep default city name
    }

    const hour = new Date().getHours();
    const isNight = hour < 6 || hour > 20;
    const temp = Math.round(current.temperature_2m);
    const condition = getConditionText(current.weather_code);
    const emoji = getWeatherEmoji(current.weather_code, isNight);

    return {
      temperature: temp,
      condition,
      description: condition,
      emoji,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      city,
      greeting: getGreeting(hour, temp, condition),
      activitySuggestion: getActivitySuggestion(temp, condition, current.wind_speed_10m),
      isGoodForOutdoor: isGoodForOutdoor(temp, condition, current.wind_speed_10m),
    };
  } catch (error) {
    console.error('Weather fetch error:', error);
    
    // Return default based on time
    const hour = new Date().getHours();
    let timeGreeting = '';
    if (hour < 6) timeGreeting = 'Good night';
    else if (hour < 12) timeGreeting = 'Good morning';
    else if (hour < 17) timeGreeting = 'Good afternoon';
    else if (hour < 21) timeGreeting = 'Good evening';
    else timeGreeting = 'Good night';

    return {
      temperature: 20,
      condition: 'Clear',
      description: 'Weather unavailable',
      emoji: hour < 6 || hour > 20 ? '🌙' : '☀️',
      humidity: 50,
      windSpeed: 10,
      city: 'Your Location',
      greeting: `${timeGreeting}! Have a great day!`,
      activitySuggestion: 'Stay active today!',
      isGoodForOutdoor: true,
    };
  }
};
