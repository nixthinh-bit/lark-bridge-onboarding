import { useCallback, useEffect, useState, type ReactNode } from "react";
import { apiGet } from "@/lib/api";
import logo from "@/assets/lark-logo.png";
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

  if (error) return <Shell><Card><CardContent className="pt-6 text-sm text-destructive">{m.loadFailed(error)}</CardContent></Card></Shell>;
  if (!onboard) return <Shell><p className="text-sm text-on-bg-muted">{m.loading}</p></Shell>;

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
            <p className="mt-8 text-center text-xs text-on-bg-muted">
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
    <div className="mx-auto max-w-3xl px-5 pb-12 pt-5">
      <header className="mb-8 flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-lg font-extrabold">
          <img src={logo} alt="" className="size-7 rounded-lg bg-white p-1" />
          <span>Lark <b className="text-[#ffd7bd]">Bridge</b></span>
        </span>
        <Select value={lang} onValueChange={(v) => pickLang(v as Lang)}>
          <SelectTrigger className="h-9 w-[140px] rounded-full border-white/30 bg-white/15 text-white" aria-label={m.language}><SelectValue /></SelectTrigger>
          <SelectContent>
            {LANGS.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
      </header>
      {children}
    </div>
  );
}
