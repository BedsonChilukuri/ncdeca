import React from 'react';
import { View, Text, ImageBackground, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts } from 'expo-font'

const WeeklySpotlightCard = () => {

   const [fontsLoaded] = useFonts({
       'Figtree': require('@/assets/fonts/Figtree.ttf'),
   });

  return (
    <View style={styles.card}>
      <ImageBackground
        source={require('@/assets/images/deca-sign.png')} // Update with your actual path
        style={styles.image}
        imageStyle={styles.imageBorder}
      >
        {/* Gradient blur overlay */}
        <LinearGradient
          colors={['rgba(255,255,255,1)', 'rgba(255,255,255,0.7)', 'transparent']}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 0.5, y: 0 }}
          style={styles.gradient}
        />
      </ImageBackground>

      {/* Text section */}
      <View style={styles.textContainer}>
        <Text style={styles.title}>Weekly Spotlight</Text>
        <Text style={styles.subtitle}>North Carolina DECA App Launches!</Text>
      </View>
    </View>
  );
};


const styles = StyleSheet.create({
  card: {
    width: '100%',
    aspectRatio: 12/9,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 6,
    marginBottom: 10,
  },
  image: {
    width: '100%',
    flex: 1,
    justifyContent: 'flex-end',
  },
  imageBorder: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  gradient: {
    height: '20%',
    width: '100%',
    position: 'absolute',
    bottom: 0,
  },
  textContainer: {
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000',
    fontFamily: 'Figtree',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280', // Tailwind's gray-500
    marginTop: 4,
    fontFamily: 'Figtree',
  },
});

export default WeeklySpotlightCard;
