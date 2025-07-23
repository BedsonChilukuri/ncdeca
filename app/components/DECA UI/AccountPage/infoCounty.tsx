import React, { useState } from "react";
import {
  Text,
  TouchableOpacity,
  Modal,
  Dimensions,
  StyleSheet,
  Pressable,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";

export default function InfoButtonCounty() {
  const [visible, setVisible] = useState(false);
  const { width } = Dimensions.get("window");
  const modalWidth = width * 0.75;

  return (
    <>
      {/* Info icon button */}
      <TouchableOpacity
        onPress={() => setVisible(true)}
        style={styles.iconButton}
      >
        <FontAwesome name="info-circle" size={18} color="#0072ce" />
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setVisible(false)}
        >
          {/* Use Pressable to detect taps outside modal */}
          <Pressable
            onPress={(e) => e.stopPropagation()} // Prevent closing modal when tapping inside modal content
            style={[
              styles.modalContent,
              { width: modalWidth, height: modalWidth },
            ]}
          >
            <TouchableOpacity
              onPress={() => setVisible(false)}
              style={styles.closeButton}
            >
              <Text style={styles.closeText}>×</Text>
            </TouchableOpacity>
            <Text style={styles.header}>County</Text>
            <Text style={styles.infoText}>
              Each of North Carolina&apos;s 100 counties is part of a DECA
              District and Region! By selecting your county, you will receive
              personalized notifications for both your district and region.
            </Text>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  iconButton: {
    paddingHorizontal: 8,
    paddingTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "white",
    padding: 16,
    position: "relative",
    borderRadius: 20,
  },
  closeButton: {
    position: "absolute",
    top: 8,
    left: 8,
    padding: 4,
  },
  closeText: {
    fontSize: 20,
    color: "gray",
    fontWeight: "600",
  },
  header: {
    marginTop: 32,
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "Figtree",
  },
  infoText: {
    marginTop: 12,
    fontSize: 16,
    fontFamily: "Figtree",
  },
});
