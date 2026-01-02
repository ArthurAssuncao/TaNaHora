import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, StyleSheet, Switch, Text, View } from "react-native";

import { Activity } from "@/models/Activity";
import { useNotifications } from "@/services/notificationService";
import { storageService } from "@/services/storageService";

export default function ActivitiesListScreen() {
  const { checkAndShowActiveNotifications } = useNotifications();

  const [activities, setActivities] = useState<Activity[]>([]);

  const loadActivities = async () => {
    const stored = await storageService.loadActivities();
    setActivities(stored);
  };

  useFocusEffect(
    useCallback(() => {
      loadActivities();
    }, [])
  );

  async function toggleActivity(activity: Activity) {
    const updated = new Activity({
      id: activity.id,
      name: activity.name,
      startTime: activity.startTime,
      endTime: activity.endTime,
      daysOfWeek: activity.daysOfWeek,
      isActive: !activity.isActive,
    });

    const saved = await storageService.updateActivity(updated);

    if (saved) {
      const updatedList = await storageService.loadActivities();
      setActivities(updatedList);
      await checkAndShowActiveNotifications(updatedList);
    }
  }

  function formatDays(days: number[]) {
    const names = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    return days.map((d) => names[d]).join(", ");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Todas as Atividades ({activities.length})
      </Text>

      {activities.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            Nenhuma atividade cadastrada ainda.
          </Text>
        </View>
      ) : (
        <FlatList<Activity>
          data={activities}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }: { item: Activity }) => (
            <View style={styles.item}>
              <View style={styles.itemInfo}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.details}>
                  ⏰ {item.startTime} - {item.endTime}
                </Text>
                <Text style={styles.details}>
                  📅 {formatDays(item.daysOfWeek)}
                </Text>
                <Text style={styles.status}>
                  Status: {item.isActive ? "Ativa" : "Inativa"}
                </Text>
              </View>

              <Switch
                value={item.isActive}
                onValueChange={() => toggleActivity(item)}
              />
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    padding: 20,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  list: {
    padding: 20,
  },
  item: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 15,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 3,
  },
  itemInfo: {
    flex: 1,
    marginRight: 10,
  },
  name: {
    fontSize: 16,
    fontWeight: "bold",
  },
  details: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  status: {
    fontSize: 12,
    color: "#888",
    marginTop: 6,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
  },
});
