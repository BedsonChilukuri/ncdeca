import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import {useFonts} from 'expo-font'


interface ImageCardProps {
  imageSource: any; // local require() or remote { uri: string }
  title: string;
  onPress?: () => void;
}

export default function ImageCard({ imageSource, title, onPress }: ImageCardProps) {
        const [fontsLoaded] = useFonts({
            'Figtree': require('../../assets/fonts/Figtree.ttf'),
        });
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={onPress}>
      <View style={styles.imageWrapper}>
        <Image source={imageSource} style={styles.image} resizeMode="cover" />
      </View>
      <Text style={styles.title}>{title}</Text>
    </TouchableOpacity>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  card: {
    width: '100%',
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
  },
imageWrapper: {
  width: '100%',
  aspectRatio: 2,
  overflow: 'hidden',
  position: 'relative',
},

image: {
  width: '100%',
  height: '95%',       // Make image taller than container (e.g., 120%)
  position: 'absolute', 
  top: 0,             // Shift image up by 20 pixels inside container
  left: 0,
  right: 0,
  bottom: 0,
},
  title: {
    fontSize: 24,
    fontWeight: '600',
    padding: 12,
    textAlign: 'center',
    fontFamily: 'Figtree',
  },
});
