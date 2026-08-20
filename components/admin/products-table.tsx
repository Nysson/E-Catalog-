'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { Check, ExternalLink, Loader2 } from 'lucide-react';
import { bulkProductAction, updateProductAction } from '@/app/admin/actions/products';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { adminText } from '@/lib/admin/strings';
import { formatNumber } from '@/lib/utils/format';
import { routes } from '@/lib/routes';

export type AdminProductRow = {
  id: string;
  sku: string;
  slug: string;
  name: string;
  price_per_sqm: number | null;
  price_visible: boolean;
  is_active: boolean;
  stock_total: number;
};

/**
 * Mahsulotlar jadvali: narxni joyida tahrirlash, faollik va narx
 * koʻrinishini almashtirish, belgilanganlar bilan ommaviy amal.
 */
export function ProductsTable({ rows, total }: { rows: AdminProductRow[]; total: number }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function toggle(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function runBulk(action: 'activate' | 'deactivate' | 'showPrice' | 'hidePrice') {
    startTransition(async () => {
      const result = await bulkProductAction({ ids: [...selected], action });
      setMessage(
        result.ok ? adminText.products.saved : (result.reason ?? adminText.common.error),
      );
      if (result.ok) setSelected(new Set());
    });
  }

  return (
    <div className="space-y-4">
      {selected.size > 0 ? (
        <div className="rounded-card border-border bg-surface flex flex-wrap items-center gap-2 border px-4 py-3">
          <span className="text-sm font-medium">
            {adminText.products.selected.replace('{count}', String(selected.size))}
          </span>
          <span className="text-ink-muted text-sm">{adminText.products.bulkTitle}:</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => runBulk('activate')}
            disabled={isPending}
          >
            {adminText.products.bulkActivate}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => runBulk('deactivate')}
            disabled={isPending}
          >
            {adminText.products.bulkDeactivate}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => runBulk('showPrice')}
            disabled={isPending}
          >
            {adminText.products.bulkShowPrice}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => runBulk('hidePrice')}
            disabled={isPending}
          >
            {adminText.products.bulkHidePrice}
          </Button>
          {isPending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : null}
        </div>
      ) : null}

      {message ? <p className="text-ink-muted text-sm">{message}</p> : null}

      <div className="rounded-card border-border bg-surface overflow-x-auto border">
        <table className="w-full min-w-[52rem] text-sm">
          <thead>
            <tr className="border-border text-ink-muted border-b text-left text-xs">
              <th className="w-10 px-4 py-3" />
              <th className="px-2 py-3 font-semibold">{adminText.products.sku}</th>
              <th className="px-2 py-3 font-semibold">{adminText.products.name}</th>
              <th className="px-2 py-3 font-semibold">{adminText.products.price}</th>
              <th className="px-2 py-3 font-semibold">{adminText.products.priceVisible}</th>
              <th className="px-2 py-3 font-semibold">{adminText.products.active}</th>
              <th className="px-2 py-3 font-semibold">{adminText.products.stock}</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {rows.map((row) => (
              <ProductRow
                key={row.id}
                row={row}
                checked={selected.has(row.id)}
                onToggle={() => toggle(row.id)}
              />
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-ink-muted text-xs">
        {adminText.products.showing
          .replace('{shown}', String(rows.length))
          .replace('{total}', String(total))}
      </p>
    </div>
  );
}

function ProductRow({
  row,
  checked,
  onToggle,
}: {
  row: AdminProductRow;
  checked: boolean;
  onToggle: () => void;
}) {
  const [price, setPrice] = useState(row.price_per_sqm ?? 0);
  const [priceVisible, setPriceVisible] = useState(row.price_visible);
  const [isActive, setActive] = useState(row.is_active);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  function save(patch: Record<string, unknown>) {
    startTransition(async () => {
      const result = await updateProductAction({ id: row.id, ...patch });
      if (result.ok) {
        setSaved(true);
        window.setTimeout(() => setSaved(false), 1500);
      }
    });
  }

  return (
    <tr className={isActive ? '' : 'opacity-60'}>
      <td className="px-4 py-2">
        <Checkbox checked={checked} onCheckedChange={onToggle} aria-label={row.sku} />
      </td>
      <td className="px-2 py-2 font-mono text-xs">{row.sku}</td>
      <td className="max-w-64 px-2 py-2">
        <span className="line-clamp-1">{row.name}</span>
      </td>
      <td className="px-2 py-2">
        <Input
          type="number"
          min="0"
          step="500"
          value={price}
          onChange={(event) => setPrice(Number(event.target.value))}
          onBlur={() => {
            if (price !== (row.price_per_sqm ?? 0)) save({ price_per_sqm: price });
          }}
          className="h-9 w-32 tabular-nums"
          aria-label={`${adminText.products.price} — ${row.sku}`}
        />
      </td>
      <td className="px-2 py-2">
        <Switch
          checked={priceVisible}
          onCheckedChange={(value) => {
            setPriceVisible(value);
            save({ price_visible: value });
          }}
          aria-label={`${adminText.products.priceVisible} — ${row.sku}`}
        />
      </td>
      <td className="px-2 py-2">
        <Switch
          checked={isActive}
          onCheckedChange={(value) => {
            setActive(value);
            save({ is_active: value });
          }}
          aria-label={`${adminText.products.active} — ${row.sku}`}
        />
      </td>
      <td className="px-2 py-2 tabular-nums">
        <Badge
          tone={row.stock_total > 20 ? 'success' : row.stock_total > 0 ? 'warn' : 'danger'}
        >
          {formatNumber(row.stock_total, 'uz', 1)} m²
        </Badge>
      </td>
      <td className="px-4 py-2">
        <div className="flex items-center justify-end gap-2">
          {isPending ? (
            <Loader2 aria-hidden className="text-ink-muted size-4 animate-spin" />
          ) : null}
          {saved ? <Check aria-hidden className="text-success size-4" /> : null}
          <Link
            href={`/uz${routes.product(row.slug)}`}
            target="_blank"
            aria-label={adminText.products.openOnSite}
            className="text-ink-muted hover:text-accent-deep transition-colors"
          >
            <ExternalLink aria-hidden className="size-4" />
          </Link>
        </div>
      </td>
    </tr>
  );
}
