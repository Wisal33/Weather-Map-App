import React, { useState, useEffect, useRef } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Easing,
  Platform,
  useWindowDimensions
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import WeatherEffects from './WeatherEffects';
import MapView from './MapView';
import ScrollProgress from './ScrollProgress';

const nativeDriver = Platform.OS !== 'web';

const themes = {
  Clear: ['#123B73', '#087EB5'],
  Clouds: ['#17263D', '#465C78'],
  Rain: ['#101D36', '#24496B'],
  Drizzle: ['#16344F', '#326582'],
  Snow: ['#24445E', '#5486A4'],
  Thunderstorm: ['#20163E', '#42316B'],
  Mist: ['#334155', '#64748B'],
  Fog: ['#334155', '#64748B'],
  Haze: ['#514735', '#82715A'],
  Default: ['#101D35', '#174D81']
};

function conditionFromCode(code) {
  if (code === 0) return 'Clear';
  if (code <= 3) return 'Clouds';
  if (code <= 48) return 'Mist';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain';
  if (code <= 86) return 'Snow';
  return 'Thunderstorm';
}

function descriptionFromCode(code) {
  if (code === 0) return 'Clear sky';
  if (code === 1) return 'Mostly clear';
  if (code === 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code <= 48) return 'Foggy';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain showers';
  if (code <= 86) return 'Snow showers';
  return 'Thunderstorm';
}

function weatherIcon(condition, night = false) {
  const icons = {
    Clear: night ? 'moon' : 'sunny',
    Clouds: 'cloud',
    Rain: 'rainy',
    Drizzle: 'rainy-outline',
    Snow: 'snow',
    Thunderstorm: 'thunderstorm',
    Mist: 'cloud-outline',
    Fog: 'cloud-outline',
    Haze: 'cloud-outline'
  };

  return icons[condition] || 'partly-sunny';
}

function MotionCard({ children, style, onPress, selected }) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (value) => {
    Animated.timing(scale, {
      toValue: value,
      duration: 180,
      easing: Easing.out(Easing.ease),
      useNativeDriver: nativeDriver
    }).start();
  };

  return (
    <Animated.View
      style={[
        style,
        selected && styles.selected,
        { transform: [{ scale }] }
      ]}
    >
      <Pressable
        onPress={onPress}
        onHoverIn={() => animate(1.025)}
        onHoverOut={() => animate(1)}
        onPressIn={() => animate(0.94)}
        onPressOut={() => animate(1)}
        style={{ flex: 1 }}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

function SectionTitle({ icon, title, subtitle }) {
  return (
    <View style={styles.sectionHeading}>
      <View style={styles.sectionIcon}>
        <Ionicons name={icon} size={22} color="#7DD3FC" />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{title}</Text>

        {subtitle ? (
          <Text style={styles.muted}>{subtitle}</Text>
        ) : null}
      </View>
    </View>
  );
}

// Animated loading indicator
function LocationLoading({ message }) {
  const pulse = useRef(new Animated.Value(1)).current;
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.12,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: nativeDriver
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: nativeDriver
        })
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [pulse]);

  useEffect(() => {
    const target = message.includes('forecast')
      ? 0.9
      : message.includes('weather')
        ? 0.6
        : 0.25;

    const animation = Animated.timing(progress, {
      toValue: target,
      duration: 600,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false
    });

    animation.start();

    return () => animation.stop();
  }, [message, progress]);

  return (
    <View style={styles.loadingBox}>
      <View style={styles.loadingRow}>
        <Animated.View
          style={[
            styles.loadingIcon,
            { transform: [{ scale: pulse }] }
          ]}
        >
          <Ionicons
            name="location"
            size={28}
            color="#7DD3FC"
          />
        </Animated.View>

        <View style={{ flex: 1 }}>
          <Text style={styles.loadingTitle}>
            {message}
          </Text>

          <Text style={styles.loadingSubtitle}>
            Retrieving live weather data...
          </Text>
        </View>

        <ActivityIndicator
          size="small"
          color="#7DD3FC"
        />
      </View>

      <View style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progressFill,
            {
              width: progress.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%']
              })
            }
          ]}
        />
      </View>
    </View>
  );
}

