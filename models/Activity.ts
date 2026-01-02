export type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;
// 0 = domingo, 6 = sábado

export interface ActivityParams {
  id: string;
  name: string;
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  daysOfWeek: WeekDay[];
  isActive?: boolean;
}

export class Activity {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  daysOfWeek: WeekDay[];
  isActive: boolean;

  constructor({
    id,
    name,
    startTime,
    endTime,
    daysOfWeek,
    isActive = true,
  }: ActivityParams) {
    this.id = id;
    this.name = name;
    this.startTime = startTime;
    this.endTime = endTime;
    this.daysOfWeek = daysOfWeek;
    this.isActive = isActive;
  }

  isScheduledForToday(): boolean {
    const today = new Date().getDay() as WeekDay;
    return this.daysOfWeek.includes(today);
  }

  isCurrentlyActive(): boolean {
    if (!this.isActive || !this.isScheduledForToday()) {
      return false;
    }

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const startMinutes = Activity.timeToMinutes(this.startTime);
    const endMinutes = Activity.timeToMinutes(this.endTime);

    return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
  }

  static timeToMinutes(time: string): number {
    const [hour, minute] = time.split(":").map(Number);
    return hour * 60 + minute;
  }
}
