import React from 'react';
import { View, StyleSheet, ImageBackground, Image, Dimensions } from 'react-native';

export default function ProfilePhoto() {
  const { width, height } = Dimensions.get('window');
  const rectangleWidth = width * 0.92; // 90% of screen width
  const rectangleHeight = height * 0.2425; // 25% height (or aspect ratio)
  const circleHeight = rectangleHeight * 0.877
  const circleWidth = circleHeight

    return (
        <ImageBackground
        source={require('../../../assets/images/nc_bg.png')}
        style={[styles.rectangle, { width: rectangleWidth, height: rectangleHeight }]}
        imageStyle={{ borderRadius: 20 }}
        >
        <View style={styles.circle}>
            <Image
            source={require('../../../assets/images/profile.jpeg')}
            style={[styles.circleImage, { width: circleWidth, height: circleHeight }]}
            />
        </View>
        </ImageBackground>
    );
    }

const styles = StyleSheet.create({
  rectangle: {
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 1,
    marginBottom: 10,
  },
  circle: {
    borderRadius: 100,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  circleImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
});
