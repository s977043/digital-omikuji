import React from "react";
import { Pressable, Text, View } from "react-native";
import { FORTUNE_THEMES, THEME_IDS, ThemeSelection } from "../../domain/fortuneThemes";

const options = [
  {
    id: "random" as const,
    label: "おまかせ",
    description: "5テーマからランダム",
    mark: "福",
    ink: "#8a3027",
  },
  ...THEME_IDS.map((id) => ({ id, ...FORTUNE_THEMES[id] })),
  {
    id: "classic" as const,
    label: "通常のおみくじ",
    description: "いつもの七つの運勢",
    mark: "籤",
    ink: "#544638",
  },
];

export function ThemePicker({
  value,
  onChange,
}: {
  value: ThemeSelection;
  onChange: (value: ThemeSelection) => void;
}) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="おみくじの種類"
      style={{ width: "100%", gap: 8, marginBottom: 14 }}
    >
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "space-between",
          rowGap: 8,
        }}
      >
        {options.map((option) => {
          const selected = option.id === value;
          const wide = option.id === "classic";
          return (
            <Pressable
              key={option.id}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityHint={option.description}
              accessibilityState={{ checked: selected }}
              aria-checked={selected}
              onPress={() => onChange(option.id)}
              style={({ pressed }) => ({
                width: wide ? "100%" : "48.5%",
                minHeight: wide ? 48 : 68,
                backgroundColor: selected ? "#fff2cb" : "#fffaf0",
                borderColor: selected ? "#e6a934" : "#bcaa8b",
                borderWidth: 2,
                borderRadius: 8,
                padding: 8,
                opacity: pressed ? 0.84 : 1,
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
              })}
            >
              <Text
                accessibilityElementsHidden
                importantForAccessibility="no"
                style={{
                  color: option.ink,
                  fontSize: 19,
                  fontWeight: "700",
                  marginRight: wide ? 4 : 0,
                }}
              >
                {option.mark}
              </Text>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ color: "#34251e", fontSize: 15, fontWeight: "700" }}>
                  {option.label}
                  {selected ? " ✓" : ""}
                </Text>
                <Text style={{ color: "#5e4c3e", fontSize: 12, lineHeight: 17 }}>
                  {option.description}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
