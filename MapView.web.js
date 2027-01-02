import React, { useEffect, useRef, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator
} from 'react-native';

import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const locationIcon = L.divIcon({
  className: 'weather-location-marker',
  html: `
    <svg width="42" height="52" viewBox="0 0 40 50">
      <path
        d="M20 1 C9 1 2 9 2 19
           C2 31 20 49 20 49
           C20 49 38 31 38 19
           C38 9 31 1 20 1Z"
        fill="#EF4444"
        stroke="#991B1B"
        stroke-width="1.5"
      />
      <circle cx="20" cy="18" r="7" fill="white"/>
    </svg>
  `,
  iconSize: [42, 52],
  iconAnchor: [21, 51],
  popupAnchor: [0, -48]
});

export default function MapView({ lat, lon }) {
  const container = useRef(null);
  const map = useRef(null);
  const marker = useRef(null);
  const lastSearch = useRef(0);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState(null);

  const moveMarker = (latitude, longitude, name, zoom = 15) => {
    if (!map.current) return;

    const position = [latitude, longitude];

    if (marker.current) {
      marker.current.setLatLng(position);
    } else {
      marker.current = L.marker(position, {
        icon: locationIcon
      }).addTo(map.current);
    }

    const popup = document.createElement('span');
    popup.textContent = name;

    marker.current.bindPopup(popup);

    setSelected({
      latitude,
      longitude,
      name
    });

    map.current.flyTo(position, zoom, {
      duration: 1.2
    });
  };

  useEffect(() => {
    if (!container.current) return;

    const instance = L.map(container.current, {
      scrollWheelZoom: false
    }).setView([lat, lon], 13);

    map.current = instance;

    L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }
    ).addTo(instance);

    moveMarker(lat, lon, 'Weather location', 13);

    instance.on('click', event => {
      moveMarker(
        event.latlng.lat,
        event.latlng.lng,
        'Selected location',
        instance.getZoom()
      );

      setResults([]);
      setMessage('');
    });

    const resizeTimer = setTimeout(() => {
      instance.invalidateSize();
    }, 250);

    return () => {
      clearTimeout(resizeTimer);
      instance.remove();
      map.current = null;
      marker.current = null;
    };
  }, [lat, lon]);

  const searchLocation = async () => {
    if (!query.trim() || loading) return;

    if (Date.now() - lastSearch.current < 1100) {
      setMessage('Please wait a second before searching again.');
      return;
    }

    lastSearch.current = Date.now();

    setLoading(true);
    setMessage('');
    setResults([]);

    try {
      const response = await fetch(
        'https://nominatim.openstreetmap.org/search' +
        `?q=${encodeURIComponent(query.trim())}` +
        '&format=jsonv2&limit=5'
      );

      if (!response.ok) {
        throw new Error('Search unavailable');
      }

      const data = await response.json();

      setResults(data);

      if (!data.length) {
        setMessage('No matching locations found.');
      }
    } catch {
      setMessage('Unable to search. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectLocation = place => {
    moveMarker(
      Number(place.lat),
      Number(place.lon),
      place.display_name
    );

    setQuery(place.display_name);
    setResults([]);
    setMessage('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Explore locations</Text>

      <Text style={styles.subtitle}>
        Search for a place or tap the map to move the marker.
      </Text>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Search a specific place..."
          placeholderTextColor="#94A3B8"
          value={query}
          onChangeText={value => {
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
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Search</Text>
          )}
        </Pressable>
      </View>

      {message ? (
        <Text style={styles.message}>{message}</Text>
      ) : null}

      {results.map(place => (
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

      <View style={styles.mapFrame}>
        <div
          ref={container}
          style={{
            width: '100%',
            height: '100%',
            zIndex: 0
          }}
        />
      </View>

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
    backgroundColor: '#14243B',
    padding: 16,
    borderRadius: 20
  },

  heading: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '700'
  },

  subtitle: {
    color: '#C1D5E8',
    fontSize: 14,
    marginTop: 5,
    marginBottom: 14
  },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12
  },

  input: {
    flex: 1,
    minWidth: 0,
    backgroundColor: '#0B1220',
    color: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    fontSize: 15
  },

  button: {
    backgroundColor: '#2563EB',
    padding: 14,
    borderRadius: 12
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700'
  },

  result: {
    padding: 12,
    backgroundColor: '#334155',
    borderRadius: 10,
    marginBottom: 7
  },

  resultText: {
    color: '#FFFFFF',
    fontSize: 15
  },

  mapFrame: {
    height: 420,
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#CBD5E1'
  },

  info: {
    marginTop: 12
  },

  coordinates: {
    color: '#94A3B8',
    marginTop: 5
  },

  message: {
    color: '#FCD34D',
    marginBottom: 10
  }
});