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

function Particle({ index, snow }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: snow ? 5000 + index * 160 : 1400 + index * 55,
        easing: Easing.linear,
        useNativeDriver: nativeDriver
      })
    );

    animation.start();

    return () => animation.stop();
  }, [snow, index]);

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          left: `${(index * 17 + 3) % 100}%`,
          width: snow ? 7 : 2,
          height: snow ? 7 : 22,
          borderRadius: snow ? 8 : 1,
          opacity: snow ? 0.65 : 0.3,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [-50, 900]
              })
            },
            {
              rotate: snow ? '0deg' : '15deg'
            }
          ]
        }
      ]}
    />
  );
}

export default function WeatherEffects({
  condition = 'Default',
  night = false
}) {
  const float = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;

  const rain = ['Rain', 'Drizzle', 'Thunderstorm'].includes(condition);
  const snow = condition === 'Snow';

  const cloudy = [
    'Clouds',
    'Rain',
    'Drizzle',
    'Thunderstorm',
    'Mist',
    'Fog',
    'Haze'
  ].includes(condition);

  useEffect(() => {
    const floating = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 4500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: nativeDriver
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 4500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: nativeDriver
        })
      ])
    );

    const glowing = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 2500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: nativeDriver
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 2500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: nativeDriver
        })
      ])
    );

    floating.start();
    glowing.start();

    return () => {
      floating.stop();
      glowing.stop();
    };
  }, []);

  return (
    <View pointerEvents="none" style={styles.container}>
      <View style={styles.gradientTop} />
      <View style={styles.gradientMiddle} />

      {condition === 'Clear' && !night && (
        <Animated.View
          style={[
            styles.sun,
            {
              opacity: glow.interpolate({
                inputRange: [0, 1],
                outputRange: [0.18, 0.4]
              }),
              transform: [{
                scale: glow.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 1.35]
                })
              }]
            }
          ]}
        />
      )}

      {night && (
        <>
          <Animated.View
            style={[
              styles.moon,
              {
                opacity: glow.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.3, 0.7]
                })
              }
            ]}
          />

          {Array.from({ length: 28 }, (_, i) => (
            <Animated.View
              key={`star-${i}`}
              style={[
                styles.star,
                {
                  left: `${(i * 23 + 5) % 100}%`,
                  top: `${(i * 13 + 4) % 75}%`,
                  opacity: glow.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.25, 0.9]
                  })
                }
              ]}
            />
          ))}
        </>
      )}

      {cloudy && (
        <Animated.View
          style={[
            styles.cloud,
            {
              transform: [{
                translateX: float.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-30, 35]
                })
              }]
            }
          ]}
        >
          <Ionicons name="cloud" size={190} color="#B9D6ED" />
        </Animated.View>
      )}

      {(rain || snow) &&
        Array.from({ length: snow ? 28 : 38 }, (_, i) => (
          <Particle key={i} index={i} snow={snow} />
        ))
      }
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden'
  },

  gradientTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
    backgroundColor: 'rgba(255,255,255,0.035)'
  },

  gradientMiddle: {
    position: 'absolute',
    top: '35%',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.16)'
  },

  sun: {
    position: 'absolute',
    top: 45,
    right: 35,
    width: 210,
    height: 210,
    borderRadius: 120,
    backgroundColor: '#FCD34D'
  },

  moon: {
    position: 'absolute',
    top: 60,
    right: 45,
    width: 100,
    height: 100,
    borderRadius: 60,
    backgroundColor: '#E0F2FE'
  },

  star: {
    position: 'absolute',
    width: 3,
    height: 3,
    borderRadius: 4,
    backgroundColor: '#FFFFFF'
  },

  cloud: {
    position: 'absolute',
    top: 30,
    right: 10,
    opacity: 0.12
  },

  particle: {
    position: 'absolute',
    top: 0,
    backgroundColor: '#D8EEFF'
  }
});