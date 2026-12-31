import React from "react";
import { View, Text } from "react-native";
import { router } from "expo-router";
import { Button } from "./Button";
import { navigateBackOrReplace } from "../../utils/navigation";
export function FukuTreeGallery() {
  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 24, gap: 12 }}>
      <Text>福結びの木はWeb版で利用できます。</Text>
      <Button label="戻る" onPress={() => navigateBackOrReplace(router)} />
    </View>
  );
}
