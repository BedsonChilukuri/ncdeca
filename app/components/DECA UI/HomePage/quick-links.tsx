import React from 'react';
import { View, StyleSheet, ImageBackground, Image, Dimensions, Text } from 'react-native';
import { useFonts } from 'expo-font';
import { FontAwesome5, FontAwesome } from '@expo/vector-icons';

export default function QuickLinks() {
  const { width, height } = Dimensions.get('window');
  const nametagHeight = height * 0.075; // Adjust height as needed

    const [fontsLoaded] = useFonts({
        'Figtree': require('../../../assets/fonts/Figtree.ttf'),
    });

    if (!fontsLoaded) {
        return null; // Render nothing until fonts are loaded
    }

    return (
        <View style={[styles.circle, { width: '80%', height: nametagHeight, flexDirection: 'row' }]}>
           <Text style={styles.nameText}>Quick Links</Text>
        </View>
    );
    }

const styles = StyleSheet.create({
  circle: {
    borderRadius: 12,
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
