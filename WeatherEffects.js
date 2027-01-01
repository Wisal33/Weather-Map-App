import React, { useEffect, useRef } from 'react';

import {
  View,
  Animated,
  StyleSheet,
  Easing,
  Platform
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

const nativeDriver = Platform.OS !== 'web';

export default function WeatherEffects({ condition }) {

  const movement = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const lightning = useRef(new Animated.Value(0)).current;

  const rainy = [
    'Rain',
    'Drizzle',
    'Thunderstorm'
  ].includes(condition);

  const snowy = condition === 'Snow';

  const cloudy = [
    'Clouds',
    'Mist',
    'Fog',
    'Haze'
  ].includes(condition);

  useEffect(() => {
    movement.setValue(0);
    pulse.setValue(0);
    lightning.setValue(0);

    const drift = Animated.loop(
      Animated.timing(movement, {
        toValue: 1,
        duration: 6500,
        easing: Easing.linear,
        useNativeDriver: nativeDriver
      })
    );

    const glow = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: nativeDriver
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: nativeDriver
        })
      ])
    );

    const flash = Animated.loop(
      Animated.sequence([
        Animated.delay(3500),
        Animated.timing(lightning, {
          toValue: 0.45,
          duration: 90,
          useNativeDriver: nativeDriver
        }),
        Animated.timing(lightning, {
          toValue: 0,
          duration: 150,
          useNativeDriver: nativeDriver
        }),
        Animated.timing(lightning, {
          toValue: 0.3,
          duration: 80,
          useNativeDriver: nativeDriver
        }),
        Animated.timing(lightning, {
          toValue: 0,
          duration: 250,
          useNativeDriver: nativeDriver
        })
      ])
    );

    drift.start();
    glow.start();

    if (condition === 'Thunderstorm') {
      flash.start();
    }

    return () => {
      drift.stop();
      glow.stop();
      flash.stop();
    };
  }, [condition]);

  return (
    <View pointerEvents="none" style={styles.container}>

      {/* Animated sunshine */}

      {condition === 'Clear' && (
        <>
          <Animated.View
            style={[
              styles.sun,
              {
                opacity: pulse.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.2, 0.45]
                }),
                transform: [{
                  scale: pulse.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.3]
                  })
                }]
              }
            ]}
          />

          <Animated.View
            style={[
              styles.sunGlow,
              {
                opacity: pulse.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.08, 0.2]
                }),
                transform: [{
                  scale: pulse.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.2]
                  })
                }]
              }
            ]}
          />
        </>
      )}

      {/* Moving clouds */}

      {(cloudy || rainy || snowy) &&
        Array.from({ length: 5 }).map((_, i) => (
          <Animated.View
            key={`cloud-${i}`}
            style={{
              position: 'absolute',
              top: -20 + i * 35,
              left: `${i * 22}%`,
              opacity: 0.12,
              transform: [{
                translateX: movement.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-80, 100]
                })
              }]
            }}
          >
            <Ionicons
              name="cloud"
              size={100 + i * 15}
              color="#FFFFFF"
            />
          </Animated.View>
        ))
      }

      {/* Animated rain and snow */}

      {(rainy || snowy) &&
        Array.from({ length: 35 }).map((_, i) => (
          <Animated.View
            key={`particle-${i}`}
            style={[
              snowy ? styles.snow : styles.rain,
              {
                left: `${(i * 17) % 100}%`,
                opacity: movement.interpolate({
                  inputRange: [0, 0.15, 0.8, 1],
                  outputRange: [0, 0.6, 0.6, 0]
                }),
                transform: [
                  {
                    translateY: movement.interpolate({
                      inputRange: [0, 1],
                      outputRange: [
                        -80 - i * 8,
                        380 + i * 5
                      ]
                    })
                  },
                  {
                    translateX: movement.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, snowy ? 35 : -25]
                    })
                  }
                ]
              }
            ]}
          />
        ))
      }

      {/* Thunderstorm lightning */}

      {condition === 'Thunderstorm' && (
        <Animated.View
          style={[
            styles.lightning,
            { opacity: lightning }
          ]}
        />
      )}

      {/* Mist effect */}

      {['Mist', 'Fog', 'Haze'].includes(condition) && (
        <Animated.View
          style={[
            styles.mist,
            {
              transform: [{
                translateX: movement.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-100, 100]
                })
              }]
            }
          ]}
        />
      )}

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden'
  },

  sun: {
    position: 'absolute',
    right: -40,
    top: -45,
    width: 200,
    height: 200,
    borderRadius: 150,
    backgroundColor: '#FCD34D'
  },

  sunGlow: {
    position: 'absolute',
    right: -65,
    top: -70,
    width: 260,
    height: 260,
    borderRadius: 150,
    backgroundColor: '#FDE68A'
  },

  rain: {
    position: 'absolute',
    top: 0,
    width: 2,
    height: 22,
    borderRadius: 4,
    backgroundColor: '#BAE6FD'
  },

  snow: {
    position: 'absolute',
    top: 0,
    width: 8,
    height: 8,
    borderRadius: 6,
    backgroundColor: '#FFFFFF'
  },

  lightning: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFFFF'
  },

  mist: {
    position: 'absolute',
    width: '150%',
    height: 70,
    bottom: 15,
    backgroundColor: '#FFFFFF',
    opacity: 0.12,
    borderRadius: 40
  }

});