import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const locationIcon = L.divIcon({
  className: 'custom-location-marker',
  html: `
    <svg width="42" height="52" viewBox="0 0 40 50">
      <path
        d="M20 1 C9.5 1 2 9 2 19
           C2 31 20 49 20 49
           C20 49 38 31 38 19
           C38 9 30.5 1 20 1Z"
        fill="#EA4335"
        stroke="#C5221F"
        stroke-width="1.5"
      />
      <circle cx="20" cy="18" r="7" fill="white"/>
    </svg>
  `,
  iconSize: [42, 52],
  iconAnchor: [21, 51],
  popupAnchor: [0, -50]
});

export default function MapView({ lat, lon }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);
  const lastSearch = useRef(0);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Move the marker to the selected coordinates
  const moveMarker = (latitude, longitude, name, zoom = 17) => {
    const map = mapInstance.current;
    if (!map) return;

    const position = [latitude, longitude];

    if (markerRef.current) {
      markerRef.current.setLatLng(position);
    } else {
      markerRef.current = L.marker(position, {
        icon: locationIcon
      }).addTo(map);
    }

    const popup = document.createElement('span');
    popup.textContent = name;
    markerRef.current.bindPopup(popup);

    setSelected({ latitude, longitude, name });
    map.flyTo(position, zoom, { duration: 1.2 });
  };

  // Initialize the map
  useEffect(() => {
    const map = L.map(mapRef.current)
      .setView([lat, lon], 13);

    mapInstance.current = map;

    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }
    ).addTo(map);

    moveMarker(lat, lon, 'Weather location', 13);

    // Select an exact point by clicking the map
    map.on('click', (event) => {
      const { lat, lng } = event.latlng;

      moveMarker(lat, lng, 'Selected location', map.getZoom());
      setResults([]);
      setMessage('');
    });

    return () => {
      map.remove();
      mapInstance.current = null;
      markerRef.current = null;
    };
  }, [lat, lon]);

  // Search for a specific place
  const searchLocation = async () => {
    if (!query.trim() || loading) return;

    if (Date.now() - lastSearch.current < 1000) {
      setMessage('Please wait a second before searching again.');
      return;
    }

    lastSearch.current = Date.now();
    setLoading(true);
    setResults([]);
    setMessage('');

    try {
      const url =
        'https://nominatim.openstreetmap.org/search' +
        `?q=${encodeURIComponent(query.trim())}` +
        '&format=jsonv2&limit=5';

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('Search unavailable');
      }

      const data = await response.json();

      setResults(data);

      if (data.length === 0) {
        setMessage('No matching locations found.');
      }
    } catch (error) {
      setMessage('Unable to search. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Select a search result
  const selectLocation = (place) => {
    const latitude = Number(place.lat);
    const longitude = Number(place.lon);

    moveMarker(latitude, longitude, place.display_name);

    setQuery(place.display_name);
    setResults([]);
    setMessage('');
  };

  return (
    <View style={styles.container}>

      <Text style={styles.heading}>Explore Locations</Text>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Search a specific place..."
          placeholderTextColor="#94A3B8"
          value={query}
          onChangeText={(value) => {
            setQuery(value);
            setResults([]);
          }}
          onSubmitEditing={searchLocation}
        />

        <Pressable
          style={styles.button}
          onPress={searchLocation}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Searching...' : 'Search'}
          </Text>
        </Pressable>
      </View>

      {message !== '' && (
        <Text style={styles.message}>{message}</Text>
      )}

      {results.map((place) => (
        <Pressable
          key={place.place_id}
          style={styles.result}
          onPress={() => selectLocation(place)}
        >
          <Text style={styles.resultText}>
            📍 {place.display_name}
          </Text>
        </Pressable>
      ))}

      <View
        style={styles.map}
        ref={mapRef}
      />

      {selected && (
        <View style={styles.info}>
          <Text style={styles.resultText}>
            📍 {selected.name}
          </Text>

          <Text style={styles.coordinates}>
            Latitude: {selected.latitude.toFixed(6)}
            {'\n'}
            Longitude: {selected.longitude.toFixed(6)}
          </Text>
        </View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#1E293B',
    padding: 16,
    borderRadius: 18
  },

  heading: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 14
  },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12
  },

  input: {
    flex: 1,
    minWidth: 0,
    backgroundColor: '#0B1220',
    color: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    fontSize: 16
  },

  button: {
    backgroundColor: '#2563EB',
    padding: 14,
    borderRadius: 10
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold'
  },

  result: {
    padding: 12,
    backgroundColor: '#334155',
    borderRadius: 8,
    marginBottom: 6
  },

  resultText: {
    color: '#FFFFFF',
    fontSize: 15
  },

  map: {
    height: 450,
    width: '100%',
    borderRadius: 14
  },

  info: {
    marginTop: 14
  },

  coordinates: {
    color: '#94A3B8',
    marginTop: 6
  },

  message: {
    color: '#FBBF24',
    marginBottom: 10
  }
});