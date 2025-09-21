import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { useFonts } from 'expo-font';

const { width: screenWidth } = Dimensions.get('window');

const NahVal = ({ title = "Header", height = 50 }) => {
    const [fontsLoaded] = useFonts({
        Figtree: require("../assets/fonts/Figtree.ttf"),
    });

    if (!fontsLoaded) {
        return null;
    }

    return (
        <View style={[styles.container, { height }]}>
            {/* Text container renders first (behind) */}
            <View style={styles.textContainer}>
                <Text style={styles.title}>{title}</Text>
            </View>

            {/* SVG border renders second (on top) */}
            <Svg
                height={height}
                width={screenWidth}
                style={StyleSheet.absoluteFill}
            >
                <Rect
                    x="-8"
                    y="0"
                    width={screenWidth}
                    height={height}
                    fill="transparent"
                    stroke='white'
                    strokeWidth="0"
                />
            </Svg>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
        marginTop: -12,
    },
    textContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        color: '#FFFFFF',
        fontSize: 36,
        fontFamily: 'Figtree',
        fontWeight: '800',
        textAlign: 'center',
        letterSpacing: 1.5,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
});

export default NahVal;
