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
        bio: "Hey everyone! I’m Ved Modak, your State President. I’m a Senior at Cox Mill High School and this is my 4th year in DECA. In my free time, I love listening to music, editing videos, and playing Spike-ball with my friends!",
        image: require("@/assets/images/ved.png")
    },
    {
        name: "Ria Raamesh",
        position: "Blue Ridge Region Vice President",
        bio: "Hello DECA family! I am Ria Raamesh, your Blue Ridge Vice President! I’m a senior at NCSSM Morganton and this is my fourth year in this organization. When I’m not doing something DECA related, you can find me running, reading, or traveling with my family!",
        image: require("@/assets/images/ria.png")
    },
    {
        name: "Lexie Valdiviezo",
        position: "Coastal Region Vice President",
        bio: "Hey y’all! I’m Lexie Valdiviezo, your Coastal Region Vice President. I’m a junior at Charles B. Aycock High School, and this is my third year in DECA. Outside of DECA, I love playing tennis and pickleball, going to the beach, hanging out with friends, and traveling!",
        image: require("@/assets/images/lexie.png")
    },
    {
        name: "Avi Deshmukh",
        position: "Dixie Pines Region Vice President",
        bio: "Hey everyone! My name is Avi Deshmukh, your Dixie Pines Region Vice President! I’m a senior at Cox Mill High School and I’ve been in DECA for 3 years. Beyond DECA, I love running, making music, and spending hours at coffee shops!",
        image: require("@/assets/images/avi.png")
    },
    {
        name: "Nikhil Aditya Kumar",
        position: "Metrolina Region Vice President",
        bio: "Hey everyone! I’m Nikhil Aditya Kumar, your Metrolina Region Vice President. I’m a Senior and this is my 4th year in DECA. In my free time, I enjoy fishing, working on my businesses, and trying new things!",
        image: require("@/assets/images/nikhil.png")
    },
    {
        name: "Toby Qin",
        position: "Triad Region Vice President",
        bio: "What’s up y’all, I’m Toby Qin, your Triad Region Vice President! I’m a junior at East Chapel Hill High School and I’ve been in DECA for 3 years. Beyond the blazer, I like to fence, crush chipotle bowls, and play with my dog Misty!",
        image: require("@/assets/images/toby.png")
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