export default function App() {
  const { width } = useWindowDimensions();

  const mobile = width < 600;
  const tablet = width < 900;

  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState('');
  const [forecastError, setForecastError] = useState('');
  const [unit, setUnit] = useState('C');
  const [selectedDay, setSelectedDay] = useState(null);
  const [showMap, setShowMap] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

const handleScroll = (event) => {
  const {
    contentOffset,
    contentSize,
    layoutMeasurement
  } = event.nativeEvent;

  const totalHeight =
    contentSize.height - layoutMeasurement.height;

  const progress =
    totalHeight > 0
      ? contentOffset.y / totalHeight
      : 0;

  setScrollProgress(
    Math.max(0, Math.min(progress, 1))
  );
};

  const searching = useRef(false);

  const entrance = useRef(new Animated.Value(0)).current;
  const hero = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(entrance, {
      toValue: 1,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: nativeDriver
    });

    animation.start();

    return () => animation.stop();
  }, [entrance]);

  useEffect(() => {
    if (!weather) return;

    hero.setValue(0);

    const animation = Animated.timing(hero, {
      toValue: 1,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: nativeDriver
    });

    animation.start();

    return () => animation.stop();
  }, [weather, hero]);

  const condition = weather?.weather?.[0]?.main || 'Default';
  const colors = themes[condition] || themes.Default;

  const night = weather
    ? weather.dt < weather.sys.sunrise ||
      weather.dt >= weather.sys.sunset
    : false;

  const background = night ? '#10172F' : colors[0];

  const temperature = (value) => {
    if (value == null || !Number.isFinite(Number(value))) {
      return '--';
    }

    return unit === 'F'
      ? `${Math.round(value * 9 / 5 + 32)}°F`
      : `${Math.round(value)}°C`;
  };

  const localTime = (timestamp) => {
    if (!weather || timestamp == null) return '--';

    return new Date(
      (timestamp + weather.timezone) * 1000
    ).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC'
    });
  };

  const forecastTime = (value) => {
    if (!value?.includes('T')) return '--';

    const [hour, minute] = value.split('T')[1].split(':').map(Number);

    return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;
  };

  const dayName = (date) => {
    return new Date(`${date}T12:00:00Z`).toLocaleDateString(
      'en-US',
      {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC'
      }
    );
  };

  const getWeather = async (searchCity = city) => {
    const query = searchCity.trim();

    if (searching.current) return;

    if (!query) {
      setError('Please enter a city name.');
      return;
    }

    searching.current = true;

    setLoading(true);
    setLoadingMessage(`Finding location: ${query}...`);
    setError('');
    setForecastError('');
    setSelectedDay(null);
    setShowMap(false);
    setWeather(null);
    setForecast([]);

    try {
      const key = process.env.EXPO_PUBLIC_WEATHER_API_KEY;

      if (!key) {
        throw new Error('Weather API key not found.');
      }

      // Step 1: Find the searched location on OpenStreetMap
      const locationResponse = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query)}&limit=1`
      );

      if (!locationResponse.ok) {
        throw new Error('Location search failed. Please try again.');
      }

      const locations = await locationResponse.json();

      if (!locations.length) {
        throw new Error('City not found. Please check the spelling.');
      }

      const latitude = Number(locations[0].lat);
      const longitude = Number(locations[0].lon);

      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        throw new Error('Invalid location coordinates.');
      }

      // Step 2: Fetch live weather
      setLoadingMessage(`Fetching live weather for ${query}...`);

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${key}&units=metric`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Weather unavailable.');
      }

      // Use the same coordinates for the weather and map
      data.coord = {
        lat: latitude,
        lon: longitude
      };

      // Step 3: Fetch the 10-day forecast
      setLoadingMessage(`Loading 10-day forecast for ${query}...`);

      try {
        const params = new URLSearchParams({
          latitude: String(latitude),
          longitude: String(longitude),
          daily: [
            'weather_code',
            'temperature_2m_max',
            'temperature_2m_min',
            'precipitation_probability_max',
            'sunrise',
            'sunset',
            'wind_speed_10m_max'
          ].join(','),
          timezone: 'auto',
          forecast_days: '10',
          wind_speed_unit: 'ms'
        });

        const forecastResponse = await fetch(
          `https://api.open-meteo.com/v1/forecast?${params.toString()}`
        );

        const result = await forecastResponse.json();

        if (!forecastResponse.ok || !result.daily) {
          throw new Error('Forecast unavailable');
        }

        const daily = result.daily;

        setForecast(
          daily.time.map((date, index) => ({
            date,
            max: daily.temperature_2m_max[index],
            min: daily.temperature_2m_min[index],
            code: daily.weather_code[index],
            rain: daily.precipitation_probability_max[index],
            sunrise: daily.sunrise[index],
            sunset: daily.sunset[index],
            wind: daily.wind_speed_10m_max[index]
          }))
        );
      } catch {
        setForecastError('Forecast is currently unavailable.');
      }

      // Display the searched city name
