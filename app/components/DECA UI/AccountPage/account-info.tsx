import {Text, View, StyleSheet} from 'react-native';
import {useFonts} from 'expo-font';
import {Dimensions} from 'react-native';
import NameBox from './name-box';
import CountyBox from './county-box';
import TypeBox from './type-box';
import EditButton from './edit-button';
import LocationBox from './location-box';
import InfoButtonCounty from './infoCounty';
import InfoButtonAccount from './infoAccount';

export default function AccountInfo() {
    const {width, height} = Dimensions.get('window');
    const accountInfoWidth = width * 0.92; // 90% of screen width
    const accountInfoHeight = height * 0.45; // Adjust height as needed
    const [fontsLoaded] = useFonts({
        'Figtree': require('../../../assets/fonts/Figtree.ttf'),
    });

    if (!fontsLoaded) {
        return null; // Render nothing until fonts are loaded
    }

    return (
        <View style={[styles.container, { width: accountInfoWidth, height: accountInfoHeight }]}>
            <Text style={styles.title}>Information: </Text>
            <Text style={styles.lightText}>Account Name:</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <NameBox name="Ved Modak" />
                <EditButton onPress={() => {}} height={45} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={[styles.lightText, { marginTop: 2 }]}>County:</Text>
                <InfoButtonCounty />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <CountyBox county="Mecklenburg" />
                <EditButton onPress={() => {}} height={45} />
            </View> 
            <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                <Text style={[styles.lightText, { marginTop: 2 }]}>Account Type:</Text>
                <InfoButtonAccount />  
            </View>
            <TypeBox accountType="Member" />
            <LocationBox district="8" region="Metrolina" />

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
        marginHorizontal: 3,
        fontWeight: '600',
    }
});
