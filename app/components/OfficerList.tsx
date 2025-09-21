import React from "react";
import { ScrollView, StyleSheet, ImageSourcePropType } from "react-native";
import OfficerBio from "./OfficerBio";


interface OfficerData {
    name: string;
    position: string;
    bio: string;
    image: ImageSourcePropType;
}

const buttonsData = [
    {
        name: "Ved Modak",
        position: "NC-DECA State President",
        bio: "Ved is from Cox Mill! This is just me writing random gibberish now to test out how much I can write before it wraps, and more importantly, whether or not this significantly affects the apperance of",
        image: require("@/assets/images/TestBio.png")
    },
    {
        name: "Ria Raamesh",
        position: "Blue Ridge Region Vice President",
        bio: "Ria goes to NCSSM!",
        image: require("@/assets/images/TestBio.png")
    },
    {
        name: "Lexie Valdiviezo",
        position: "Coastal Region Vice President",
        bio: "Put bio here",
        image: require("@/assets/images/TestBio.png")
    },
    {
        name: "Avi Deshmukh",
        position: "Dixie Pines Region Vice President",
        bio: "Put bio here",
        image: require("@/assets/images/TestBio.png")
    },
    {
        name: "Nikhil Aditya Kumar",
        position: "Metrolina Region Vice President",
        bio: "Put bio here",
        image: require("@/assets/images/TestBio.png")
    },
    {
        name: "Toby Qin",
        position: "Triad Region Vice President",
        bio: "Put bio here",
        image: require("@/assets/images/TestBio.png")
    },
];

const OfficerList = () => {
    return (
        <ScrollView contentContainerStyle={styles.container}>
            {buttonsData.map(({ name, position, bio, image }, index) => (
                <OfficerBio
                    key={index}
                    name={name}
                    position={position}
                    bio={bio}
                    image={image}
                />
            ))}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: "column",
    },
});

export default OfficerList;