setWeather({
  ...data,
  name: query.replace(/\b\w/g, (char) => char.toUpperCase())
});

    } catch (e) {
      setError(e.message || 'Connection failed. Please try again.');
    } finally {
      setLoading(false);
      setLoadingMessage('');
      searching.current = false;
    }
  };

  const details = weather ? [
    {
      title: 'Humidity',
      value: `${weather.main.humidity}%`,
      icon: 'water-outline',
      color: '#38BDF8'
    },
    {
      title: 'Wind speed',
      value: `${weather.wind.speed} m/s`,
      icon: 'speedometer-outline',
      color: '#5EEAD4'
    },
    {
      title: 'Pressure',
      value: `${weather.main.pressure} hPa`,
      icon: 'analytics-outline',
      color: '#C4B5FD'
    },
    {
      title: 'Feels like',
      value: temperature(weather.main.feels_like),
      icon: 'thermometer-outline',
      color: '#FDA4AF'
    },
    {
      title: 'Sunrise',
      value: localTime(weather.sys.sunrise),
      icon: 'sunny-outline',
      color: '#FCD34D'
    },
    {
      title: 'Sunset',
      value: localTime(weather.sys.sunset),
      icon: 'moon-outline',
      color: '#FDBA74'
    }
  ] : [];

  const selectedForecast = forecast.find(
    item => item.date === selectedDay
  );

  // Today's daily high and low temperatures
  const todayHigh = forecast[0]?.max;
  const todayLow = forecast[0]?.min;

  return (
  <View style={[styles.screen, { backgroundColor: background }]}>

    <WeatherEffects
      condition={condition}
      night={night}
    />

    <ScrollProgress progress={scrollProgress} />

    <ScrollView
      onScroll={handleScroll}
      scrollEventThrottle={16}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
        <Animated.View
          style={[
            styles.container,
            {
              opacity: entrance,
              transform: [{
                translateY: entrance.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 0]
                })
              }]
            }
          ]}
        >
          {/* Navigation */}
          <View style={styles.nav}>
            <View style={styles.brand}>
              <Ionicons
                name="partly-sunny"
                size={36}
                color="#FCD34D"
              />
              <Text style={styles.brandText}>Weather & Map</Text>
            </View>

            <View style={styles.unitSwitch}>
              {['C', 'F'].map(item => (
                <Pressable
                  key={item}
                  onPress={() => setUnit(item)}
                  style={[
                    styles.unitButton,
                    unit === item && styles.activeUnit
                  ]}
                >
                  <Text style={styles.buttonText}>°{item}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Dashboard heading */}
          <View style={styles.headingArea}>
            <Text style={[styles.heading, mobile && { fontSize: 30 }]}>
              Weather Dashboard
            </Text>

            <Text style={styles.subtitle}>
              Live weather, 10-day forecasts and interactive maps
            </Text>
          </View>

          {/* Search box */}
          <View style={styles.searchBar}>
            <Ionicons
              name="search-outline"
              size={23}
              color="#BAE6FD"
            />

            <TextInput
              style={styles.input}
              placeholder="Search city..."
              placeholderTextColor="#A9BED2"
              value={city}
              onChangeText={setCity}
              onSubmitEditing={() => getWeather()}
              returnKeyType="search"
              autoCapitalize="words"
              editable={!loading}
            />

            <Pressable
              disabled={loading}
              onPress={() => getWeather()}
              style={({ pressed }) => [
                styles.searchButton,
                pressed && styles.pressed
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Search</Text>
              )}
            </Pressable>
          </View>

          {/* Live location and weather loading animation */}
          {loading && (
            <LocationLoading message={loadingMessage} />
          )}

          {/* Error message */}
          {error ? (
            <View style={styles.errorBox}>
              <Ionicons
                name="alert-circle"
                size={22}
                color="#FCA5A5"
              />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

    
          {/* Initial empty dashboard */}
{!weather && !loading && (
  <View style={styles.emptyCard}>
    <Ionicons
      name="earth-outline"
      size={70}
      color="#7DD3FC"
    />

    <Text style={styles.sectionTitle}>
      Explore Weather Worldwide
    </Text>

    <Text style={styles.subtitle}>
      Search for any city around the world to discover
      live weather conditions, 10-day forecasts,
      and interactive maps.
    </Text>

    <View style={styles.suggestions}>
      <Ionicons
        name="globe-outline"
        size={18}
        color="#7DD3FC"
      />

      <Text style={styles.muted}>
        Global city search supported
      </Text>
    </View>
  </View>
)}

          {/* Weather dashboard */}
          {weather && !loading && (
            <Animated.View
              style={{
                opacity: hero,
                transform: [{
                  translateY: hero.interpolate({
                    inputRange: [0, 1],
                    outputRange: [18, 0]
                  })
                }]
              }}
            >
              {/* Main weather card */}
              <View style={styles.heroCard}>
                <View style={styles.heroTop}>
                  <View style={{ flex: 1 }}>
                    <View style={styles.locationRow}>
                      <Ionicons
                        name="location"
                        size={20}
                        color="#7DD3FC"
                      />

                      <Text style={styles.location}>
                        {weather.name}, {weather.sys.country}
                      </Text>
                    </View>

                    <Text style={styles.localTime}>
                      Local time: {localTime(weather.dt)}
                    </Text>

                    <Text style={[
                      styles.temperature,
                      mobile && { fontSize: 64 }
                    ]}>
                      {temperature(weather.main.temp)}
                    </Text>

                    <Text style={styles.condition}>
                      {weather.weather[0].description}
                    </Text>

                    <Text style={styles.muted}>
                      Feels like {temperature(weather.main.feels_like)}
                    </Text>
                  </View>

                  <View style={styles.heroIcon}>
                    <Ionicons
                      name={weatherIcon(condition, night)}
                      size={mobile ? 72 : 115}
                      color={condition === 'Clear' ? '#FCD34D' : '#E0F2FE'}
                    />
                  </View>
                </View>

                {/* Today's high and low */}
                <View style={styles.heroBottom}>
                  <Text style={styles.muted}>
                    ↑ High {temperature(todayHigh)}
                  </Text>

                  <Text style={styles.muted}>
                    ↓ Low {temperature(todayLow)}
                  </Text>
                </View>
              </View>

              {/* Weather details */}
              <SectionTitle
                icon="pulse-outline"
                title="Weather details"
                subtitle="Current atmospheric conditions"
              />

              <View style={styles.detailsGrid}>
                {details.map(item => (
                  <MotionCard
                    key={item.title}
                    style={[
                      styles.detailCard,
                      {
                        width: mobile
                          ? '48%'
                          : tablet
                            ? '31.5%'
                            : '31.8%'
                      }
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={27}
                      color={item.color}
                    />

                    <Text style={styles.muted}>{item.title}</Text>
                    <Text style={styles.detailValue}>{item.value}</Text>
                  </MotionCard>
                ))}
              </View>

              {/* 10-day forecast */}
              <SectionTitle
                icon="calendar-outline"
                title="10-day forecast"
                subtitle="Select a day for more details"
              />

              {forecastError ? (
                <Text style={styles.errorText}>{forecastError}</Text>
              ) : null}

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.forecastList}
              >
                {forecast.map(day => (
                  <MotionCard
                    key={day.date}
                    style={styles.forecastCard}
                    selected={selectedDay === day.date}
                    onPress={() => setSelectedDay(day.date)}
                  >
                    <Text style={styles.forecastDate}>
                      {dayName(day.date)}
                    </Text>

                    <Ionicons
                      name={weatherIcon(conditionFromCode(day.code))}
                      size={36}
                      color="#BAE6FD"
                    />

                    <Text style={styles.forecastTemp}>
                      {temperature(day.max)}
                    </Text>

                    <Text style={styles.muted}>
                      Low {temperature(day.min)}
                    </Text>

                    <Text style={styles.rainText}>
                      Rain {day.rain ?? 0}%
                    </Text>
                  </MotionCard>
                ))}
              </ScrollView>

              {selectedForecast && (
                <View style={styles.forecastDetail}>
                  <Text style={styles.sectionTitle}>
                    {dayName(selectedForecast.date)}
                  </Text>

                  <Text style={styles.subtitle}>
                    {descriptionFromCode(selectedForecast.code)}
                  </Text>

                  <Text style={styles.muted}>
                    Wind: {selectedForecast.wind} m/s
                  </Text>

                  <Text style={styles.muted}>
                    Sunrise: {forecastTime(selectedForecast.sunrise)}
                  </Text>

                  <Text style={styles.muted}>
                    Sunset: {forecastTime(selectedForecast.sunset)}
                  </Text>
                </View>
              )}

              {/* Interactive map */}
              <SectionTitle
                icon="map-outline"
                title="Interactive map"
                subtitle="View the searched location on the map"
              />

              <Pressable
                onPress={() => setShowMap(!showMap)}
                style={({ pressed }) => [
                  styles.mapButton,
                  pressed && styles.pressed
                ]}
              >
                <Ionicons
                  name={showMap ? 'close-outline' : 'map-outline'}
                  size={22}
                  color="#FFFFFF"
                />

                <Text style={styles.buttonText}>
                  {showMap ? 'Close map' : 'Open interactive map'}
                </Text>
              </Pressable>

              {showMap && (
                <View style={styles.mapContainer}>
                  <MapView
                    lat={weather.coord.lat}
                    lon={weather.coord.lon}
                  />
                </View>
              )}
            </Animated.View>
          )}

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.muted}>
              Weather Maps · OpenWeatherMap · Open-Meteo · OpenStreetMap
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const glass = {
  backgroundColor: 'rgba(255,255,255,0.09)',
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.18)',
  borderRadius: 22
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    minHeight: '100%'
  },

  scrollContent: {
    alignItems: 'center',
    paddingBottom: 30
  },

  container: {
    width: '100%',
    maxWidth: 1200,
    paddingHorizontal: 18
  },

  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.15)'
  },

  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    flexShrink: 1
  },

  brandText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800'
  },

  unitSwitch: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 30,
    backgroundColor: 'rgba(0,0,0,0.22)'
  },

  unitButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 25
  },

  activeUnit: {
    backgroundColor: '#2563EB'
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700'
  },

  headingArea: {
    marginTop: 28,
    marginBottom: 20
  },

  heading: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: -1.2
  },

  subtitle: {
    color: '#D0E2F2',
    fontSize: 16,
    lineHeight: 24,
    marginTop: 5
  },

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 9,
    paddingLeft: 15,
    borderRadius: 18,
    backgroundColor: 'rgba(9,20,39,0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    marginBottom: 20
  },

  input: {
    flex: 1,
    minWidth: 0,
    color: '#FFFFFF',
    fontSize: 16,
    paddingVertical: 12,
    outlineStyle: 'none'
  },

  searchButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 19,
    paddingVertical: 14,
    borderRadius: 12,
    minWidth: 78,
    alignItems: 'center'
  },

  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }]
  },

  // Loading animation styles
  loadingBox: {
  padding: 18,
  marginBottom: 18,
  borderRadius: 18,
  backgroundColor: 'rgba(14,165,233,0.15)',
  borderWidth: 1,
  borderColor: 'rgba(56,189,248,0.4)',
  gap: 16
},

