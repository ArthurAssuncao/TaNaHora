import dayjs from "dayjs";
import "dayjs/locale/pt-br";
import customParseFormat from "dayjs/plugin/customParseFormat";

dayjs.extend(customParseFormat);
dayjs.locale("pt-br");

export const dateUtils = {
  formatTime(timeString: string) {
    return dayjs(timeString, "HH:mm").format("HH:mm");
  },

  getDayName(dayNumber: number) {
    const days = [
      "Domingo",
      "Segunda-feira",
      "Terça-feira",
      "Quarta-feira",
      "Quinta-feira",
      "Sexta-feira",
      "Sábado",
    ];
    return days[dayNumber];
  },

  getCurrentTimeInMinutes() {
    const now = dayjs();
    return now.hour() * 60 + now.minute();
  },

  isTimeBetween(startTime: string, endTime: string, currentTime: number) {
    const [startHour, startMinute] = startTime.split(":").map(Number);
    const [endHour, endMinute] = endTime.split(":").map(Number);

    const startTimeInMinutes = startHour * 60 + startMinute;
    const endTimeInMinutes = endHour * 60 + endMinute;

    return currentTime >= startTimeInMinutes && currentTime <= endTimeInMinutes;
  },

  getNextOccurrence(dayOfWeek: number, time: string) {
    const now = dayjs();
    const [hour, minute] = time.split(":").map(Number);

    let targetDate = now
      .day(dayOfWeek)
      .hour(hour)
      .minute(minute)
      .second(0)
      .millisecond(0);

    if (targetDate.isBefore(now)) {
      targetDate = targetDate.add(7, "day");
    }

    return targetDate.toDate();
  },
};
