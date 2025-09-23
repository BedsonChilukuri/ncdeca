import React from "react";
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    Image,
    ImageSourcePropType,
} from "react-native";
import { useFonts } from "expo-font";

interface OfficerBioProps {
    name: string;
    position: string;
    bio: string;
    image: ImageSourcePropType;
}

const IMAGE_SIZE = 150; // constant square headshot size

const OfficerBio = ({ name, position, bio, image }: OfficerBioProps) => {
    const { width } = Dimensions.get("window");
    const cardWidth = width * 0.9;

    const [fontsLoaded] = useFonts({
        Figtree: require("@/assets/fonts/Figtree.ttf"),
    });
    if (!fontsLoaded) return null;

    return (
        <View style={styles.container}>
            <View style={[styles.card, { width: cardWidth }]}>
                <View style={styles.imageContainer}>
                    <Image
                        source={image}
                        style={styles.image}
                        resizeMode="cover"
                    />
                </View>
                <View style={styles.contentContainer}>
                    <Text style={styles.name}>{name}</Text>
                    <Text style={styles.position}>{position}</Text>
                    <Text style={styles.bio}>{bio}</Text>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
    },
    card: {
        flexDirection: 'column',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: 20,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.13,
        shadowRadius: 10,
        elevation: 4,
        minHeight: 320,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
        // backdropFilter is not supported on all platforms, so it's left for web/elements that support it
    },
    imageContainer: {
        width: '100%',
        alignItems: 'center',
        marginTop: 24,
        marginBottom: 16,
    },
    image: {
        width: IMAGE_SIZE,
        height: IMAGE_SIZE,
        borderRadius: IMAGE_SIZE / 2,
        backgroundColor: '#f3f4f6',
        borderWidth: 3,
        borderColor: '#e5e7eb',
    },
    contentContainer: {
        width: '90%',
        alignItems: 'center',
        paddingBottom: 24,
    },
    name: {
        fontSize: 22,
        fontWeight: "700",
        color: "#0072CE",
        fontFamily: "Figtree",
        marginBottom: 4,
        textAlign: 'center',
    },
    position: {
        fontSize: 15,
        fontWeight: "700",
        color: "#374151",
        fontFamily: "Figtree",
        marginBottom: 10,
        textAlign: 'center',
    },
    bio: {
        fontSize: 14,
        color: "#6B7280",
        fontFamily: "Figtree",
        lineHeight: 21,
        textAlign: "center",
    },
});

export default OfficerBio;
