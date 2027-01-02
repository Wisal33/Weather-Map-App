import React, { useEffect, useRef } from 'react';

import {
  View,
  Animated,
  StyleSheet,
  useWindowDimensions
} from 'react-native';

export default function ScrollProgress({ progress }) {
  const { width } = useWindowDimensions();

  const animatedProgress = useRef(
    new Animated.Value(0)
  ).current;

  useEffect(() => {
    Animated.timing(animatedProgress, {
      toValue: Math.max(0, Math.min(progress, 1)),
      duration: 120,
      useNativeDriver: false
    }).start();
  }, [progress, animatedProgress]);

  const barWidth = animatedProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width]
  });

  return (
    <View
      pointerEvents="none"
      style={styles.container}
    >
      <Animated.View
        style={[
          styles.progress,
          { width: barWidth }
        ]}
      >
        <View style={styles.blue} />
        <View style={styles.cyan} />
        <View style={styles.purple} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 5,
    zIndex: 9999,
    backgroundColor: '#14213D'
  },

  progress: {
    height: 5,
    flexDirection: 'row',
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#22D3EE',
    shadowOpacity: 0.9,
    shadowRadius: 10,
    elevation: 8
  },

  blue: {
    flex: 1,
    backgroundColor: '#2563EB'
  },

  cyan: {
    flex: 1,
    backgroundColor: '#22D3EE'
  },

  purple: {
    flex: 1,
    backgroundColor: '#A855F7'
  }
});
<ScrollView
  onScroll={handleScroll}
  scrollEventThrottle={16}
  showsVerticalScrollIndicator={false}
></ScrollView>