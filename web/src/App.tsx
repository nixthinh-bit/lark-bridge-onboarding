import { useCallback, useEffect, useState, type ReactNode } from "react";
import { apiGet } from "@/lib/api";
import { LANGS, offerLang, pickLang, useLang, useMessages, type Lang } from "@/lib/i18n";
import type { OnboardState, Status } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import { ProfilesView } from "@/views/ProfilesView";
import { ProfileDetail } from "@/views/ProfileDetail";
import { OnboardWizard } from "@/views/OnboardWizard";

export function App() {
  const m = useMessages();
  const lang = useLang();
  const [onboard, setOnboard] = useState<OnboardState | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const os = await apiGet<OnboardState>("/api/onboard/state");
      offerLang(os.lang);
      setOnboard(os);
      if (os.hasConfig) {
        setStatus(await apiGet<Status>("/api/status").catch(() => null));
      }
      setError(null);
    } catch (e) {
      setError(String((e as Error).message ?? e));
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  if (error) return <Shell><p className="text-destructive text-sm">{m.loadFailed(error)}</p></Shell>;
  if (!onboard) return <Shell><p className="text-muted-foreground text-sm">{m.loading}</p></Shell>;

  if (!onboard.hasConfig) {
    return (
      <Shell>
        <Card>
          <CardHeader><CardTitle>{m.setupTitle}</CardTitle></CardHeader>
          <CardContent>
            <OnboardWizard onCreated={() => void refresh()} />
          </CardContent>
        </Card>
        <Toaster />
      </Shell>
    );
  }

  return (
    <Shell>
      {selected ? (
        <ProfileDetail key={lang} profile={selected} onBack={() => { setSelected(null); void refresh(); }} />
      ) : (
        <>
          <ProfilesView onOpen={setSelected} />
          {status && (
            <p className="mt-6 text-xs text-muted-foreground">
              {m.footer(status.version, status.online)}
            </p>
          )}
        </>
      )}
      <Toaster />
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const m = useMessages();
  const lang = useLang();
  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="mb-4 flex justify-end">
        <Select value={lang} onValueChange={(v) => pickLang(v as Lang)}>
          <SelectTrigger className="h-8 w-[130px]" aria-label={m.language}><SelectValue /></SelectTrigger>
          <SelectContent>
            {LANGS.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {children}
    </div>
  );
}
