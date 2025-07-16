import {Text, View, StyleSheet} from 'react-native';
import {useFonts} from 'expo-font';
import {Dimensions} from 'react-native';

export default function CountyBox({ county }: { county: string }) {
    const {width, height} = Dimensions.get('window');
    const [fontsLoaded] = useFonts({
        'Figtree': require('../../../assets/fonts/Figtree.ttf'),
    });

    if (!fontsLoaded) {
        return null; 
    }

    return (
        <View style={styles.container}>
            <Text style={styles.name}>{county}</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        width: '80%',
        padding: 8,
        paddingVertical: 12,
        marginBottom: 10,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderColor: '#000000',
        borderWidth: 1,
        paddingLeft: 15,
        marginHorizontal: -2,
    },
    name: {
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: 'Figtree',
        color: '#000000',
    },
});
