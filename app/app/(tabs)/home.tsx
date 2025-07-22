import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Image, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import ImageWithCircle from '@/components/DECA UI/AccountPage/profile-photo'; // Adjust the import path as necessary
import Spacer from '@/components/DECA UI/Spacer';
import { useFonts } from 'expo-font';
import { Dimensions, Alert } from 'react-native';
import { useRouter } from 'expo-router'
import Header from '@/components/DECA UI/Header'; // Adjust the import path as necessary
import NameTag from '@/components/DECA UI/AccountPage/nametag'; // Adjust the import path as necessary
import AccountInfo from '@/components/DECA UI/AccountPage/account-info'; // Adjust the import path as necessary
import { SafeAreaView } from "react-native-safe-area-context";
import { StorageService } from '@/utils/storage';
import Toolbox from '@/components/DECA UI/HomePage/toolbox'
import BannerButton from '@/components/DECA UI/BannerButton'
import WeeklySpotlightCard  from '@/components/DECA UI/HomePage/spotlight';
import QuickLinks from '@/components/DECA UI/HomePage/quick-links';
import OnboardingReset from '@/components/DECA UI/Onboarding';
import LinkButton from '@/components/DECA UI/LinkButton';
import LinkGrid from '@/components/DECA UI/LinkGrid';

export default function GradientBackground() {
    const testLink = "https://docs.google.com/spreadsheets/d/1tjD_A-gl3cBRFB8T-NGkbag7zXPpz5yV2NjsShwWlTU/pubhtml"
    const [fontsLoaded] = useFonts({
        'Figtree': require('../../assets/fonts/Figtree.ttf'),
    });

    const { width, height } = Dimensions.get('window');
    const spacerHeight = height * 0.05; 

    const router = useRouter();
    
      const resetOnboarding = async () => {
        Alert.alert(
          'Reset Onboarding',
          'This will reset your onboarding progress and take you back to the beginning. Continue?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Reset',
              style: 'destructive',
              onPress: async () => {
                await StorageService.resetOnboarding();
                router.replace('/onboarding' as any);
              },
            },
          ]
        );
      };

  return (
    <SafeAreaView style={styles.background}>
      <View>
          <Text className="text-3xl mx-auto font-bold p-2">Home</Text>
      </View>
      <LinearGradient
        colors={['rgba(0, 114, 206, 0.2)', '#F2F0EF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.container}
      >
      <ScrollView className="px-2">
        <View style={styles.list}>
          <WeeklySpotlightCard/>
            <Toolbox />
            <BannerButton imageSource={require("@/assets/images/state-board2.png")} title="Meet Your State Officers!" />
            <QuickLinks />
            <Spacer />
            <LinkGrid />
            <OnboardingReset />
        </View>
        </ScrollView>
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
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  header: {
    width: '100%',
    paddingHorizontal: 6,  // or whatever spacing you want from left edge
    alignItems: 'flex-start',
    marginBottom: 5,       // spacing before the next centered element
  },
  resetButton: {
    backgroundColor: '#ff6b6b',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  resetButtonText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: '600',
  },
  image: {
    marginBottom: 10,
    shadowColor: '#00000',            // iOS shadow color
    shadowOffset: { width: 0, height: 4 }, // iOS offset
    shadowOpacity: 0.6,             // iOS opacity
    shadowRadius: 6,                // iOS blur radius
    elevation: 8,                   // Android shadow
    overflow: 'hidden',
    borderRadius: 36,
  }
});
