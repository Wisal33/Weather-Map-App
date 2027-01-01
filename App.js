import React, {
  useState,
  useEffect,
  useRef
} from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Animated,
  Easing,
  Platform,
  useWindowDimensions
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import MapView from './MapView';
import WeatherEffects from './WeatherEffects';

const nativeDriver = Platform.OS !== 'web';

// Weather background colors

const themes = {
  Clear: '#1769AA',
  Clouds: '#475569',
  Rain: '#1E3A5F',
  Drizzle: '#245779',
  Snow: '#527A96',
  Thunderstorm: '#302B63',
  Mist: '#64748B',
  Default: '#174A91'
};

// Weather icons

const icons = {
  Clear: 'sunny',
  Clouds: 'cloudy',
  Rain: 'rainy',
  Drizzle: 'rainy',
  Snow: 'snow',
  Thunderstorm: 'thunderstorm',
  Mist: 'cloud'
};

// Convert Open-Meteo weather codes

function getForecastCondition(code) {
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

// Weather description

function getDescription(code) {
  if (code === 0) return 'Clear Sky';
  if (code === 1) return 'Mostly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code <= 48) return 'Foggy';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain Showers';
  if (code <= 86) return 'Snow Showers';

  return 'Thunderstorm';
}

// Animated interactive card

function AnimatedCard({
  children,
  style,
  onPress,
  selected = false
}) {
  const scale = useRef(
    new Animated.Value(1)
  ).current;

  const animate = value => {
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
        selected && styles.selectedCard,
        {
          transform: [{ scale }]
        }
      ]}
    >
      <Pressable
        onPress={onPress}
        onHoverIn={() => animate(1.04)}
        onHoverOut={() => animate(1)}
        onPressIn={() => animate(0.96)}
        onPressOut={() => animate(1)}
        style={styles.cardInner}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

export default function App() {

  // Weather states

  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [showMap, setShowMap] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [forecastError, setForecastError] = useState('');
  const [unit, setUnit] = useState('C');
  const [selectedDay, setSelectedDay] = useState(null);

  // Screen dimensions

  const { width } = useWindowDimensions();
  const mobile = width < 600;

  // Animation values

  const entrance = useRef(
    new Animated.Value(0)
  ).current;

  const floating = useRef(
    new Animated.Value(0)
  ).current;

  const mapAnimation = useRef(
    new Animated.Value(0)
  ).current;

  const headerAnimation = useRef(
    new Animated.Value(0)
  ).current;

  // NEW: Scroll progress animation

  const scrollProgress = useRef(
    new Animated.Value(0)
  ).current;

  // NEW: Calculate scroll progress

  const handleScroll = event => {

    const {
      contentOffset,
      contentSize,
      layoutMeasurement
    } = event.nativeEvent;

    const scrollableHeight =
      contentSize.height - layoutMeasurement.height;

    if (scrollableHeight <= 0) {
      scrollProgress.setValue(0);
      return;
    }

    const progress =
      contentOffset.y / scrollableHeight;

    const safeProgress = Math.max(
      0,
      Math.min(1, progress)
    );

    scrollProgress.setValue(safeProgress);
  };

  // Header animation

  useEffect(() => {

    const animation = Animated.timing(
      headerAnimation,
      {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: nativeDriver
      }
    );

    animation.start();

    return () => animation.stop();

  }, []);

  // Floating weather icon animation

  useEffect(() => {

    const animation = Animated.loop(
      Animated.sequence([

        Animated.timing(floating, {
          toValue: -12,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: nativeDriver
        }),

        Animated.timing(floating, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: nativeDriver
        })

      ])
    );

    animation.start();

    return () => animation.stop();

  }, []);

  // Dashboard entrance animation

  useEffect(() => {

    if (!weather) return;

    entrance.setValue(0);

    const animation = Animated.timing(
      entrance,
      {
        toValue: 1,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: nativeDriver
      }
    );

    animation.start();

    return () => animation.stop();

  }, [weather]);

  // Map animation

  useEffect(() => {

    if (!showMap) return;

    mapAnimation.setValue(0);

    const animation = Animated.timing(
      mapAnimation,
      {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: nativeDriver
      }
    );

    animation.start();

    return () => animation.stop();

  }, [showMap]);

  // Fetch current weather and forecast

  const getWeather = async () => {

    if (loading) return;

    if (!city.trim()) {
      setError('Please enter a city name.');
      return;
    }

    setLoading(true);
    setError('');
    setForecastError('');
    setSelectedDay(null);
    setShowMap(false);

    try {

      const key =
        process.env.EXPO_PUBLIC_WEATHER_API_KEY;

      if (!key) {
        throw new Error(
          'Weather API key not found.'
        );
      }

      const query = encodeURIComponent(
        city.trim()
      );

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${query}&appid=${key}&units=metric`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'City not found.'
        );
      }

      setWeather(data);
      setForecast([]);

      // Open-Meteo 10-day forecast

      try {

        const params = new URLSearchParams({
          latitude: String(data.coord.lat),
          longitude: String(data.coord.lon),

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

        const forecastData =
          await forecastResponse.json();

        if (
          !forecastResponse.ok ||
          !forecastData.daily
        ) {
          throw new Error(
            'Forecast unavailable.'
          );
        }

        const daily = forecastData.daily;

        const tenDayForecast = daily.time.map(
          (date, index) => ({
            date,
            max: daily.temperature_2m_max[index],
            min: daily.temperature_2m_min[index],
            code: daily.weather_code[index],
            rain: daily.precipitation_probability_max[index],
            sunrise: daily.sunrise[index],
            sunset: daily.sunset[index],
            wind: daily.wind_speed_10m_max[index]
          })
        );

        setForecast(tenDayForecast.slice(0, 10));

      } catch {

        setForecastError(
          'Forecast is currently unavailable.'
        );

      }

    } catch (e) {

      setError(
        e.message || 'Connection failed.'
      );

    } finally {

      setLoading(false);

    }
  };

  // Temperature conversion

  const temperature = value => {

    if (value == null) return '--';

    if (unit === 'F') {
      return Math.round(
        value * 9 / 5 + 32
      ) + '°F';
    }

    return Math.round(value) + '°C';
  };

  // Current city local time

  const getTime = timestamp => {

    if (!weather || timestamp == null) {
      return '--';
    }

    return new Date(
      (timestamp + weather.timezone) * 1000
    ).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'UTC'
    });
  };

  // Forecast date

  const getDay = date => {

    return new Date(
      date + 'T12:00:00Z'
    ).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC'
    });
  };

  // Forecast sunrise and sunset time

  const getForecastTime = value => {

    if (!value) return '--';

    const time = value.split('T')[1];

    if (!time) return '--';

    const [hour, minute] =
      time.split(':').map(Number);

    return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;
  };

  const condition =
    weather?.weather?.[0]?.main;

  const themeColor =
    themes[condition] || themes.Default;

  // Weather details

  const details = weather ? [

    {
      title: 'Humidity',
      value: weather.main.humidity + '%',
      icon: 'water-outline',
      color: '#38BDF8'
    },

    {
      title: 'Wind Speed',
      value: weather.wind.speed + ' m/s',
      icon: 'speedometer-outline',
      color: '#2DD4BF'
    },

    {
      title: 'Pressure',
      value: weather.main.pressure + ' hPa',
      icon: 'speedometer-outline',
      color: '#A78BFA'
    },

    {
      title: 'Sunrise',
      value: getTime(weather.sys.sunrise),
      icon: 'sunny-outline',
      color: '#FBBF24'
    },

    {
      title: 'Sunset',
      value: getTime(weather.sys.sunset),
      icon: 'moon-outline',
      color: '#FB923C'
    },

    {
      title: 'Feels Like',
      value: temperature(weather.main.feels_like),
      icon: 'thermometer-outline',
      color: '#F87171'
    }

  ] : [];

  const selectedForecast = forecast.find(
    item => item.date === selectedDay
  );

  return (

    <View style={styles.screen}>

      {/* NEW: Scroll progress track */}

      <View style={styles.progressTrack}>

        <Animated.View
          style={[
            styles.progressBar,
            {
              width: scrollProgress.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
                extrapolate: 'clamp'
              })
            }
          ]}
        />

      </View>

      <ScrollView
        style={styles.page}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingBottom: 35
        }}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >

        {/* Navigation */}

        <View style={styles.nav}>

          <View style={styles.brand}>

            <Ionicons
              name="partly-sunny"
              size={38}
              color="#FCD34D"
            />

            <Text style={styles.brandText}>
              Weather & Map
            </Text>

          </View>

          <View style={styles.unitSwitch}>

            {['C', 'F'].map(item => (

              <Pressable
                key={item}
                onPress={() => setUnit(item)}
                style={({ pressed }) => [
                  styles.unitButton,
                  unit === item && styles.activeUnit,
                  pressed && styles.pressed
                ]}
              >

                <Text style={styles.buttonText}>
                  °{item}
                </Text>

              </Pressable>

            ))}

          </View>

        </View>

        <View style={styles.content}>

          {/* Animated heading */}

          <Animated.View
            style={{
              opacity: headerAnimation,
              transform: [{
                translateY: headerAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [25, 0]
                })
              }]
            }}
          >

            <Text
              style={[
                styles.heading,
                mobile && { fontSize: 28 }
              ]}
            >
              Weather Dashboard
            </Text>

            <Text style={styles.subtitle}>
              Live weather, 10-day forecasts and interactive maps
            </Text>

          </Animated.View>

          {/* Search bar */}

          <View style={styles.searchBar}>

            <Ionicons
              name="search"
              size={24}
              color="#94A3B8"
            />

            <TextInput
              style={styles.input}
              placeholder="Search for a city..."
              placeholderTextColor="#94A3B8"
              value={city}
              onChangeText={setCity}
              onSubmitEditing={getWeather}
              returnKeyType="search"
            />

            <Pressable
              onPress={getWeather}
              disabled={loading}
              style={({ pressed, hovered }) => [
                styles.searchButton,
                hovered && styles.hover,
                pressed && styles.pressed
              ]}
            >

              {loading ? (

                <ActivityIndicator color="#FFFFFF" />

              ) : (

                <Text style={styles.buttonText}>
                  Search
                </Text>

              )}

            </Pressable>

          </View>

          {/* Error message */}

          {error !== '' && (

            <View style={styles.errorBox}>

              <Ionicons
                name="alert-circle"
                size={22}
                color="#FCA5A5"
              />

              <Text style={styles.errorText}>
                {error}
              </Text>

            </View>

          )}

          {/* Loading */}

          {loading && (

            <View style={styles.loading}>

              <ActivityIndicator
                size="large"
                color="#60A5FA"
              />

              <Text style={styles.subtitle}>
                Fetching live weather and forecast...
              </Text>

            </View>

          )}

          {/* Weather dashboard */}

          {weather && !loading && (

            <Animated.View
              style={{
                opacity: entrance,
                transform: [{
                  translateY: entrance.interpolate({
                    inputRange: [0, 1],
                    outputRange: [35, 0]
                  })
                }]
              }}
            >

              {/* Current weather */}

              <View
                style={[
                  styles.mainCard,
                  { backgroundColor: themeColor }
                ]}
              >

                <WeatherEffects condition={condition} />

                <View style={styles.location}>

                  <Ionicons
                    name="location"
                    size={24}
                    color="#FFFFFF"
                  />

                  <Text style={styles.cityName}>
                    {weather.name}, {weather.sys.country}
                  </Text>

                </View>

                <View style={styles.weatherRow}>

                  <View style={{ flex: 1 }}>

                    <Text
                      style={[
                        styles.temp,
                        {
                          fontSize: mobile ? 48 : 76
                        }
                      ]}
                    >
                      {temperature(weather.main.temp)}
                    </Text>

                    <Text style={styles.description}>
                      {weather.weather[0].description}
                    </Text>

                    <Text style={styles.feels}>
                      Feels like {temperature(weather.main.feels_like)}
                    </Text>

                  </View>

                  <Animated.View
                    style={{
                      transform: [
                        { translateY: floating }
                      ]
                    }}
                  >

                    <Ionicons
                      name={icons[condition] || 'partly-sunny'}
                      size={mobile ? 75 : 125}
                      color="#FDE68A"
                    />

                  </Animated.View>

                </View>

                <View style={styles.highLow}>

                  <Text style={styles.feels}>
                    ↑ High {temperature(weather.main.temp_max)}
                  </Text>

                  <Text style={styles.feels}>
                    ↓ Low {temperature(weather.main.temp_min)}
                  </Text>

                </View>

              </View>

              {/* Weather details */}

              <Text style={styles.sectionTitle}>
                Weather Details
              </Text>

              <View style={styles.details}>

                {details.map(item => (

                  <AnimatedCard
                    key={item.title}
                    style={styles.detailCard}
                  >

                    <Ionicons
                      name={item.icon}
                      size={32}
                      color={item.color}
                    />

                    <Text style={styles.detailLabel}>
                      {item.title}
                    </Text>

                    <Text style={styles.detailValue}>
                      {item.value}
                    </Text>

                  </AnimatedCard>

                ))}

              </View>

              {/* 10-day forecast */}

              <Text style={styles.sectionTitle}>
                10-Day Weather Forecast
              </Text>

              <Text style={styles.subtitle}>
                Select any day to explore its weather details.
              </Text>

              {forecastError !== '' && (

                <Text style={styles.errorText}>
                  {forecastError}
                </Text>

              )}

              <View style={styles.forecastRow}>

                {forecast.map((item, index) => (

                  <AnimatedCard
                    key={item.date}
                    style={styles.forecastCard}
                    selected={selectedDay === item.date}
                    onPress={() =>
                      setSelectedDay(
                        selectedDay === item.date
                          ? null
                          : item.date
                      )
                    }
                  >

                    <Text style={styles.detailLabel}>
                      {index === 0
                        ? 'Today'
                        : getDay(item.date)}
                    </Text>

                    <Ionicons
                      name={
                        icons[getForecastCondition(item.code)]
                        || 'partly-sunny'
                      }
                      size={44}
                      color="#FDE68A"
                    />

                    <Text style={styles.forecastTemp}>
                      {temperature(item.max)}
                    </Text>

                    <Text style={styles.feels}>
                      Low {temperature(item.min)}
                    </Text>

                    <Text style={styles.forecastDescription}>
                      {getDescription(item.code)}
                    </Text>

                    <View style={styles.rainRow}>

                      <Ionicons
                        name="water-outline"
                        size={16}
                        color="#38BDF8"
                      />

                      <Text style={styles.rainText}>
                        {item.rain ?? 0}%
                      </Text>

                    </View>

                    <Ionicons
                      name={
                        selectedDay === item.date
                          ? 'chevron-up'
                          : 'chevron-down'
                      }
                      size={18}
                      color="#94A3B8"
                    />

                  </AnimatedCard>

                ))}

              </View>

              {/* Expanded forecast details */}

              {selectedForecast && (

                <View style={styles.expandedCard}>

                  <Text style={styles.cityName}>
                    {getDay(selectedForecast.date)} Details
                  </Text>

                  <Text style={styles.feels}>
                    Condition: {getDescription(selectedForecast.code)}
                  </Text>

                  <Text style={styles.feels}>
                    High: {temperature(selectedForecast.max)}
                  </Text>

                  <Text style={styles.feels}>
                    Low: {temperature(selectedForecast.min)}
                  </Text>

                  <Text style={styles.feels}>
                    Rain probability: {selectedForecast.rain ?? 0}%
                  </Text>

                  <Text style={styles.feels}>
                    Maximum wind: {selectedForecast.wind ?? '--'} m/s
                  </Text>

                  <Text style={styles.feels}>
                    Sunrise: {getForecastTime(selectedForecast.sunrise)}
                  </Text>

                  <Text style={styles.feels}>
                    Sunset: {getForecastTime(selectedForecast.sunset)}
                  </Text>

                  <Pressable
                    onPress={() => setSelectedDay(null)}
                    style={styles.closeButton}
                  >

                    <Text style={styles.buttonText}>
                      Close Details
                    </Text>

                  </Pressable>

                </View>

              )}

              {/* Interactive map */}

              <Text style={styles.sectionTitle}>
                Location Map
              </Text>

              <Pressable
                onPress={() => setShowMap(!showMap)}
                style={({ hovered, pressed }) => [
                  styles.mapButton,
                  hovered && styles.hover,
                  pressed && styles.pressed
                ]}
              >

                <Ionicons
                  name="map-outline"
                  size={24}
                  color="#FFFFFF"
                />

                <Text style={styles.buttonText}>
                  {showMap ? 'Hide Map' : 'Explore Map'}
                </Text>

              </Pressable>

              {showMap && (

                <Animated.View
                  style={[
                    styles.mapContainer,
                    {
                      opacity: mapAnimation,
                      transform: [{
                        scale: mapAnimation.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.95, 1]
                        })
                      }]
                    }
                  ]}
                >

                  <MapView
                    lat={weather.coord.lat}
                    lon={weather.coord.lon}
                  />

                </Animated.View>

              )}

            </Animated.View>

          )}

          {/* Footer */}

          <Text style={styles.footer}>
            Weather Maps | OpenWeather · Open-Meteo · OpenStreetMap
          </Text>

        </View>

      </ScrollView>

    </View>
  );
}

// Styles

const styles = StyleSheet.create({

  screen: {
    flex: 1,
    backgroundColor: '#0B1220'
  },

  // NEW: Progress bar styles

  progressTrack: {
    height: 5,
    width: '100%',
    backgroundColor: '#1E293B',
    zIndex: 999
  },

  progressBar: {
    height: '100%',
    backgroundColor: '#38BDF8',
    borderRadius: 5
  },

  page: {
    flex: 1,
    backgroundColor: '#0B1220'
  },

  nav: {
    backgroundColor: '#111C30',
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#334155'
  },

  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },

  brandText: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#FFFFFF'
  },

  unitSwitch: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 30,
    padding: 4
  },

  unitButton: {
    padding: 9,
    paddingHorizontal: 13,
    borderRadius: 25
  },

  activeUnit: {
    backgroundColor: '#2563EB'
  },

  content: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    padding: 20
  },

  heading: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 10
  },

  subtitle: {
    fontSize: 16,
    color: '#94A3B8',
    marginTop: 8,
    marginBottom: 20
  },

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 18,
    padding: 10,
    paddingLeft: 16,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 20
  },

  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    padding: 10
  },

  searchButton: {
    backgroundColor: '#2563EB',
    padding: 14,
    paddingHorizontal: 18,
    borderRadius: 12
  },

  hover: {
    backgroundColor: '#3B82F6',
    transform: [{ scale: 1.03 }]
  },

  pressed: {
    transform: [{ scale: 0.95 }],
    opacity: 0.85
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold'
  },

  mainCard: {
    padding: 28,
    borderRadius: 25,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#FFFFFF33',
    marginTop: 10,
    elevation: 8,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 15
  },

  location: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },

  cityName: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#FFFFFF'
  },

  weatherRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20
  },

  temp: {
    fontWeight: 'bold',
    color: '#FFFFFF'
  },

  description: {
    fontSize: 23,
    color: '#FFFFFF',
    textTransform: 'capitalize'
  },

  feels: {
    color: '#E2E8F0',
    fontSize: 16,
    marginTop: 8
  },

  highLow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20
  },

  sectionTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 30,
    marginBottom: 15
  },

  details: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },

  detailCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    flexGrow: 1,
    flexBasis: 140,
    borderWidth: 1,
    borderColor: '#334155'
  },

  cardInner: {
    padding: 18
  },

  detailLabel: {
    color: '#94A3B8',
    fontSize: 15,
    marginTop: 8
  },

  detailValue: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 6
  },

  forecastRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },

  forecastCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    flexGrow: 1,
    flexBasis: 145,
    borderWidth: 1,
    borderColor: '#334155'
  },

  selectedCard: {
    backgroundColor: '#1E3A5F',
    borderColor: '#60A5FA'
  },

  forecastTemp: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 6
  },

  forecastDescription: {
    color: '#CBD5E1',
    fontSize: 14,
    marginTop: 5
  },

  rainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8
  },

  rainText: {
    color: '#38BDF8',
    fontSize: 15
  },

  expandedCard: {
    backgroundColor: '#17263C',
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#3B82F6',
    marginTop: 15
  },

  closeButton: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    padding: 12,
    alignSelf: 'flex-start',
    marginTop: 15
  },

  mapButton: {
    backgroundColor: '#2563EB',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    padding: 16,
    borderRadius: 15
  },

  mapContainer: {
    marginTop: 16,
    borderRadius: 20,
    overflow: 'hidden'
  },

  errorBox: {
    backgroundColor: '#451A1A',
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },

  errorText: {
    color: '#FCA5A5',
    fontSize: 16,
    flex: 1
  },

  loading: {
    padding: 30,
    alignItems: 'center'
  },

  footer: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: 35,
    fontSize: 13
  }

});