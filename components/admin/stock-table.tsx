'use client';

import { useState, useTransition } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { updateStockAction } from '@/app/admin/actions/stock';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { adminText } from '@/lib/admin/strings';
import type { StockStatus } from '@/lib/catalog/schema';

export type StoreColumn = { id: string; name: string };

export type StockCell = {
  qty: number;
  threshold: number;
  orderOnly: boolean;
  status: StockStatus;
};

export type StockRow = {
  productId: string;
  sku: string;
  name: string;
  cells: Record<string, StockCell>;
};

const TONE: Record<StockStatus, 'success' | 'warn' | 'danger' | 'neutral'> = {
  bor: 'success',
  kam: 'warn',
  yoq: 'danger',
  buyurtmaga: 'neutral',
};

const LABEL: Record<StockStatus, string> = {
  bor: 'Bor',
  kam: 'Kam',
  yoq: 'Yoʻq',
  buyurtmaga: 'Buyurtmaga',
};

/** Doʻkonlar boʻyicha qoldiqni qoʻlda tahrirlash jadvali. */
export function StockTable({ stores, rows }: { stores: StoreColumn[]; rows: StockRow[] }) {
  return (
    <div className="rounded-card border-border bg-surface overflow-x-auto border">
      <table className="w-full min-w-[48rem] text-sm">
        <thead>
          <tr className="border-border text-ink-muted border-b text-left text-xs">
            <th className="px-4 py-3 font-semibold">{adminText.products.sku}</th>
            <th className="px-2 py-3 font-semibold">{adminText.products.name}</th>
            {stores.map((store) => (
              <th key={store.id} className="px-2 py-3 font-semibold">
                {store.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-border divide-y">
          {rows.map((row) => (
            <tr key={row.productId}>
              <td className="px-4 py-2 font-mono text-xs whitespace-nowrap">{row.sku}</td>
              <td className="max-w-56 px-2 py-2">
                <span className="line-clamp-1">{row.name}</span>
              </td>
              {stores.map((store) => (
                <td key={store.id} className="px-2 py-2">
                  <StockCellEditor
                    productId={row.productId}
                    storeId={store.id}
                    cell={row.cells[store.id]}
                    label={`${row.sku} — ${store.name}`}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StockCellEditor({
  productId,
  storeId,
  cell,
  label,
}: {
  productId: string;
  storeId: string;
  cell: StockCell | undefined;
  label: string;
}) {
  const initial = cell ?? {
    qty: 0,
    threshold: 20,
    orderOnly: false,
    status: 'yoq' as StockStatus,
  };
  const [qty, setQty] = useState(initial.qty);
  const [orderOnly, setOrderOnly] = useState(initial.orderOnly);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Holat bazadagi qoida bilan bir xil hisoblanadi — saqlashdan oldin ham koʻrinadi.
  const status: StockStatus = orderOnly
    ? 'buyurtmaga'
    : qty <= 0
      ? 'yoq'
      : qty <= initial.threshold
        ? 'kam'
        : 'bor';

  function save(next: { qty?: number; orderOnly?: boolean }) {
    startTransition(async () => {
      const result = await updateStockAction({
        productId,
        storeId,
        qtySqm: next.qty ?? qty,
        lowThreshold: initial.threshold,
        isOrderOnly: next.orderOnly ?? orderOnly,
      });

      if (result.ok) {
        setSaved(true);
        window.setTimeout(() => setSaved(false), 1500);
      }
    });
  }

  return (
    <div className="flex items-center gap-2">
      <Input
        type="number"
        min="0"
        step="0.5"
        value={qty}
        onChange={(event) => setQty(Number(event.target.value))}
        onBlur={() => {
          if (qty !== initial.qty) save({ qty });
        }}
        aria-label={`${adminText.stock.qty} — ${label}`}
        className="h-9 w-24 tabular-nums"
      />

      <Badge tone={TONE[status]}>{LABEL[status]}</Badge>

      <Switch
        checked={orderOnly}
        onCheckedChange={(value) => {
          setOrderOnly(value);
          save({ orderOnly: value });
        }}
        aria-label={`${adminText.stock.orderOnly} — ${label}`}
      />

      {isPending ? (
        <Loader2 aria-hidden className="text-ink-muted size-4 animate-spin" />
      ) : null}
      {saved ? <Check aria-hidden className="text-success size-4" /> : null}
    </div>
  );
}
