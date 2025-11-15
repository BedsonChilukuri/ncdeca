import { Text, TextInput, TextProps, StyleSheet, Platform, Linking, View, TextInputProps, GestureResponderEvent } from "react-native";
import React, { useMemo, useState } from "react";

interface SelectableTextProps extends TextProps {
  children: string;
}

// Regex to detect URLs
const URL_REGEX = /(https?:\/\/[^\s]+)/g;

// Overlay component with clickable links
function LinkOverlay({ text, style }: { text: string; style?: any }) {
  const parts = useMemo(() => {
    return text.split(URL_REGEX);
  }, [text]);

  return (
    <Text style={[style, { position: "absolute", top: 2, left: 0, textAlignVertical: "top", lineHeight: 24 }]}>
      {parts.map((part, index) => {
        if (URL_REGEX.test(part)) {
          return (
            <Text
              key={index}
              style={styles.link}
              onPress={() => {
                Linking.openURL(part).catch((err) =>
                  console.error("Failed to open URL:", err)
                );
              }}
            >
              {part}
            </Text>
          );
        }
        return <Text key={index}>{part}</Text>;
      })}
    </Text>
  );
}

export function SelectableText({
  children,
  style,
  ...props
}: SelectableTextProps) {
  // Remove tabIndex (if present) before passing props to TextInput because
  // TextProps.tabIndex may be typed as `number | undefined` while
  // TextInputProps.tabIndex expects `0 | -1 | undefined`.
  const { tabIndex, ...filteredProps } = props as any;

  if (Platform.OS === "ios") {
    // iOS: TextInput for selection + Link overlay for clickable links
    return (
      <View style={{ position: "relative", width: "100%" }}>
        <TextInput
          value={children}
          editable={false}
          multiline
          scrollEnabled={false}
          style={[styles.textInput, style]}
          {...(filteredProps as TextInputProps)}
        />
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} pointerEvents="box-none">
          <LinkOverlay
            text={children}
            style={[styles.textInput, style]}
          />
        </View>
      </View>
    );
  }

  // Android: Use Text component with selectable prop and clickable links
  const parts = useMemo(() => {
    return children.split(URL_REGEX);
  }, [children]);

  return (
    <Text
      {...(filteredProps as TextProps)}
      style={[styles.text, style]}
      selectable={true}
    >
      {parts.map((part, index) => {
        if (URL_REGEX.test(part)) {
          return (
            <Text
              key={index}
              style={styles.link}
              onPress={() => {
                Linking.openURL(part).catch((err) =>
                  console.error("Failed to open URL:", err)
                );
              }}
            >
              {part}
            </Text>
          );
        }
        return <Text key={index}>{part}</Text>;
      })}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    userSelect: "text",
  },
  textInput: {
    fontSize: 16,
    padding: 0,
    backgroundColor: "transparent",
    color: "#000",
    textAlignVertical: "top",
    lineHeight: 24,
  },
  link: {
    color: "#007AFF",
    textDecorationLine: "underline",
  },
});