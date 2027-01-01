# 🌦️ Weather & Map Application

A modern, interactive, and animated weather application built with React Native and Expo. The application provides real-time weather information, 10-day weather forecasts, interactive location maps, and dynamic weather animations through multiple weather APIs.

Designed with a professional, responsive, and user-friendly interface, the application supports both web and mobile platforms.

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Live Demo](#-live-demo)
- [Technologies Used](#-technologies-used)
- [API Integration](#-api-integration)
- [Project Structure](#-project-structure)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Running the Application](#-running-the-application)
- [Weather Forecast](#-weather-forecast)
- [Interactive Map](#-interactive-map)
- [Animations and User Interactions](#-animations-and-user-interactions)
- [Deployment on Netlify](#-deployment-on-netlify)
- [Future Improvements](#-future-improvements)
- [Contributing](#-contributing)
- [License](#-license)
- [Author](#-author)

---

## 🌍 Overview

Weather & Map Application is a cross-platform weather dashboard that allows users to explore current weather conditions and upcoming weather forecasts for different cities around the world.

The application combines real-time weather data, interactive maps, dynamic visual effects, and responsive design to provide an engaging user experience.

The project integrates OpenWeatherMap, Open-Meteo, and OpenStreetMap to deliver weather information and geographic visualization.

---

## ✨ Features

### 🌡️ Real-Time Weather

- Search for cities around the world.
- View current temperature.
- View weather conditions and descriptions.
- Display minimum and maximum temperatures.
- Display feels-like temperature.
- View humidity levels.
- View wind speed.
- View atmospheric pressure.
- Display sunrise and sunset times.

### 📅 10-Day Weather Forecast

- View weather forecasts for the next 10 days.
- Display daily maximum and minimum temperatures.
- Display daily weather conditions.
- Show precipitation probability.
- Interactive forecast cards.
- Select individual days to explore forecast details.
- Weather-specific forecast icons.

### 🗺️ Interactive Location Map

- Display searched locations on an interactive map.
- Location markers using geographic coordinates.
- OpenStreetMap integration.
- Interactive map navigation.
- Show and hide the location map.
- Animated map appearance.

### 🎨 Dynamic Weather Themes

The application changes its visual appearance according to current weather conditions.

Supported conditions include:

- ☀️ Clear
- ☁️ Clouds
- 🌧️ Rain
- 🌦️ Drizzle
- ❄️ Snow
- ⛈️ Thunderstorm
- 🌫️ Mist

### 🚀 Professional Animations

- Animated weather icons.
- Floating weather effects.
- Weather-specific background animations.
- Rain particle animations.
- Snowfall animations.
- Moving cloud effects.
- Glowing sun effects.
- Smooth dashboard entrance transitions.
- Animated map transitions.
- Scroll progress indicator.
- Interactive button effects.
- Card hover and selection effects.

### 🌐 Additional Features

- Celsius and Fahrenheit temperature conversion.
- Responsive web and mobile layouts.
- Loading indicators.
- Error handling.
- Modern dark-themed dashboard.
- Cross-platform compatibility.
- Environment-based API configuration.

---

## 🔗 Live Demo

The application is designed for deployment using Netlify.

**Live Application:** Coming soon.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|------------|---------|
| React Native | Cross-platform application development |
| React | Component-based user interface |
| Expo | Development and application tooling |
| JavaScript | Application programming language |
| React Native Web | Web platform support |
| Animated API | Interactive animations and transitions |
| Ionicons | Weather and interface icons |
| OpenWeatherMap API | Current weather information |
| Open-Meteo API | 10-day weather forecasts |
| OpenStreetMap | Interactive geographic maps |
| Git | Version control |
| GitHub | Source code hosting |
| Netlify | Web application deployment |

---

## 🌐 API Integration

### 1. OpenWeatherMap API

OpenWeatherMap provides real-time weather information for searched cities.

**Data retrieved:**

- Current temperature
- Feels-like temperature
- Weather description
- Humidity
- Wind speed
- Atmospheric pressure
- Sunrise and sunset
- Geographic coordinates
- Country information

**Official Website:**

https://openweathermap.org/

**API Documentation:**

https://openweathermap.org/api

**Current Weather Endpoint:**

```text
https://api.openweathermap.org/data/2.5/weather
```

### 2. Open-Meteo API

Open-Meteo provides the 10-day daily weather forecast.

**Data retrieved:**

- Forecast dates
- Daily maximum temperature
- Daily minimum temperature
- Weather codes
- Maximum precipitation probability

**Official Website:**

https://open-meteo.com/

**API Documentation:**

https://open-meteo.com/en/docs

**Forecast Endpoint:**

```text
https://api.open-meteo.com/v1/forecast
```

The forecast API uses the geographic coordinates returned by OpenWeatherMap to retrieve location-specific forecasts.

### 3. OpenStreetMap

OpenStreetMap provides geographic map data for the interactive location map.

**Official Website:**

https://www.openstreetmap.org/

**Map Features:**

- Geographic location display
- Location markers
- Map navigation
- Zoom controls
- Interactive map viewing

---

## 📂 Project Structure

```text
Weather_Map_App/
│
├── assets/
│   ├── android-icon-background.png
│   ├── android-icon-foreground.png
│   ├── android-icon-monochrome.png
│   ├── favicon.png
│   ├── icon.png
│   └── splash-icon.png
│
├── App.js
├── MapView.js
├── WeatherEffects.js
├── index.js
├── app.json
├── package.json
├── package-lock.json
├── .env
├── .gitignore
├── LICENSE
└── README.md
```

### Main Files

| File | Description |
|------|-------------|
| `App.js` | Main application interface, weather API integration, forecast, and dashboard logic |
| `MapView.js` | Interactive location map component |
| `WeatherEffects.js` | Dynamic weather animation effects |
| `index.js` | Application entry point |
| `app.json` | Expo application configuration |
| `package.json` | Project dependencies and scripts |
| `.env` | Local environment variables |
| `.gitignore` | Excludes unnecessary and sensitive files from Git |
| `assets/` | Application icons and visual resources |

---

## ⚙️ Installation

### Prerequisites

Before running the project, make sure you have the following installed:

- Node.js
- npm
- Git
- Visual Studio Code
- Expo Go (optional, for mobile testing)

### Step 1: Clone the Repository

```bash
git clone https://github.com/Wisal33/Weather-Map-App.git
```

### Step 2: Open the Project Folder

```bash
cd Weather-Map-App
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Configure the Weather API

Create a `.env` file in the root directory of the project.

Add your OpenWeatherMap API key:

```env
EXPO_PUBLIC_WEATHER_API_KEY=your_api_key_here
```

Replace `your_api_key_here` with your actual API key.

### Step 5: Start the Application

```bash
npx expo start
```

---

## 🔑 Environment Variables

The application uses environment variables for weather API configuration.

| Variable | Description | Required |
|----------|-------------|----------|
| `EXPO_PUBLIC_WEATHER_API_KEY` | OpenWeatherMap API key | Yes |

### Generate an API Key

1. Visit https://openweathermap.org/.
2. Create an account or sign in.
3. Navigate to the API Keys section.
4. Generate or copy your API key.
5. Add the key to your local `.env` file.
6. Restart the Expo development server.

### Example `.env`

```env
EXPO_PUBLIC_WEATHER_API_KEY=your_api_key_here
```

### Important

Do not commit your `.env` file to GitHub.

Make sure your `.gitignore` includes:

```gitignore
.env
.env.*
node_modules/
.expo/
dist/
```

Expo variables prefixed with `EXPO_PUBLIC_` are included in the client application bundle. For production applications requiring private API credentials, use a backend or serverless proxy and restrict API key usage where supported.

---

## ▶️ Running the Application

### Run on Web

```bash
npx expo start --web
```

### Run with Cache Cleared

```bash
npx expo start --web --clear
```

### Run on Android

```bash
npx expo start --android
```

### Run on iOS

```bash
npx expo start --ios
```

### Run Using Expo Go

```bash
npx expo start
```

Scan the QR code using the Expo Go application on a supported mobile device.

---

## 📅 Weather Forecast

The application uses Open-Meteo to retrieve a 10-day weather forecast based on the selected city's latitude and longitude.

### Forecast Information

Each forecast card displays:

- Day and date
- Weather condition
- Weather icon
- Maximum temperature
- Minimum temperature
- Precipitation probability

### Interactive Forecast

Users can select individual forecast cards to explore additional daily weather information.

### Forecast Data Flow

```text
User Searches for a City
          │
          ▼
OpenWeatherMap API
          │
          ▼
Current Weather + Coordinates
          │
          ▼
Open-Meteo Forecast API
          │
          ▼
10-Day Weather Forecast
          │
          ▼
Interactive Forecast Dashboard
```

---

## 🗺️ Interactive Map

The map component uses OpenStreetMap to display the searched location.

### Map Capabilities

- Location-based map display.
- Latitude and longitude integration.
- Interactive location marker.
- Map zooming and navigation.
- Show and hide map functionality.
- Smooth map entrance animation.

The map is displayed using the geographic coordinates returned by the weather API.

---

## 🎬 Animations and User Interactions

The application uses the React Native Animated API to create smooth and engaging visual experiences.

### Weather Animations

| Weather Condition | Visual Effect |
|-------------------|---------------|
| Clear | Animated sun glow |
| Clouds | Moving clouds |
| Rain | Falling rain particles |
| Drizzle | Rain effects |
| Snow | Animated snowfall |
| Thunderstorm | Storm-themed rain effects |
| Mist | Cloud and atmospheric effects |

### Interface Animations

- Floating weather icons.
- Smooth fade-in transitions.
- Dashboard slide-in effects.
- Animated map appearance.
- Button press feedback.
- Hover effects.
- Forecast card selection.
- Scroll progress indicator.
- Interactive weather detail cards.

### User Interactions

- Search for a city.
- Switch between Celsius and Fahrenheit.
- Select forecast days.
- Expand forecast details.
- Explore the location map.
- Navigate and zoom the map.
- Interact with weather cards.

---

## 🚀 Deployment on Netlify

The application can be deployed as a static web application using Netlify.

### Step 1: Generate the Web Build

Run the following command inside the project directory:

```bash
npx expo export --platform web
```

This generates the production web build inside the `dist` directory.

### Step 2: Push the Project to GitHub

```bash
git add .
git commit -m "Update weather application"
git push origin main
```

### Step 3: Connect GitHub to Netlify

1. Visit https://www.netlify.com/.
2. Sign in to your Netlify account.
3. Select **Add new site**.
4. Select **Import an existing project**.
5. Connect your GitHub account.
6. Select the `Weather-Map-App` repository.

### Step 4: Configure Build Settings

Use the following settings:

| Setting | Value |
|---------|-------|
| Framework | Expo / React Native Web |
| Build Command | `npx expo export --platform web` |
| Publish Directory | `dist` |
| Production Branch | `main` |

### Step 5: Configure Environment Variables

In Netlify, navigate to:

**Site configuration → Environment variables**

Add the following variable:

```env
EXPO_PUBLIC_WEATHER_API_KEY=your_api_key_here
```

### Step 6: Deploy

Click **Deploy** and wait for the build process to complete.

Netlify will generate a public URL for the application.

### Automatic Deployment

After connecting the GitHub repository, Netlify can automatically rebuild and deploy the application whenever new changes are pushed to the main branch.

---

## 🔒 Security and API Configuration

- API keys should not be committed to GitHub.
- Local environment variables are stored in `.env`.
- Sensitive local files are excluded through `.gitignore`.
- Production environment variables are configured through Netlify.
- Client-side API keys should be treated as publicly accessible.
- A backend proxy can be introduced for stronger API key protection.

---

## 🔮 Future Improvements

The following features are planned for future development:

- [ ] Automatic current location detection.
- [ ] City search autocomplete.
- [ ] Hourly weather forecast.
- [ ] Weather search history.
- [ ] Favorite cities.
- [ ] Weather alerts and notifications.
- [ ] Air quality index.
- [ ] UV index.
- [ ] Advanced wind direction visualization.
- [ ] Interactive weather charts.
- [ ] Weather radar layers.
- [ ] Light and dark theme switching.
- [ ] Offline weather caching.
- [ ] Progressive Web App (PWA) support.
- [ ] Improved mobile application experience.
- [ ] Backend API proxy for credential protection.

---

## 🧪 Troubleshooting

### Weather API Key Not Found

Make sure the `.env` file exists in the project root and contains:

```env
EXPO_PUBLIC_WEATHER_API_KEY=your_api_key_here
```

Restart the development server:

```bash
npx expo start --web --clear
```

### City Not Found

- Check the city spelling.
- Try adding the country code.
- Check your internet connection.

### Missing Web Dependencies

Install the required Expo web dependencies:

```bash
npx expo install react-dom react-native-web
```

### Dependency Installation Error

```bash
npm install
```

### Forecast Unavailable

- Check your internet connection.
- Verify that the weather API is responding.
- Check the Open-Meteo API availability.

### Map Not Loading

- Check the internet connection.
- Verify the location coordinates.
- Ensure the map component is correctly configured.

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

### How to Contribute

1. Fork the repository.
2. Create a new feature branch.
3. Make your changes.
4. Commit your changes.
5. Push your branch.
6. Open a Pull Request.

```bash
git checkout -b feature/new-feature
git add .
git commit -m "Add new feature"
git push origin feature/new-feature
```

---

## 📄 License

This project is distributed under the terms of the included LICENSE file.

Please refer to the [LICENSE](LICENSE) file for more information.

---

[Wisal33](https://github.com/Wisal33)

### Project Repository

[Weather & Map Application](https://github.com/Wisal33/Weather-Map-App)

---

## 🙏 Acknowledgements

Special thanks to the following platforms and open-source communities:

- [React Native](https://reactnative.dev/)
- [Expo](https://expo.dev/)
- [OpenWeatherMap](https://openweathermap.org/)
- [Open-Meteo](https://open-meteo.com/)
- [OpenStreetMap](https://www.openstreetmap.org/)
- [GitHub](https://github.com/)
- [Netlify](https://www.netlify.com/)

<p align="center">
  Weather & Map Application
</p>