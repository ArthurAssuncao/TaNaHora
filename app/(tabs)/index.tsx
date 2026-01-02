import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Activity, WeekDay } from "@/models/Activity";
import { useNotifications } from "@/services/notificationService";
import { storageService } from "@/services/storageService";

const DAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export default function HomeScreen() {
  const { rescheduleAllActivities } = useNotifications();

  const [activities, setActivities] = useState<Activity[]>([]);
  const [currentActivities, setCurrentActivities] = useState<Activity[]>([]);

  const loadActivities = useCallback(async () => {
    const loaded = await storageService.loadActivities();
    setActivities(loaded);

    const activeNow = loaded.filter((activity) => activity.isCurrentlyActive());

    setCurrentActivities(activeNow);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadActivities();
    }, [loadActivities])
  );

  async function toggleActivityStatus(activity: Activity) {
    const updated = new Activity({
      id: activity.id,
      name: activity.name,
      startTime: activity.startTime,
      endTime: activity.endTime,
      daysOfWeek: activity.daysOfWeek,
      isActive: !activity.isActive,
    });

    const saved = await storageService.updateActivity(updated);

    if (!saved) {
      return;
    }

    const allActivities = await storageService.loadActivities();
    await rescheduleAllActivities(allActivities);
    await loadActivities();
  }

  function deleteActivity(activityId: string) {
    Alert.alert("Confirmar", "Tem certeza que deseja excluir esta atividade?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          await storageService.removeActivity(activityId);
          const allActivities = await storageService.loadActivities();
          await rescheduleAllActivities(allActivities);
          await loadActivities();
        },
      },
    ]);
  }

  const today = new Date().getDay() as WeekDay;
  const todayActivities = activities.filter((activity) =>
    activity.daysOfWeek.includes(today)
  );

  const renderActivityItem = ({ item }: { item: Activity }) => (
    <View style={styles.activityCard}>
      <View style={styles.activityInfo}>
        <Text style={styles.activityName}>{item.name}</Text>

        <Text style={styles.activityTime}>
          {item.startTime} até {item.endTime}
        </Text>

        <Text style={styles.activityDays}>
          Dias: {item.daysOfWeek.map((d) => DAY_LABELS[d]).join(", ")}
        </Text>
      </View>

      <View style={styles.activityActions}>
        <TouchableOpacity
          style={[
            styles.toggleButton,
            item.isActive
              ? styles.toggleButtonActive
              : styles.toggleButtonInactive,
          ]}
          onPress={() => toggleActivityStatus(item)}
        >
          <Text style={styles.toggleButtonText}>
            {item.isActive ? "Ativa" : "Inativa"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteActivity(item.id)}
        >
          <Text style={styles.deleteButtonText}>Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Lembretes de Atividade</Text>

        {currentActivities.length > 0 && (
          <View style={styles.currentActivities}>
            <Text style={styles.currentActivitiesTitle}>
              Atividades no momento ({currentActivities.length})
            </Text>

            {currentActivities.map((activity) => (
              <Text key={activity.id} style={styles.currentActivity}>
                • {activity.name} ({activity.startTime} até {activity.endTime})
              </Text>
            ))}
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push("/add-activity")}
        >
          <Text style={styles.addButtonText}>+ Nova Atividade</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.listButton}
          onPress={() => router.push("/activities-list")}
        >
          <Text style={styles.listButtonText}>Ver Todas</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Atividades de Hoje</Text>

      {todayActivities.length > 0 ? (
        <FlatList
          data={todayActivities}
          renderItem={renderActivityItem}
          keyExtractor={(item) => item.id}
          style={styles.list}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>
            Nenhuma atividade agendada para hoje.
          </Text>
          <Text style={styles.emptyStateSubtext}>
            Adicione uma nova atividade para começar.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#2196F3",
    padding: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
    marginBottom: 10,
  },
  currentActivities: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
  },
  currentActivitiesTitle: {
    color: "white",
    fontWeight: "600",
    marginBottom: 5,
  },
  currentActivity: {
    color: "white",
    marginLeft: 5,
  },
  actions: {
    flexDirection: "row",
    padding: 20,
    justifyContent: "space-around",
  },
  addButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    alignItems: "center",
  },
  addButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  listButton: {
    backgroundColor: "#FF9800",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    flex: 1,
    marginLeft: 10,
    alignItems: "center",
  },
  listButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginHorizontal: 20,
    marginBottom: 10,
    color: "#333",
  },
  list: {
    paddingHorizontal: 20,
  },
  activityCard: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 3,
  },
  activityInfo: {
    flex: 1,
  },
  activityName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  activityDays: {
    fontSize: 12,
    color: "#888",
  },
  activityActions: {
    alignItems: "flex-end",
  },
  toggleButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
    marginBottom: 5,
  },
  toggleButtonActive: {
    backgroundColor: "#4CAF50",
  },
  toggleButtonInactive: {
    backgroundColor: "#F44336",
  },
  toggleButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  deleteButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: "#FF5722",
    borderRadius: 4,
  },
  deleteButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
  },
});
