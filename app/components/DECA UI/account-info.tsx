import {Text, View, StyleSheet} from 'react-native';
import {useFonts} from 'expo-font';
import {Dimensions} from 'react-native';
import NameBox from './name-box';

export default function AccountInfo() {
    const {width, height} = Dimensions.get('window');
    const accountInfoWidth = width * 0.92; // 90% of screen width
    const accountInfoHeight = height * 0.37; // Adjust height as needed
    const [fontsLoaded] = useFonts({
        'Figtree': require('../../assets/fonts/Figtree.ttf'),
    });

    if (!fontsLoaded) {
        return null; // Render nothing until fonts are loaded
    }

    return (
        <View style={[styles.container, { width: accountInfoWidth, height: accountInfoHeight }]}>
            <Text style={styles.title}>Information: </Text>
            <NameBox name="John Doe" />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
        width: '100%',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        fontFamily: 'Figtree',
        color: '#000000',
        marginBottom: 8
    },
    lightText: {
        fontSize: 16,
        fontFamily: 'Figtree',
        color: '#7B7B7B',
        marginBottom: 4,
    }
});
