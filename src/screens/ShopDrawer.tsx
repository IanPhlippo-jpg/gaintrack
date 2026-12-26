/**
 * De winkel: ringen, accentkleuren, titels en confetti koop je één keer met coins en blijven van jou.
 * Hoe je coins verdient staat in lib/shop.ts.
 */
import * as React from "react";
import { Coins } from "lucide-react";
import { Drawer } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { useStore } from "@/store/useStore";
import { coinBalance } from "@/lib/stats";
import { COIN_RATES, SHOP, type ShopItem } from "@/lib/shop";
import { useAccount } from "@/screens/LockScreen";
import type { UnlockKind } from "@/lib/unlocks";
import { cn } from "@/lib/utils";

/** Kiest een profielitem; ring en titel gaan ook naar het accountregister (zichtbaar op het inlogscherm). */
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

export function CoinPill({ amount, className }: { amount: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#E8C462]/15 px-2 py-0.5 text-xs font-bold tabular-nums text-[#E8C462]", className)}>
      <Coins className="size-3.5" /> {amount.toLocaleString("nl-BE")}
    </span>
  );
}

const TABS: { id: UnlockKind; label: string }[] = [
  { id: "frame", label: "Ringen" },
  { id: "accent", label: "Kleuren" },
  { id: "title", label: "Titels" },
  { id: "confetti", label: "Confetti" },
];

function ItemCard({ item, balance }: { item: ShopItem; balance: number }) {
  const owned = useStore((s) => s.purchases.includes(item.id));
  const active = useStore((s) => s.cosmetics[item.cosmetic.kind] === item.cosmetic.value);
  const buy = useStore((s) => s.buy);
  const choose = useChooseCosmetic();
  const [confirm, setConfirm] = React.useState(false);
  React.useEffect(() => {
    if (!confirm) return;
    const t = setTimeout(() => setConfirm(false), 3500);
    return () => clearTimeout(t);
  }, [confirm]);

  const tekort = Math.max(0, item.price - balance);
  const { kind, value } = item.cosmetic;

  return (
    <div className={cn("flex flex-col rounded-2xl border bg-card p-3", owned && "border-primary/40")}>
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
        {owned ? (
          <Button size="sm" variant={active ? "secondary" : "default"} className="w-full" onClick={() => void choose(kind, active ? undefined : value)}>
            {active ? "Actief" : "Gebruik"}
          </Button>
        ) : (
          <Button size="sm" variant={confirm ? "default" : "secondary"} className="w-full" disabled={tekort > 0} onClick={() => (confirm ? (buy(item.id), setConfirm(false)) : setConfirm(true))}>
            {tekort > 0 ? `Nog ${tekort}` : confirm ? `Koop voor ${item.price}` : <><Coins className="size-3.5" /> {item.price}</>}
          </Button>
        )}
      </div>
    </div>
  );
}

export function ShopDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const balance = useStore((s) => coinBalance(s));
  const [tab, setTab] = React.useState<UnlockKind>("frame");
  return (
    <Drawer open={open} onOpenChange={(o) => !o && onClose()} title="Winkel" description="Ringen, kleuren, titels en confetti voor je profiel." full>
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-2xl bg-muted/60 p-3">
          <span className="text-sm font-semibold">Je saldo</span>
          <CoinPill amount={balance} className="text-sm" />
        </div>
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
          {SHOP.filter((i) => i.cosmetic.kind === tab).map((i) => (
            <ItemCard key={i.id} item={i} balance={balance} />
          ))}
        </div>
        <p className="text-center text-[11px] text-muted-foreground">
          Je verdient {COIN_RATES.planItem} coins per afgevinkt item uit je voedingsschema, {COIN_RATES.perfectDay} per perfecte dag, {COIN_RATES.workout} per training en {COIN_RATES.weighIn} per weging.
        </p>
      </div>
    </Drawer>
  );
}
