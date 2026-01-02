import * as Notifications from "expo-notifications";
import { Stack } from "expo-router";
import { useEffect } from "react";
import { Alert } from "react-native";

import { NotificationProvider } from "../services/notificationService";

Notifications.setNotificationHandler({
  handleNotification:
    async (): Promise<Notifications.NotificationBehavior> => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
});

export default function RootLayout() {
  useEffect(() => {
    requestNotificationPermission();
  }, []);

  async function requestNotificationPermission() {
    const { status } = await Notifications.getPermissionsAsync();

    if (status !== "granted") {
      const request = await Notifications.requestPermissionsAsync();

      if (request.status !== "granted") {
        Alert.alert(
          "Permissão necessária",
          "Ative as notificações para receber lembretes das atividades."
        );
      }
    }
  }

  return (
    <NotificationProvider>
      <Stack>
        <Stack.Screen name="index" options={{ title: "Atividades" }} />
        <Stack.Screen
          name="add-activity"
          options={{ title: "Nova Atividade" }}
        />
        <Stack.Screen
          name="activities-list"
          options={{ title: "Minhas Atividades" }}
        />
      </Stack>
    </NotificationProvider>
  );
}
