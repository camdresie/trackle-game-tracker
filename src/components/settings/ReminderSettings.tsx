import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { toast } from 'sonner';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Preferences } from '@capacitor/preferences';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';

const REMINDER_ID = 1;
const STORAGE_KEY = 'daily_reminder';
const DEFAULT_TIME = '19:00';

interface ReminderPrefs {
  enabled: boolean;
  time: string; // "HH:mm", device local time
}

const scheduleReminder = async (time: string) => {
  const [hour, minute] = time.split(':').map(Number);
  await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] });
  await LocalNotifications.schedule({
    notifications: [
      {
        id: REMINDER_ID,
        title: 'Trackle',
        body: "Don't forget to log today's scores!",
        schedule: { on: { hour, minute }, allowWhileIdle: true },
      },
    ],
  });
};

// A daily "log your scores" notification, scheduled on the device itself.
// Only exists in the native app; renders nothing on the website.
const ReminderSettings = () => {
  const isNative = Capacitor.isNativePlatform();
  const [prefs, setPrefs] = useState<ReminderPrefs>({ enabled: false, time: DEFAULT_TIME });

  useEffect(() => {
    if (!isNative) return;
    Preferences.get({ key: STORAGE_KEY }).then(({ value }) => {
      if (value) setPrefs(JSON.parse(value));
    });
  }, [isNative]);

  if (!isNative) return null;

  const save = async (next: ReminderPrefs) => {
    try {
      if (next.enabled) {
        const { display } = await LocalNotifications.requestPermissions();
        if (display !== 'granted') {
          toast.error('Notifications are turned off for Trackle. Enable them in the iPhone Settings app.');
          return;
        }
        await scheduleReminder(next.time);
      } else {
        await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] });
      }
      await Preferences.set({ key: STORAGE_KEY, value: JSON.stringify(next) });
      setPrefs(next);
    } catch (error) {
      console.error('Error updating reminder:', error);
      toast.error('Could not update the reminder');
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-lg font-medium">Daily reminder</h3>
        <p className="text-sm text-muted-foreground">
          Get a notification each day to log your scores
        </p>
      </div>

      <div className="border p-4 rounded-lg space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bell className="h-5 w-5" />
            <p className="font-medium">Remind me</p>
          </div>
          <Switch
            id="reminder-toggle"
            aria-label="Daily reminder"
            checked={prefs.enabled}
            onCheckedChange={(enabled) => save({ ...prefs, enabled })}
          />
        </div>

        {prefs.enabled && (
          <div className="flex items-center justify-between">
            <label htmlFor="reminder-time" className="text-sm text-muted-foreground">Time</label>
            <Input
              id="reminder-time"
              type="time"
              className="w-32"
              value={prefs.time}
              onChange={(e) => e.target.value && save({ ...prefs, time: e.target.value })}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ReminderSettings;
