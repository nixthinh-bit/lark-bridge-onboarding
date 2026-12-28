import { useEffect, useState, type ReactNode } from "react";
import { QRCodeSVG } from "qrcode.react";
import { apiGet, apiPost } from "@/lib/api";
import { LANGS, useMessages, type Lang } from "@/lib/i18n";
import type {
  ConfigView as ConfigData,
  DeviceLogin,
  KnownChat,
  UserAuthStatus,
  UserChat,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/sonner";

export function ConfigView({ profile }: { profile: string }) {
  const m = useMessages();
  const [cfg, setCfg] = useState<ConfigData | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // chat_id → display name, for the allowed-chats list. Seeded from the bot's
  // known chats and topped up with names captured when adding from the picker.
  const [chatNames, setChatNames] = useState<Record<string, string>>({});

  const load = () =>
    apiGet<ConfigData>(`/api/config?profile=${encodeURIComponent(profile)}`)
      .then((c) => {
        setCfg(c);
        setError(null);
      })
      .catch((e) => setError(String(e.message ?? e)));

  const loadChatNames = () =>
    apiGet<{ chats: { id: string; name: string }[] }>(`/api/chats?profile=${encodeURIComponent(profile)}`)
      .then((r) => setChatNames((m) => ({ ...m, ...Object.fromEntries(r.chats.map((c) => [c.id, c.name])) })))
      .catch(() => {});

  useEffect(() => {
    setCfg(null);
    setChatNames({});
    load();
    void loadChatNames();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  if (error) return <p className="block-3d rounded-[28px] bg-card p-6 text-sm text-destructive">{m.loadFailed(error)}</p>;
  if (!cfg) return <p className="text-sm text-on-bg-muted">{m.loading}</p>;

  const set = <K extends keyof ConfigData>(k: K, v: ConfigData[K]) =>
    setCfg({ ...cfg, [k]: v });
  const team = cfg.mode === "team";

  async function save() {
    if (!cfg) return;
    setSaving(true);
    try {
      const next = await apiPost<ConfigData>(`/api/config?profile=${encodeURIComponent(profile)}`, {
        mode: cfg.mode,
        lang: cfg.lang,
        model: cfg.model,
        messageReply: cfg.messageReply,
        showToolCalls: cfg.showToolCalls,
        cotMessages: cfg.cotMessages,
        maxConcurrentRuns: cfg.maxConcurrentRuns,
        runIdleTimeoutMinutes: cfg.runIdleTimeoutMinutes,
        requireMentionInGroup: cfg.requireMentionInGroup,
        larkCliIdentity: cfg.larkCliIdentity,
      });
      setCfg(next);
      toast.success(next.live ? m.savedLive : m.savedLater);
    } catch (e) {
      toast.error(String((e as Error).message ?? e));
    } finally {
      setSaving(false);
    }
  }

  async function access(action: "add" | "remove", kind: "user" | "admin" | "chat", id: string) {
    if (!id.trim()) return;
    try {
      const acc = await apiPost<ConfigData["access"]>(
        `/api/access?profile=${encodeURIComponent(profile)}`,
        { action, kind, id: id.trim() },
      );
      setCfg((c) => (c ? { ...c, access: acc } : c));
    } catch (e) {
      toast.error(String((e as Error).message ?? e));
    }
  }

  // Set (true/false) or clear (null = follow global) a chat's @-mention override.
  async function setMention(id: string, requireMention: boolean | null) {
    try {
      const acc = await apiPost<ConfigData["access"]>(
        `/api/access?profile=${encodeURIComponent(profile)}`,
        { action: "set-mention", kind: "chat", id, requireMention },
      );
      setCfg((c) => (c ? { ...c, access: acc } : c));
    } catch (e) {
      toast.error(String((e as Error).message ?? e));
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>{m.modeTitle}</CardTitle>
          <Badge variant={cfg.live ? "success" : "secondary"}>
            {cfg.live ? m.appliesLive : m.appliesLater}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-3">
          <Field label={m.mode} hint={m.modeHint}>
            <SelectRow value={cfg.mode} onChange={(v) => set("mode", v as ConfigData["mode"])}
              options={[["personal", m.personal], ["team", m.team]]} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{m.replyTitle}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Field label={m.botLang}>
            <SelectRow value={cfg.lang} onChange={(v) => set("lang", v as Lang)} options={LANGS} />
          </Field>
          <Field label={m.model}>
            <SelectRow value={cfg.model} onChange={(v) => set("model", v)}
              options={cfg.models.map((m) => [m.value, m.label])} />
          </Field>
          <Field label={m.reply}>
            <SelectRow value={cfg.messageReply} onChange={(v) => set("messageReply", v as ConfigData["messageReply"])}
              options={[["markdown", m.replyCard], ["text", m.replyText]]} />
          </Field>
          <ToggleRow label={m.tools} hint={m.toolsHint} checked={cfg.showToolCalls}
            onChange={(v) => set("showToolCalls", v)} />
          <Field label={m.cot}>
            <SelectRow value={cfg.cotMessages} onChange={(v) => set("cotMessages", v as ConfigData["cotMessages"])}
              options={[["off", m.off], ["brief", m.brief], ["detailed", m.detailed]]} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={m.concurrency}>
              <Input type="number" min={1} max={50} value={cfg.maxConcurrentRuns}
                onChange={(e) => set("maxConcurrentRuns", Number(e.target.value))} />
            </Field>
            <Field label={m.idle}>
              <Input type="number" min={0} max={120} value={cfg.runIdleTimeoutMinutes}
                onChange={(e) => set("runIdleTimeoutMinutes", Number(e.target.value))} />
            </Field>
          </div>
          <ToggleRow label={m.mention}
            hint={m.mentionHint}
            checked={cfg.requireMentionInGroup} onChange={(v) => set("requireMentionInGroup", v)} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{m.identityTitle}</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <SelectRow value={cfg.larkCliIdentity} onChange={(v) => set("larkCliIdentity", v as ConfigData["larkCliIdentity"])}
            options={[["bot-only", m.identityBot], ["user-default", m.identityUser]]} />
          <p className="text-xs text-muted-foreground">
            {m.identityHint}
          </p>
          {team && (
            <p className="text-xs text-primary">{m.identityTeam}</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{m.accessTitle}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-xs text-muted-foreground">{m.accessNote}</p>
          {team && (
            <p className="text-xs text-primary">{m.accessTeam}</p>
          )}
          <AccessList label={m.users} hint={m.idHint(m.inviteUser)} placeholder="ou_..." ids={cfg.access.allowedUsers}
            onAdd={(id) => access("add", "user", id)} onRemove={(id) => access("remove", "user", id)} />
          <Separator />
          <AllowedChats
            profile={profile}
            ids={cfg.access.allowedChats}
            chatRequireMention={cfg.access.chatRequireMention}
            chatNames={chatNames}
            globalRequire={cfg.requireMentionInGroup}
            onAdd={(id, name) => {
              void access("add", "chat", id);
              if (name) setChatNames((m) => ({ ...m, [id]: name }));
            }}
            onRemove={(id) => access("remove", "chat", id)}
            onSetMention={setMention}
          />
          <Separator />
          <AccessList label={m.admins} hint={m.idHint(m.inviteAdmin)} placeholder="ou_..." ids={cfg.access.admins}
            onAdd={(id) => access("add", "admin", id)} onRemove={(id) => access("remove", "admin", id)} />
        </CardContent>
      </Card>

      <div className="sticky bottom-3 z-10 ml-auto flex w-fit gap-3 rounded-full bg-[#0b1a52]/80 px-4 pb-4 pt-3 shadow-xl backdrop-blur">
        <Button variant="outline" onClick={() => load()} disabled={saving}>{m.reload}</Button>
        <Button onClick={save} disabled={saving}>{saving ? m.saving : m.save}</Button>
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function ToggleRow({ label, hint, checked, onChange }: {
  label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="space-y-0.5">
        <Label>{label}</Label>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

function SelectRow({ value, onChange, options }: {
  value: string; onChange: (v: string) => void; options: [string, string][];
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger><SelectValue /></SelectTrigger>
      <SelectContent>
        {options.map(([v, l]) => (
          <SelectItem key={v} value={v}>{l}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function AllowedChats({
  profile,
  ids,
  chatRequireMention,
  chatNames,
  globalRequire,
  onAdd,
  onRemove,
  onSetMention,
}: {
  profile: string;
  ids: string[];
  chatRequireMention: Record<string, boolean>;
  chatNames: Record<string, string>;
  globalRequire: boolean;
  onAdd: (id: string, name?: string) => void;
  onRemove: (id: string) => void;
  onSetMention: (id: string, requireMention: boolean | null) => void;
}) {
  const m = useMessages();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [draft, setDraft] = useState("");

  return (
    <div className="space-y-2">
      <Label>{m.groups} ({ids.length})</Label>
      <div className="divide-y rounded-2xl border">
        {ids.length === 0 && <p className="px-3 py-2 text-xs text-muted-foreground">{m.none}</p>}
        {ids.map((id) => {
          const override = chatRequireMention[id];
          const value = override === undefined ? "global" : override ? "on" : "off";
          return (
            <div key={id} className="flex items-center gap-2 px-3 py-2">
              <div className="min-w-0 flex-1">
                {chatNames[id] && <div className="truncate text-sm">{chatNames[id]}</div>}
                <div className="truncate font-mono text-xs text-muted-foreground">{id}</div>
              </div>
              <Select
                value={value}
                onValueChange={(v) => onSetMention(id, v === "global" ? null : v === "on")}
              >
                <SelectTrigger className="h-8 w-[190px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="global">{m.groupDefault(globalRequire)}</SelectItem>
                  <SelectItem value="on">{m.groupNeed}</SelectItem>
                  <SelectItem value="off">{m.groupAll}</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="ghost" size="sm" onClick={() => onRemove(id)}>{m.remove}</Button>
            </div>
          );
        })}
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => setPickerOpen(true)}>{m.pickGroup}</Button>
        <Input placeholder={m.orGroupId} value={draft} onChange={(e) => setDraft(e.target.value)} />
        <Button variant="outline" onClick={() => { onAdd(draft); setDraft(""); }}>{m.add}</Button>
      </div>
      <GroupPicker
        profile={profile}
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        added={ids}
        onPick={onAdd}
      />
    </div>
  );
}

function GroupPicker({ profile, open, onOpenChange, added, onPick }: {
  profile: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  added: string[];
  onPick: (id: string, name?: string) => void;
}) {
  const m = useMessages();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{m.pickGroup}</DialogTitle>
          <DialogDescription>
            {m.pickHint}
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="bot" className="min-w-0">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="bot">{m.tabBot}</TabsTrigger>
            <TabsTrigger value="mine">{m.tabMine}</TabsTrigger>
          </TabsList>
          <TabsContent value="bot" className="min-w-0">
            <BotChatsPane profile={profile} open={open} added={added} onPick={onPick} />
          </TabsContent>
          <TabsContent value="mine" className="min-w-0">
            <MyChatsPane profile={profile} open={open} added={added} onPick={onPick} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function BotChatsPane({ profile, open, added, onPick }: {
  profile: string;
  open: boolean;
  added: string[];
  onPick: (id: string, name?: string) => void;
}) {
  const m = useMessages();
  const [chats, setChats] = useState<KnownChat[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setChats(null);
    setError(null);
    apiGet<{ chats: KnownChat[] }>(`/api/chats?profile=${encodeURIComponent(profile)}`)
      .then((r) => setChats(r.chats))
      .catch((e) => setError(String((e as Error).message ?? e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, profile]);

  const addedSet = new Set(added);
  return (
    <div className="space-y-2 py-2">
      <p className="text-xs text-muted-foreground">{m.botGroupsHint}</p>
      {error && <p className="text-sm text-destructive">{m.loadFailed(error)}</p>}
      {!error && chats === null && <p className="text-sm text-muted-foreground">{m.loading}</p>}
      {chats && chats.length === 0 && (
        <p className="text-sm text-muted-foreground">{m.botGroupsEmpty}</p>
      )}
      {chats && chats.length > 0 && (
        <div className="max-h-[46vh] divide-y overflow-y-auto rounded-2xl border">
          {chats.map((c) => (
            <div key={c.id} className="flex items-center gap-2 px-3 py-2">
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm">{c.name}</div>
                <div className="truncate font-mono text-xs text-muted-foreground">{c.id}</div>
              </div>
              {addedSet.has(c.id) ? (
                <Badge variant="secondary">{m.added}</Badge>
              ) : (
                <Button size="sm" variant="outline" onClick={() => { onPick(c.id, c.name); toast.success(m.addOk); }}>{m.add}</Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Minimal scopes, matching the backend. Listing needs only view; adding a
// member additionally needs the write scope (requested on demand).
const LIST_SCOPES = ["im:chat:read"];
const ADD_BOT_SCOPES = ["im:chat:read", "im:chat.members:write_only"];

function MyChatsPane({ profile, open, added, onPick }: {
  profile: string;
  open: boolean;
  added: string[];
  onPick: (id: string, name?: string) => void;
}) {
  const m = useMessages();
  const [status, setStatus] = useState<UserAuthStatus | null>(null);
  const [chats, setChats] = useState<UserChat[] | null>(null);
  const [nextToken, setNextToken] = useState<string | undefined>(undefined);
  const [query, setQuery] = useState("");
  const [listing, setListing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [login, setLogin] = useState<DeviceLogin | null>(null);
  const [busy, setBusy] = useState(false);
  // A chat we couldn't add yet because the add-member scope was missing; retried
  // after the user grants it. Also drives the authorize-prompt wording.
  const [pendingPull, setPendingPull] = useState<string | null>(null);
  const addedSet = new Set(added);

  const canList = Boolean(status?.loggedIn && status?.scopes.includes("im:chat:read"));

  const loadStatus = () =>
    apiGet<UserAuthStatus>(`/api/auth/status?profile=${encodeURIComponent(profile)}`)
      .then((s) => { setStatus(s); return s; })
      .catch((e) => { setError(String((e as Error).message ?? e)); return null; });

  // Fetch a page of chats (8 at a time). reset=true starts over with the current
  // search query; otherwise it appends the next page via the pagination token.
  async function fetchChats(reset: boolean) {
    setListing(true);
    setError(null);
    if (reset) setChats(null);
    try {
      const params = new URLSearchParams({ profile });
      if (query.trim()) params.set("query", query.trim());
      if (!reset && nextToken) params.set("pageToken", nextToken);
      const r = await apiGet<{ chats: UserChat[]; nextPageToken?: string }>(`/api/user-chats?${params.toString()}`);
      setChats((prev) => (reset || !prev ? r.chats : [...prev, ...r.chats]));
      setNextToken(r.nextPageToken);
    } catch (e) {
      setError(String((e as Error).message ?? e));
    } finally {
      setListing(false);
    }
  }

  useEffect(() => {
    if (!open) return;
    setChats(null); setNextToken(undefined); setQuery("");
    setLogin(null); setError(null); setStatus(null); setPendingPull(null);
    void loadStatus().then((s) => {
      if (s?.loggedIn && s.scopes.includes("im:chat:read")) void fetchChats(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, profile]);

  async function startAuth(scopes: string[]) {
    setBusy(true); setError(null);
    try {
      setLogin(await apiPost<DeviceLogin>("/api/auth/login/start", { profile, scopes }));
    } catch (e) {
      setError(String((e as Error).message ?? e));
    } finally { setBusy(false); }
  }

  async function completeAuth() {
    if (!login) return;
    setBusy(true);
    try {
      await apiPost("/api/auth/login/complete", { profile, deviceCode: login.deviceCode });
      setLogin(null);
      toast.success(m.authOk);
      const s = await loadStatus();
      const pull = pendingPull;
      setPendingPull(null);
      if (pull) {
        await pullBot(pull);
      } else if (s?.loggedIn && s.scopes.includes("im:chat:read")) {
        await fetchChats(true);
      }
    } catch (e) {
      toast.error(String((e as Error).message ?? e));
    } finally { setBusy(false); }
  }

  async function pullBot(id: string) {
    setBusy(true);
    try {
      const r = await apiPost<{ ok: boolean; pending?: boolean; needAuth?: boolean; message?: string }>(
        "/api/chats/add-bot",
        { profile, chatId: id },
      );
      if (r.needAuth) {
        // Missing the add-member scope → grant it, then retry this pull.
        setPendingPull(id);
        toast.message(m.needAddScope);
        await startAuth(ADD_BOT_SCOPES);
        return;
      }
      if (!r.ok) {
        toast.error(r.message ?? m.addBotFailed);
        return;
      }
      if (r.pending) {
        toast.success(m.addBotPending);
      } else {
        onPick(id, chats?.find((c) => c.id === id)?.name);
        toast.success(m.addBotOk);
      }
      // Mark it in-place so the row updates without losing the current page.
      setChats((prev) => prev?.map((c) => (c.id === id ? { ...c, botInIt: true } : c)) ?? prev);
    } catch (e) {
      toast.error(String((e as Error).message ?? e));
    } finally { setBusy(false); }
  }

  // Device flow in progress (either the initial view-groups grant, or the
  // on-demand add-member grant) → show the QR / completion UI.
  if (login) {
    return (
      <div className="space-y-3 py-2">
        <p className="text-sm text-muted-foreground">
          {pendingPull ? m.authAddScope : m.authListScope}
        </p>
        <div className="flex flex-col items-center gap-2">
          <div className="rounded-lg border bg-white p-3"><QRCodeSVG value={login.verificationUrl} size={160} /></div>
          <a href={login.verificationUrl} target="_blank" rel="noreferrer" className="break-all text-sm text-primary underline">
            {m.authOpen}
          </a>
          {login.userCode && (
            <p className="text-xs text-muted-foreground">{m.authCode}<span className="font-mono">{login.userCode}</span></p>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{m.authHow}</p>
        <div className="flex gap-2">
          <Button className="flex-1" onClick={completeAuth} disabled={busy}>{busy ? m.authChecking : m.authDone}</Button>
          <Button variant="outline" onClick={() => { setLogin(null); setPendingPull(null); }} disabled={busy}>{m.cancel}</Button>
        </div>
      </div>
    );
  }

  // Authorized for listing? If not, prompt the view-only grant.
  if (status && !canList) {
    return (
      <div className="space-y-3 py-2">
        <p className="text-sm text-muted-foreground">{m.authIntro}</p>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button onClick={() => startAuth(LIST_SCOPES)} disabled={busy}>{busy ? m.wait : m.authGo}</Button>
      </div>
    );
  }

  return (
    <div className="space-y-2 py-2">
      {status?.userName && <p className="text-xs text-muted-foreground">{m.authAs(status.userName)}</p>}
      <div className="flex gap-2">
        <Input
          placeholder={m.searchHint}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") void fetchChats(true); }}
        />
        <Button variant="outline" disabled={listing} onClick={() => void fetchChats(true)}>{m.search}</Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {!error && chats === null && listing && <p className="text-sm text-muted-foreground">{m.loading}</p>}
      {chats && chats.length === 0 && (
        <p className="text-sm text-muted-foreground">{query.trim() ? m.searchEmpty : m.mineEmpty}</p>
      )}
      {chats && chats.length > 0 && (
        <div className="max-h-[46vh] divide-y overflow-y-auto rounded-2xl border">
          {chats.map((c) => (
            <div key={c.id} className="flex items-center gap-2 px-3 py-2">
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm">{c.name}</div>
                <div className="truncate font-mono text-xs text-muted-foreground">{c.id}</div>
              </div>
              {!c.botInIt && (
                <Button size="sm" variant="ghost" disabled={busy} onClick={() => pullBot(c.id)}>{m.addBot}</Button>
              )}
              {addedSet.has(c.id) ? (
                <Badge variant="secondary">{m.added}</Badge>
              ) : (
                <Button size="sm" variant="outline" onClick={() => { onPick(c.id, c.name); toast.success(m.addOk); }}>{m.add}</Button>
              )}
            </div>
          ))}
        </div>
      )}
      {nextToken && (
        <Button variant="ghost" size="sm" className="w-full" disabled={listing} onClick={() => void fetchChats(false)}>
          {listing ? m.loading : m.more}
        </Button>
      )}
      <p className="text-xs text-muted-foreground">
        {m.mineHint}
      </p>
    </div>
  );
}

function AccessList({ label, hint, placeholder, ids, onAdd, onRemove }: {
  label: string; hint: string; placeholder: string; ids: string[];
  onAdd: (id: string) => void; onRemove: (id: string) => void;
}) {
  const m = useMessages();
  const [draft, setDraft] = useState("");
  return (
    <div className="space-y-2">
      <Label>{label} ({ids.length})</Label>
      <div className="rounded-2xl border divide-y">
        {ids.length === 0 && <p className="px-3 py-2 text-xs text-muted-foreground">{m.none}</p>}
        {ids.map((id) => (
          <div key={id} className="flex items-center gap-2 px-3 py-2">
            <span className="flex-1 truncate font-mono text-xs">{id}</span>
            <Button variant="ghost" size="sm" onClick={() => onRemove(id)}>{m.remove}</Button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Input placeholder={placeholder} value={draft} onChange={(e) => setDraft(e.target.value)} />
        <Button variant="outline" onClick={() => { onAdd(draft); setDraft(""); }}>{m.add}</Button>
      </div>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
