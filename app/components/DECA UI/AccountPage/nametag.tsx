import React from 'react';
import { View, StyleSheet, ImageBackground, Image, Dimensions, Text } from 'react-native';
import { useFonts } from 'expo-font';

export default function NameTag({ name } : { name: string}) {
  const { width, height } = Dimensions.get('window');
  const nametagWidth = width * 0.92; // 90% of screen width
  const nametagHeight = height * 0.056; // Adjust height as needed

    const [fontsLoaded] = useFonts({
        'Figtree': require('../../../assets/fonts/Figtree.ttf'),
    });

    if (!fontsLoaded) {
        return null; // Render nothing until fonts are loaded
    }

    return (
        <View style={[styles.circle, { width: nametagWidth, height: nametagHeight }]}>
            <Text style={styles.nameText}>{name}</Text>
        </View>
    );
    }

const styles = StyleSheet.create({
  circle: {
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    // Shadow for Android
    elevation: 5,
    marginBottom: 10,
  },
  nameText: {
    color: '#000000',
    fontSize: 24,
    fontWeight: '600',
    fontFamily: 'Figtree',
  }
});
