import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import {
  ALARM_SOUND_OPTIONS,
  type AlarmSoundType,
  playAlarmSound,
} from "@/utils/sound";
import { Bell, BellOff, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Alarm {
  id: string;
  time: string; // "HH:MM"
  label: string;
  enabled: boolean;
  triggered: boolean;
  sound: AlarmSoundType;
}

export default function AlarmComponent() {
  const [alarms, setAlarms] = useState<Alarm[]>([
    {
      id: "1",
      time: "07:00",
      label: "Morning",
      enabled: true,
      triggered: false,
      sound: "bell",
    },
    {
      id: "2",
      time: "12:30",
      label: "Lunch break",
      enabled: false,
      triggered: false,
      sound: "beep",
    },
  ]);
  const [newTime, setNewTime] = useState("08:00");
  const [newLabel, setNewLabel] = useState("");
  const [newSound, setNewSound] = useState<AlarmSoundType>("beep");
  const [dialogOpen, setDialogOpen] = useState(false);

  const checkIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    checkIntervalRef.current = setInterval(() => {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const currentSeconds = now.getSeconds();

      setAlarms((prev) =>
        prev.map((alarm) => {
          if (
            alarm.enabled &&
            !alarm.triggered &&
            alarm.time === currentTime &&
            currentSeconds === 0
          ) {
            playAlarmSound(alarm.sound);
            return { ...alarm, triggered: true };
          }
          // Reset triggered when time passes
          if (alarm.triggered && alarm.time !== currentTime) {
            return { ...alarm, triggered: false };
          }
          return alarm;
        }),
      );
    }, 1000);

    return () => {
      if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
    };
  }, []);

  const addAlarm = () => {
    if (!newTime) return;
    setAlarms((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        time: newTime,
        label: newLabel || "Alarm",
        enabled: true,
        triggered: false,
        sound: newSound,
      },
    ]);
    setNewLabel("");
    setNewSound("beep");
    setDialogOpen(false);
  };

  const deleteAlarm = (id: string) => {
    setAlarms((prev) => prev.filter((a) => a.id !== id));
  };

  const toggleAlarm = (id: string) => {
    setAlarms((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, enabled: !a.enabled, triggered: false } : a,
      ),
    );
  };

  const dismissAlarm = (id: string) => {
    setAlarms((prev) =>
      prev.map((a) => (a.id === id ? { ...a, triggered: false } : a)),
    );
  };

  return (
    <div data-ocid="alarm.panel" className="flex flex-col gap-6">
      {/* Header + Add button */}
      <div className="card-elevated bg-card rounded-2xl p-6 flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest block">
            [Alarm]
          </span>
          <p className="text-sm text-muted-foreground mt-1">
            {alarms.filter((a) => a.enabled).length} active alarm
            {alarms.filter((a) => a.enabled).length !== 1 ? "s" : ""}
          </p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              data-ocid="alarm.open_modal_button"
              className="bg-primary text-primary-foreground hover:opacity-90 rounded-full font-semibold gap-2"
            >
              <Plus className="w-4 h-4" /> Add Alarm
            </Button>
          </DialogTrigger>
          <DialogContent
            data-ocid="alarm.dialog"
            className="bg-card border-border rounded-2xl"
          >
            <DialogHeader>
              <DialogTitle className="text-foreground">New Alarm</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4 py-2">
              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="alarm-time"
                  className="text-muted-foreground text-sm"
                >
                  Time
                </Label>
                <Input
                  data-ocid="alarm.input"
                  id="alarm-time"
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="clock-font font-bold text-lg"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="alarm-label"
                  className="text-muted-foreground text-sm"
                >
                  Label (optional)
                </Label>
                <Input
                  id="alarm-label"
                  type="text"
                  placeholder="e.g. Wake up"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addAlarm()}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label className="text-muted-foreground text-sm">Sound</Label>
                <div className="flex gap-2 flex-wrap">
                  {ALARM_SOUND_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setNewSound(opt.value)}
                      className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                        newSound === opt.value
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground hover:bg-primary/20"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => playAlarmSound(newSound)}
                  className="text-xs text-primary underline self-start mt-1"
                >
                  Preview sound
                </button>
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  data-ocid="alarm.confirm_button"
                  onClick={addAlarm}
                  className="flex-1 bg-primary text-primary-foreground hover:opacity-90 rounded-full font-semibold"
                >
                  Add Alarm
                </Button>
                <Button
                  data-ocid="alarm.cancel_button"
                  variant="secondary"
                  onClick={() => setDialogOpen(false)}
                  className="rounded-full"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Alarm list */}
      {alarms.length > 0 ? (
        <ScrollArea className="max-h-[480px]">
          <div className="flex flex-col gap-3">
            {alarms.map((alarm, i) => (
              <div
                key={alarm.id}
                data-ocid={`alarm.item.${i + 1}`}
                className={`card-elevated bg-card rounded-xl p-5 flex items-center gap-4 transition-all ${
                  alarm.triggered ? "ring-2 ring-primary flash-alert" : ""
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {alarm.enabled ? (
                      <Bell className="w-4 h-4 text-primary flex-shrink-0" />
                    ) : (
                      <BellOff className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    )}
                    <span
                      className={`clock-font neon-text font-bold text-2xl tabular-nums ${
                        alarm.enabled
                          ? "text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {alarm.time}
                    </span>
                    {alarm.triggered && (
                      <span className="text-xs font-bold text-primary animate-pulse ml-1">
                        🔔 Ringing!
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 pl-6">
                    <p className="text-sm text-muted-foreground truncate">
                      {alarm.label}
                    </p>
                    <span className="text-xs text-muted-foreground/60 bg-muted/30 px-2 py-0.5 rounded-full">
                      {ALARM_SOUND_OPTIONS.find((o) => o.value === alarm.sound)
                        ?.label ?? "Beep"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  {alarm.triggered && (
                    <Button
                      onClick={() => dismissAlarm(alarm.id)}
                      size="sm"
                      className="bg-primary text-primary-foreground rounded-full text-xs font-semibold"
                    >
                      Dismiss
                    </Button>
                  )}
                  <Switch
                    data-ocid={"alarm.switch"}
                    checked={alarm.enabled}
                    onCheckedChange={() => toggleAlarm(alarm.id)}
                    aria-label={`Toggle ${alarm.label}`}
                  />
                  <Button
                    data-ocid={`alarm.delete_button.${i + 1}`}
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteAlarm(alarm.id)}
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full"
                    aria-label={`Delete ${alarm.label}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      ) : (
        <div
          data-ocid="alarm.empty_state"
          className="card-elevated bg-card rounded-2xl p-12 flex flex-col items-center gap-3 text-center"
        >
          <Bell className="w-12 h-12 text-muted-foreground" />
          <p className="text-muted-foreground font-medium">No alarms set</p>
          <p className="text-sm text-muted-foreground">
            Tap <span className="text-primary font-semibold">Add Alarm</span> to
            get started
          </p>
        </div>
      )}
    </div>
  );
}
