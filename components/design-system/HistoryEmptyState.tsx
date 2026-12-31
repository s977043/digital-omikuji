import React from "react";
import { Image, Text, View } from "react-native";
import { useHydratedTranslation } from "../../hooks/useHydratedTranslation";
import { getStringToken } from "../../design-system";

export function HistoryEmptyState({ action }: { action?: React.ReactNode }) {
  const { t } = useHydratedTranslation();

  return (
    <View
      style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 }}
    >
      <View
        style={{
          width: 160,
          height: 160,
          borderRadius: 80,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: getStringToken("semantic.surface.experience.historyPlaceholder"),
          borderWidth: 1,
          borderColor: getStringToken("semantic.border.soft"),
          marginBottom: 20,
        }}
      >
        <Image
          source={require("../../assets/empty_history.webp")}
          style={{ width: 92, height: 92, opacity: 0.8 }}
          resizeMode="contain"
          accessible={false}
        />
      </View>
      <Text
        style={{
          color: getStringToken("semantic.text.muted"),
          fontSize: 18,
          fontFamily: getStringToken("primitive.typography.family.ritualBody"),
          textAlign: "center",
          lineHeight: 28,
        }}
        accessibilityRole="text"
        accessibilityLabel={t("history.empty")}
      >
        {t("history.empty")}
      </Text>
      {action ? <View style={{ marginTop: 16, marginBottom: 16 }}>{action}</View> : null}
    </View>
  );
}
