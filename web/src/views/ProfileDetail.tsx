import { useCallback, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { apiGet, apiPost } from "@/lib/api";
import { useMessages } from "@/lib/i18n";
import type { BotInfo, ProfileInfo } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/sonner";
import { ConfigView } from "./ConfigView";

function uptime(ms: number): string {
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h${m % 60}m`;
  return `${Math.floor(h / 24)}d${h % 24}h`;
}

export function ProfileDetail({ profile, onBack }: { profile: string; onBack: () => void }) {
  const m = useMessages();
  const [info, setInfo] = useState<ProfileInfo | null>(null);
  const [bots, setBots] = useState<BotInfo[]>([]);
  const [confirm, setConfirm] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [starting, setStarting] = useState(false);

  const loadRuntime = useCallback(async () => {
    const [pr, bt] = await Promise.all([
      apiGet<{ profiles: ProfileInfo[] }>("/api/profiles").catch(() => ({ profiles: [] })),
      apiGet<{ bots: BotInfo[] }>("/api/bots").catch(() => ({ bots: [] })),
    ]);
    setInfo(pr.profiles.find((p) => p.name === profile) ?? null);
    setBots(bt.bots.filter((b) => b.profileName === profile));
  }, [profile]);

  useEffect(() => {
    void loadRuntime();
    const t = setInterval(loadRuntime, 5000);
    return () => clearInterval(t);
  }, [loadRuntime]);

  async function confirmStop() {
    setStopping(true);
    try {
      await apiPost("/api/profiles/stop", { profile });
      toast.success(m.stopped(profile));
      setConfirm(false);
      setTimeout(loadRuntime, 500);
    } catch (e) {
      toast.error(String((e as Error).message ?? e));
    } finally {
      setStopping(false);
    }
  }

  async function start() {
    setStarting(true);
    try {
      await apiPost("/api/profiles/start", { profile });
      toast.success(m.started(profile));
      setTimeout(loadRuntime, 500);
    } catch (e) {
      toast.error(String((e as Error).message ?? e));
    } finally {
      setStarting(false);
    }
  }

  const running = info?.running ?? bots.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="icon" onClick={onBack} aria-label={m.back}>
          <ArrowLeft />
        </Button>
        <h1 className="text-3xl font-extrabold tracking-tight">{bots[0]?.botName ?? info?.botName ?? profile}</h1>
        {info && <Badge variant="secondary">{info.agentKind}</Badge>}
        {running ? <Badge variant="success">{m.online}</Badge> : <Badge variant="outline">{m.offline}</Badge>}
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>{m.statusTitle}</CardTitle>
          {running && (
            <Button variant="destructive" size="sm" onClick={() => setConfirm(true)}>{m.stop}</Button>
          )}
        </CardHeader>
        <CardContent>
          {bots.length === 0 ? (
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">{m.statusOff}</p>
              <Button size="sm" disabled={starting} onClick={start}>{starting ? m.starting : m.start}</Button>
            </div>
          ) : (
            <div className="space-y-2">
              {bots.map((b) => (
                <div key={b.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-muted px-4 py-3 text-sm">
                  <div>
                  <span className="font-medium">{b.botName ?? m.connecting}</span>
                  <span className="text-muted-foreground"> · {m.runningFor(uptime(b.uptimeMs))}</span>
                  </div>
                  {b.chatUrl && (
                    <a href={b.chatUrl} target="_blank" rel="noreferrer" className="ml-auto text-primary underline">
                      {m.openChat}
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ConfigView profile={profile} />

      <Dialog open={confirm} onOpenChange={(o) => !o && setConfirm(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{m.stopTitle(profile)}</DialogTitle>
            <DialogDescription>
              {m.stopBody}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(false)} disabled={stopping}>{m.cancel}</Button>
            <Button variant="destructive" onClick={confirmStop} disabled={stopping}>
              {stopping ? m.stopping : m.stop}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
