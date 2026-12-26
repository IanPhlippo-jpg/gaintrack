/**
 * Jouw stijl: ring rond je avatar, accentkleur, titel en confetti. Alles is vrij te kiezen.
 */
import * as React from "react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { useStore } from "@/store/useStore";
import { useAccount } from "@/screens/LockScreen";
import { STYLE_ITEMS, type StyleItem, type UnlockKind } from "@/lib/unlocks";
import { cn } from "@/lib/utils";

/** Kiest een stijl; ring en titel gaan ook naar het accountregister (zichtbaar op het inlogscherm). */
export function useChooseCosmetic() {
  const setCosmetics = useStore((s) => s.setCosmetics);
  const { account, registry, update } = useAccount();
  return async (kind: UnlockKind, value: string | undefined) => {
    setCosmetics({ [kind]: value });
    if ((kind === "frame" || kind === "title") && account) {
      const { updateAccount } = await import("@/lib/accounts");
      update(await updateAccount(registry, account.id, { [kind]: value }));
    }
  };
}

const TABS: { id: UnlockKind; label: string }[] = [
  { id: "frame", label: "Ringen" },
  { id: "accent", label: "Kleuren" },
  { id: "title", label: "Titels" },
  { id: "confetti", label: "Confetti" },
];

function ItemCard({ item }: { item: StyleItem }) {
  const { kind, value } = item.cosmetic;
  const active = useStore((s) => s.cosmetics[kind] === value);
  const choose = useChooseCosmetic();
  return (
    <div className={cn("flex flex-col rounded-2xl border bg-card p-3", active && "border-primary/60")}>
      <div className="flex items-start gap-2">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-xl" aria-hidden>
          {item.icon}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-tight">{item.name}</p>
          <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">{item.desc}</p>
        </div>
      </div>
      <div className="mt-auto pt-3">
        <Button size="sm" variant={active ? "secondary" : "default"} className="w-full" aria-pressed={active} onClick={() => void choose(kind, active ? undefined : value)}>
          {active ? "Actief · uitzetten" : "Gebruik"}
        </Button>
      </div>
    </div>
  );
}

export function StyleDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab] = React.useState<UnlockKind>("frame");
  return (
    <Drawer open={open} onOpenChange={(o) => !o && onClose()} title="Jouw stijl" description="Kies een ring, kleur, titel en confetti voor je profiel." full>
      <div className="space-y-4">
        <div className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex w-max gap-1.5" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cn("min-h-9 rounded-full px-3.5 text-sm font-semibold", tab === t.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <p className="-mt-1 text-xs text-muted-foreground">Ring en titel staan bij je naam op het inlogscherm. Kleuren en confetti zie je in de hele app.</p>
        <div className="grid grid-cols-2 gap-2.5">
          {STYLE_ITEMS.filter((i) => i.cosmetic.kind === tab).map((i) => (
            <ItemCard key={i.id} item={i} />
          ))}
        </div>
      </div>
    </Drawer>
  );
}
