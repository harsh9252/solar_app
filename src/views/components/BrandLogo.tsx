import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const GREEN = '#008744';

function BrandMark() {
  return (
    <View style={styles.brandMark} accessibilityElementsHidden>
      <View style={styles.brandRingOuter}>
        <View style={styles.brandRingMiddle}>
          <View style={styles.brandRingInner}>
            <View style={styles.energyMark}>
              <View style={styles.energyPoint} />
              <View style={styles.energyBody} />
              <View style={styles.energyBase} />
              <View style={styles.energyProngLeft} />
              <View style={styles.energyProngRight} />
              <View style={styles.energyStem} />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

export default function BrandLogo() {
  return (
    <View style={styles.brand}>
      <BrandMark />
      <Text style={styles.wordmark}>
        ZERO<Text style={styles.wordmarkGreen}>BILLS</Text>
      </Text>
      <Text style={styles.tagline}>Save Your Cash For A Better Future</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  brand: {
    alignItems: 'center',
  },
  brandMark: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  brandRingOuter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: '#E8F1EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandRingMiddle: {
    width: 94,
    height: 94,
    borderRadius: 47,
    borderWidth: 1,
    borderColor: '#D5E8DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandRingInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 3,
    borderColor: GREEN,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  energyMark: {
    width: 44,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  energyPoint: {
    position: 'absolute',
    top: 0,
    width: 0,
    height: 0,
    borderLeftWidth: 20,
    borderRightWidth: 20,
    borderBottomWidth: 25,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#8BC943',
  },
  energyBody: {
    position: 'absolute',
    top: 13,
    width: 40,
    height: 35,
    borderRadius: 20,
    backgroundColor: '#8BC943',
  },
  energyBase: {
    position: 'absolute',
    top: 28,
    width: 40,
    height: 19,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    backgroundColor: '#078F4A',
  },
  energyProngLeft: {
    position: 'absolute',
    top: 20,
    left: 13,
    width: 4,
    height: 14,
    borderRadius: 2,
    backgroundColor: '#078F4A',
  },
  energyProngRight: {
    position: 'absolute',
    top: 20,
    right: 13,
    width: 4,
    height: 14,
    borderRadius: 2,
    backgroundColor: '#078F4A',
  },
  energyStem: {
    position: 'absolute',
    bottom: -4,
    width: 4,
    height: 7,
    backgroundColor: '#078F4A',
  },
  wordmark: {
    color: '#383838',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  wordmarkGreen: {
    color: '#0FA348',
  },
  tagline: {
    marginTop: 2,
    color: GREEN,
    fontSize: 11,
    fontWeight: '500',
  },
});
