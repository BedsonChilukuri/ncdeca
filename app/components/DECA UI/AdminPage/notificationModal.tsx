import React, { useState } from "react";
import {
    Modal,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
} from "react-native";

export default function CreateNotificationModal({ visible, onSubmit, onCancel }) {
    const [title, setTitle] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleSend = () => {
        if (!title.trim() || !message.trim()) {
            setError("Please fill in both Title and Message.");
            return;
        }
        setError("");
        onSubmit({ title: title.trim(), message: message.trim() });
        setTitle("");
        setMessage("");
    };

    const handleCancel = () => {
        setError("");
        setTitle("");
        setMessage("");
        onCancel();
    };

    return (
        <Modal animationType="slide" transparent visible={visible} onRequestClose={handleCancel}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                style={styles.flexFill}
            >
                <View style={styles.backdrop}>
                    <View style={styles.modalContainer}>
                        <Text style={styles.modalTitle}>Create Notification</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Title"
                            value={title}
                            onChangeText={setTitle}
                            maxLength={50}
                        />

                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Message"
                            value={message}
                            onChangeText={setMessage}
                            multiline
                            numberOfLines={4}
                            maxLength={200}
                        />

                        {error ? <Text style={styles.errorText}>{error}</Text> : null}

                        <View style={styles.buttonsRow}>
                            <TouchableOpacity onPress={handleCancel} style={[styles.button, styles.cancelButton]}>
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity onPress={handleSend} style={[styles.button, styles.submitButton]}>
                                <Text style={styles.submitText}>Send</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    flexFill: {
        flex: 1,
    },
    backdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        paddingHorizontal: 24,
    },
    modalContainer: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 24,
        elevation: 10,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: "700",
        marginBottom: 16,
        textAlign: "center",
    },
    input: {
        borderColor: "#ccc",
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        marginBottom: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: "top",
    },
    errorText: {
        color: "red",
        marginBottom: 12,
        textAlign: "center",
    },
    buttonsRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    button: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 30,
        alignItems: "center",
    },
    cancelButton: {
        backgroundColor: "#eee",
        marginRight: 12,
    },
    submitButton: {
        backgroundColor: "#539df3",
    },
    cancelText: {
        color: "#555",
        fontWeight: "600",
        fontSize: 16,
    },
    submitText: {
        color: "#fff",
        fontWeight: "700",
        fontSize: 16,
    },
});
