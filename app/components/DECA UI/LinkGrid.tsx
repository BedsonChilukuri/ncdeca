import React from "react";
import { ScrollView, StyleSheet } from "react-native";
import LinkButton from "./LinkButton";

const buttonsData = [
  {
    quickLink:
      "https://docs.google.com/spreadsheets/d/1tjD_A-gl3cBRFB8T-NGkbag7zXPpz5yV2NjsShwWlTU/pubhtml",
    title: "NC Calendar",
    icon: "calendar",
  },
  {
    quickLink: "https://www.deca.org/campaigns",
    title: "Chapter Campaigns",
    icon: "group",
  },
  {
    quickLink: "https://www.deca.org/compete",
    title: "Competitive Events",
    icon: "star",
  },
  {
    quickLink: "https://www.deca.org/conferences/icdc",
    title: "ICDC",
    icon: "trophy",
  },
  // more...
];

const LinkGrid = () => {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {buttonsData.map(({ quickLink, title, icon }, index) => (
        <LinkButton
          key={index}
          quickLink={quickLink}
          title={title}
          icon={icon}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    marginBottom: 50,
  },
});

export default LinkGrid;
