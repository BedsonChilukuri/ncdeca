import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useFonts } from 'expo-font';

export default function Header({ title }: { title: string }) {
    const [fontsLoaded] = useFonts({
        'Figtree': require('../../assets/fonts/Figtree.ttf'),
    });
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    // Optional: add a bottom border to separate from content
    backgroundColor: 'transparent', // or transparent if you prefer
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'left',
    fontFamily: 'Figtree',
    color: '#000', // Adjust color as needed
  },
});