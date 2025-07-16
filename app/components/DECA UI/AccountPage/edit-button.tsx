import {View, StyleSheet, TouchableOpacity } from 'react-native';
import {FontAwesome} from '@expo/vector-icons';
import {useFonts} from 'expo-font';

export default function EditButton({ onPress, height }: { onPress: () => void, height: number }) {
    const [fontsLoaded] = useFonts({
        'Figtree': require('../../../assets/fonts/Figtree.ttf'),
    });

    if (!fontsLoaded) {
        return null; 
    }

    return (
        <TouchableOpacity style={[styles.button, { height }]} onPress={onPress}>
            <FontAwesome name="edit" size={32} color="#FFFFFF" />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: '#0072ce',
        borderRadius: 8,
        paddingLeft: 6,
        elevation: 2,
        width: '18%',
        alignContent: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 5
    },
})