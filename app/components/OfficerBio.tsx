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

// ...existing imports...

const OfficerBio = ({ name, position, bio, image }: OfficerBioProps) => {
    const { width } = Dimensions.get("window");
    const cardWidth = width * 0.9; // 90% of screen width
    // ...existing font loading code...
    const [fontsLoaded] = useFonts({
        Figtree: require("@/assets/fonts/Figtree.ttf"),
    });


    return (
        <View style={styles.container}>
            <View style={[styles.card, { width: cardWidth }]}>
                <Image
                    source={image}
                    style={styles.image}
                    resizeMode="cover"
                />
                <View style={styles.contentContainer}>
                    <View style={styles.headerContainer}>
                        <Text style={styles.name}>{name}</Text>
                        <Text style={styles.position}>{position}</Text>
                    </View>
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
        paddingVertical: 10,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: 20,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 5,
        minHeight: 200, // Taller cards
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
        // Glassmorphic effect
        backdropFilter: 'blur(10px)',
    },
    image: {
        width: 150, // Wider image
        height: '90%',
        backgroundColor: '#f3f4f6',
        borderRadius: 10,
        marginVertical: 10,
        paddingHorizontal: 5,
        marginLeft: 3,
    },
    contentContainer: {
        flex: 1,
        padding: 20,
        justifyContent: 'flex-start', // Changed to stack content from top
    },
    headerContainer: {
        marginBottom: 16,
    },
    name: {
        fontSize: 24, // Larger font
        fontWeight: "700",
        color: "#0072CE",
        fontFamily: "Figtree",
        marginBottom: 4,
    },
    position: {
        fontSize: 16, // Larger font
        fontWeight: "700",
        color: "#374151",
        fontFamily: "Figtree",

    },
    bio: {
        fontSize: 15, // Slightly larger font
        color: "#6B7280",
        fontFamily: "Figtree",
        lineHeight: 22,
    },
});

export default OfficerBio;