import * as Crypto from "expo-crypto";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Activity, WeekDay } from "@/models/Activity";
import { useNotifications } from "@/services/notificationService";
import { storageService } from "@/services/storageService";

const DAYS_OF_WEEK: { id: WeekDay; label: string; full: string }[] = [
  { id: 0, label: "Dom", full: "Domingo" },
  { id: 1, label: "Seg", full: "Segunda" },
  { id: 2, label: "Ter", full: "Terça" },
  { id: 3, label: "Qua", full: "Quarta" },
  { id: 4, label: "Qui", full: "Quinta" },
  { id: 5, label: "Sex", full: "Sexta" },
  { id: 6, label: "Sáb", full: "Sábado" },
];

export default function AddActivityScreen() {
  const { checkAndShowActiveNotifications } = useNotifications();

  const [name, setName] = useState("");
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("09:00");
  const [selectedDays, setSelectedDays] = useState<WeekDay[]>([]);

  function toggleDay(dayId: WeekDay) {
    setSelectedDays((prev) =>
      prev.includes(dayId)
        ? prev.filter((id) => id !== dayId)
        : [...prev, dayId]
    );
  }

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert("Erro", "Por favor, insira um nome para a atividade");
      return;
    }

    if (selectedDays.length === 0) {
      Alert.alert("Erro", "Selecione pelo menos um dia da semana");
      return;
    }

    if (startTime >= endTime) {
      Alert.alert(
        "Erro",
        "O horário de início deve ser anterior ao horário de fim"
      );
      return;
    }

    const activity = new Activity({
      id: Crypto.randomUUID(),
      name: name.trim(),
      startTime,
      endTime,
      daysOfWeek: [...selectedDays].sort((a, b) => a - b),
      isActive: true,
    });

    const saved = await storageService.addActivity(activity);

    if (!saved) {
      Alert.alert("Erro", "Não foi possível salvar a atividade");
      return;
    }

    const activities = await storageService.loadActivities();
    await checkAndShowActiveNotifications(activities);

    Alert.alert("Sucesso", "Atividade salva com sucesso", [
      {
        text: "OK",
        onPress: () => router.back(),
      },
    ]);
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.label}>Nome da Atividade</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Ex: Estudar React Native"
          placeholderTextColor="#999"
        />

        <View style={styles.timeContainer}>
          <View style={styles.timeInput}>
            <Text style={styles.label}>Horário de Início</Text>
            <TextInput
              style={styles.input}
              value={startTime}
              onChangeText={setStartTime}
              placeholder="HH:mm"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.timeInput}>
            <Text style={styles.label}>Horário de Fim</Text>
            <TextInput
              style={styles.input}
              value={endTime}
              onChangeText={setEndTime}
              placeholder="HH:mm"
              placeholderTextColor="#999"
            />
          </View>
        </View>

        <Text style={styles.label}>Repetir nos dias</Text>

        <View style={styles.daysContainer}>
          {DAYS_OF_WEEK.map((day) => {
            const selected = selectedDays.includes(day.id);

            return (
              <TouchableOpacity
                key={day.id}
                style={[styles.dayButton, selected && styles.dayButtonSelected]}
                onPress={() => toggleDay(day.id)}
              >
                <Text
                  style={[
                    styles.dayButtonText,
                    selected && styles.dayButtonTextSelected,
                  ]}
                >
                  {day.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Salvar Atividade</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  form: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
  },
  timeContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timeInput: {
    flex: 1,
    marginHorizontal: 5,
  },
  daysContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  dayButton: {
    width: "13%",
    aspectRatio: 1,
    borderRadius: 25,
    backgroundColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 5,
  },
  dayButtonSelected: {
    backgroundColor: "#4CAF50",
  },
  dayButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  dayButtonTextSelected: {
    color: "white",
  },
  saveButton: {
    backgroundColor: "#2196F3",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
  },
  saveButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
});
