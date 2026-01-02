import { Activity } from "@/models/Activity";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ACTIVITIES_KEY = "@activities";

async function saveActivities(activities: Activity[]): Promise<boolean> {
  try {
    const jsonValue = JSON.stringify(activities);
    await AsyncStorage.setItem(ACTIVITIES_KEY, jsonValue);
    return true;
  } catch (error) {
    console.error("Erro ao salvar atividades:", error);
    return false;
  }
}

async function loadActivities(): Promise<Activity[]> {
  try {
    const jsonValue = await AsyncStorage.getItem(ACTIVITIES_KEY);

    if (!jsonValue) {
      return [];
    }

    const parsed = JSON.parse(jsonValue) as Activity[];

    return parsed.map(
      (activity) =>
        new Activity({
          id: activity.id,
          name: activity.name,
          startTime: activity.startTime,
          endTime: activity.endTime,
          daysOfWeek: activity.daysOfWeek,
          isActive: activity.isActive,
        })
    );
  } catch (error) {
    console.error("Erro ao carregar atividades:", error);
    return [];
  }
}

async function addActivity(activity: Activity): Promise<boolean> {
  const activities = await loadActivities();
  activities.push(activity);
  return saveActivities(activities);
}

async function updateActivity(updatedActivity: Activity): Promise<boolean> {
  const activities = await loadActivities();
  const index = activities.findIndex(
    (activity) => activity.id === updatedActivity.id
  );

  if (index === -1) {
    return false;
  }

  activities[index] = updatedActivity;
  return saveActivities(activities);
}

async function removeActivity(activityId: string): Promise<boolean> {
  const activities = await loadActivities();
  const filteredActivities = activities.filter(
    (activity) => activity.id !== activityId
  );
  return saveActivities(filteredActivities);
}

export const storageService = {
  saveActivities,
  loadActivities,
  addActivity,
  updateActivity,
  removeActivity,
};
