import React from 'react';

import {
  View,
  Text,
  StyleSheet
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

export default function MapView({ lat, lon }) {
  return (
    <View style={styles.container}>
      <Ionicons
        name="map-outline"
        size={52}
        color="#7DD3FC"
      />

      <Text style={styles.title}>Location</Text>

      <Text style={styles.text}>
        Latitude: {Number(lat).toFixed(6)}
      </Text>

      <Text style={styles.text}>
        Longitude: {Number(lon).toFixed(6)}
      </Text>

      <Text style={styles.text}>
        Interactive map is available in the web version.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#14243B',
    borderRadius: 20,
    gap: 8
  },

  title: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700'
  },

  text: {
    color: '#C7D9EA',
    fontSize: 15,
    textAlign: 'center'
  }
});