import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { apiGet, apiPost } from "@/lib/api";
import { useMessages } from "@/lib/i18n";
import type { ProfileInfo } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/sonner";
import { OnboardWizard } from "./OnboardWizard";

export function ProfilesView({ onOpen }: { onOpen: (profile: string) => void }) {
  const m = useMessages();
  const [profiles, setProfiles] = useState<ProfileInfo[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [stopTarget, setStopTarget] = useState<string | null>(null);
  const [stopping, setStopping] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const load = () =>
    apiGet<{ profiles: ProfileInfo[] }>("/api/profiles")
      .then((d) => { setProfiles(d.profiles); setError(null); })
      .catch((e) => setError(String(e.message ?? e)));

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  async function start(name: string, e: React.MouseEvent) {
    e.stopPropagation();
    setBusy(name);
    try {
      await apiPost("/api/profiles/start", { profile: name });
      toast.success(m.started(name));
      load();
    } catch (err) {
      toast.error(String((err as Error).message ?? err));
    } finally {
      setBusy(null);
    }
  }

  async function confirmStop() {
    if (!stopTarget) return;
    setStopping(true);
    try {
      await apiPost("/api/profiles/stop", { profile: stopTarget });
      toast.success(m.stopped(stopTarget));
      setStopTarget(null);
      setTimeout(load, 500);
    } catch (e) {
      toast.error(String((e as Error).message ?? e));
    } finally {
      setStopping(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{m.listTitle}</h1>
          <p className="text-sm text-muted-foreground">{m.listHint}</p>
        </div>
        <Button onClick={() => setCreating(true)}>{m.newBot}</Button>
      </div>
      {error && <p className="text-destructive text-sm">{m.loadFailed(error)}</p>}

      <div className="space-y-2">
        {profiles?.length === 0 && (
          <p className="rounded-lg border p-6 text-center text-sm text-muted-foreground">
            {m.listEmpty}
          </p>
        )}
        {profiles?.map((p) => (
          <button
            key={p.name}
            onClick={() => onOpen(p.name)}
            className="flex w-full items-center gap-3 rounded-lg border p-4 text-left transition-colors hover:bg-accent"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{p.botName ?? p.name}</span>
                {p.botName && p.botName !== p.name && (
                  <span className="text-sm text-muted-foreground">{p.name}</span>
                )}
                <Badge variant="secondary">{p.agentKind}</Badge>
                {p.running ? <Badge variant="success">{m.online}</Badge> : <Badge variant="outline">{m.offline}</Badge>}
              </div>
            </div>
            {p.running ? (
              <Button
                variant="destructive"
                size="sm"
                onClick={(e) => { e.stopPropagation(); setStopTarget(p.name); }}
              >
                {m.stop}
              </Button>
            ) : (
              <Button variant="outline" size="sm" disabled={busy === p.name} onClick={(e) => start(p.name, e)}>
                {busy === p.name ? m.starting : m.start}
              </Button>
            )}
            <ChevronRight className="text-muted-foreground" />
          </button>
        ))}
      </div>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{m.newBot}</DialogTitle>
          </DialogHeader>
          <OnboardWizard
            onCreated={(name) => {
              setCreating(false);
              load();
              onOpen(name);
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!stopTarget} onOpenChange={(o) => !o && setStopTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{m.stopTitle(stopTarget ?? "")}</DialogTitle>
            <DialogDescription>
              {m.stopBody}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStopTarget(null)} disabled={stopping}>{m.cancel}</Button>
            <Button variant="destructive" onClick={confirmStop} disabled={stopping}>
              {stopping ? m.stopping : m.stop}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
