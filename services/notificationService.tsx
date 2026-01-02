import * as Notifications from "expo-notifications";
import React, {
  createContext,
  JSX,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { Platform } from "react-native";

/* ============
   Tipos básicos
   ============ */

type Activity = {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  daysOfWeek: number[];
  isActive: boolean;
};

type NotificationContextValue = {
  notifications: string[];
  scheduleActivityNotifications: (activity: Activity) => Promise<string[]>;
  cancelNotification: (notificationId: string) => Promise<void>;
  cancelAllNotifications: () => Promise<void>;
  checkAndShowActiveNotifications: (activities: Activity[]) => Promise<void>;
};

type NotificationProviderProps = {
  children: ReactNode;
};

/* ============
   Context
   ============ */

export const NotificationContext =
  createContext<NotificationContextValue | null>(null);

/* ============
   Provider
   ============ */

export const NotificationProvider = ({
  children,
}: NotificationProviderProps): JSX.Element => {
  const [notifications, setNotifications] = useState<string[]>([]);

  // Configurar canal de notificação (Android)
  useEffect(() => {
    if (Platform.OS === "android") {
      Notifications.setNotificationChannelAsync("activity-reminders", {
        name: "Lembretes de Atividade",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#FF231F7C",
        lockscreenVisibility:
          Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: true,
      });
    }
  }, []);

  const scheduleActivityNotifications = async (
    activity: Activity
  ): Promise<string[]> => {
    const notificationIds: string[] = [];

    for (const dayOfWeek of activity.daysOfWeek) {
      const id = await scheduleDailyNotification(
        activity,
        activity.startTime,
        dayOfWeek,
        `Início: ${activity.name}`
      );

      if (id) {
        notificationIds.push(id);
      }
    }

    setNotifications((prev) => [...prev, ...notificationIds]);
    return notificationIds;
  };

  const scheduleDailyNotification = async (
    activity: Activity,
    time: string,
    dayOfWeek: number,
    title: string
  ): Promise<string | null> => {
    try {
      const [hour, minute] = time.split(":").map(Number);

      const now = new Date();
      const targetDate = new Date();

      const daysUntilTarget = (dayOfWeek - now.getDay() + 7) % 7;

      targetDate.setDate(now.getDate() + daysUntilTarget);
      targetDate.setHours(hour, minute, 0, 0);

      if (targetDate <= now) {
        targetDate.setDate(targetDate.getDate() + 7);
      }

      const trigger: Notifications.NotificationTriggerInput = {
        date: targetDate,
        repeats: true,
        channelId: "activity-reminders",
      };

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Lembrete de Atividade",
          body: `Você deveria: ${activity.name}`,
          sound: "default",
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger,
      });

      return notificationId;
    } catch (error) {
      console.error("Erro ao agendar notificação:", error);
      return null;
    }
  };

  const cancelNotification = async (notificationId: string): Promise<void> => {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    setNotifications((prev) => prev.filter((id) => id !== notificationId));
  };

  const cancelAllNotifications = async (): Promise<void> => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    setNotifications([]);
  };

  const checkAndShowActiveNotifications = async (
    activities: Activity[]
  ): Promise<void> => {
    await cancelAllNotifications();

    for (const activity of activities) {
      if (activity.isActive) {
        await scheduleActivityNotifications(activity);
      }
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        scheduleActivityNotifications,
        cancelNotification,
        cancelAllNotifications,
        checkAndShowActiveNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

/* ============
   Hook
   ============ */

export const useNotifications = (): NotificationContextValue => {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications deve ser usado dentro de NotificationProvider"
    );
  }

  return context;
};
