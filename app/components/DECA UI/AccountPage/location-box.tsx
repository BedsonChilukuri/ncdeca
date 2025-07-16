import { Text, View, StyleSheet, Dimensions } from 'react-native';
import { useFonts } from 'expo-font';

export default function NameBox({ district, region }: { district: string, region: string }) {
    const { width } = Dimensions.get('window');
    const boxHeight = width * 0.20;

    const [fontsLoaded] = useFonts({
        'Figtree': require('../../../assets/fonts/Figtree.ttf'),
    });

    if (!fontsLoaded) return null;

    return (
        <View style={[styles.container, { height: boxHeight }]}>
            {/* Label Row */}
            <View style={styles.row}>
                <View style={styles.flexItem}>
                    <Text style={styles.label}>District #:</Text>
                </View>
                <View style={styles.flexItem}>
                    <Text style={styles.label}>Region:</Text>
                </View>
            </View>

            {/* Value Row */}
            <View style={styles.row}>
                <View style={styles.flexItem}>
                    <Text style={styles.location}>{district}</Text>
                </View>
                <View style={styles.flexItem}>
                    <Text style={styles.location}>{region}</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingVertical: 12,
        marginBottom: 10,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderColor: '#000000',
        borderWidth: 1,
        paddingHorizontal: 16,
        flexDirection: 'column',
        justifyContent: 'center',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    flexItem: {
        flex: 1,
        alignItems: 'flex-start',
    },
    label: {
        fontSize: 16,
        fontFamily: 'Figtree',
        color: '#7B7B7B',
        fontWeight: '600',
        marginBottom: 4,
    },
    location: {
        fontSize: 32,
        fontWeight: 'bold',
        fontFamily: 'Figtree',
        color: '#000000',
    },
});