loadingRow: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12
},

progressTrack: {
  height: 7,
  width: '100%',
  backgroundColor: 'rgba(255,255,255,0.15)',
  borderRadius: 20,
  overflow: 'hidden'
},

progressFill: {
  height: '100%',
  backgroundColor: '#38BDF8',
  borderRadius: 20
},

  loadingIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(56,189,248,0.18)',
    alignItems: 'center',
    justifyContent: 'center'
  },

  loadingTitle: {
    color: '#7DD3FC',
    fontSize: 17,
    fontWeight: '700'
  },

  loadingSubtitle: {
    color: '#C7D9EA',
    fontSize: 13,
    marginTop: 5
  },

  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(127,29,29,0.55)',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16
  },

  errorText: {
    color: '#FECACA',
    flexShrink: 1,
    fontSize: 15
  },

  emptyCard: {
    ...glass,
    alignItems: 'center',
    padding: 30,
    gap: 12,
    marginTop: 12
  },

  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8
  },

  chip: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 30,
    paddingHorizontal: 15,
    paddingVertical: 10
  },

  heroCard: {
    ...glass,
    padding: 24,
    backgroundColor: 'rgba(10,24,48,0.38)',
    overflow: 'hidden'
  },

  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },

  location: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    flexShrink: 1
  },

  localTime: {
    color: '#C5D9EA',
    fontSize: 14,
    marginTop: 6
  },

  temperature: {
    color: '#FFFFFF',
    fontSize: 88,
    fontWeight: '300',
    letterSpacing: -4,
    marginTop: 8
  },

  condition: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '600',
    textTransform: 'capitalize'
  },

  heroIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8
  },

  heroBottom: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.16)'
  },

  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 30,
    marginBottom: 16
  },

  sectionIcon: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    padding: 11,
    borderRadius: 14
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700'
  },

  muted: {
    color: '#C7D9EA',
    fontSize: 14,
    lineHeight: 21
  },

  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10
  },

  detailCard: {
    ...glass,
    padding: 17,
    gap: 8,
    minHeight: 120
  },

  detailValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700'
  },

  forecastList: {
    gap: 12,
    paddingVertical: 6,
    paddingRight: 8
  },

  forecastCard: {
    ...glass,
    width: 140,
    padding: 15,
    alignItems: 'center',
    gap: 10
  },

  selected: {
    borderColor: '#7DD3FC',
    backgroundColor: 'rgba(56,189,248,0.2)'
  },

  forecastDate: {
    color: '#E0F2FE',
    fontSize: 14,
    fontWeight: '600'
  },

  forecastTemp: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700'
  },

  rainText: {
    color: '#7DD3FC',
    fontSize: 13
  },

  forecastDetail: {
    ...glass,
    padding: 20,
    gap: 5,
    marginTop: 15
  },

  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 16
  },

  mapContainer: {
    marginTop: 16,
    borderRadius: 20,
    overflow: 'hidden'
  },

  footer: {
    marginTop: 35,
    alignItems: 'center',
    paddingVertical: 16
  }
});