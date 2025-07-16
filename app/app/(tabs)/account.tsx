import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import ImageWithCircle from '@/components/DECA UI/AccountPage/profile-photo'; // Adjust the import path as necessary
import Spacer from '@/components/DECA UI/Spacer';
import { useFonts } from 'expo-font';
import { Dimensions } from 'react-native';
import Header from '@/components/DECA UI/Header'; // Adjust the import path as necessary
import NameTag from '@/components/DECA UI/AccountPage/nametag'; // Adjust the import path as necessary
import AccountInfo from '@/components/DECA UI/AccountPage/account-info'; // Adjust the import path as necessary
import { SafeAreaView } from "react-native-safe-area-context";

export default function GradientBackground() {

    const [fontsLoaded] = useFonts({
        'Figtree': require('../../assets/fonts/Figtree.ttf'),
    });

    const { width, height } = Dimensions.get('window');
    const spacerHeight = height * 0.05; 

  return (
    <SafeAreaView style={styles.background}>
      <View>
          <Text className="text-3xl mx-auto font-bold p-2">Account</Text>
      </View>
      <LinearGradient
        colors={['rgba(0, 114, 206, 0.2)', '#F2F0EF']}
        start={{ x: 0, y: -0.2 }}
        end={{ x: 0, y: 1 }}
        style={styles.container}
      >
        <View style={styles.list}>
            {/* <Spacer height={spacerHeight} />
            <View style={styles.header}>
                <Header title="Account" />
            </View> */}
            <ImageWithCircle />
            <NameTag name="Ved Modak" />
            <AccountInfo />
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#FFFFFF',  // White base behind transparent gradient
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingTop: 20
  },
  text: {
    color: '#000',
    fontSize: 24,
    fontFamily: 'Figtree',
    fontWeight: '600',
    textAlign: 'left',
  },
  list: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  header: {
    width: '100%',
    paddingHorizontal: 6,  // or whatever spacing you want from left edge
    alignItems: 'flex-start',
    marginBottom: 5,       // spacing before the next centered element
  },
});
