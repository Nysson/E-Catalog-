'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ArrowRight, Link2, Plus, Printer, Send, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { InfoTooltip } from '@/components/ui/tooltip';
import { CopyButton } from '@/components/product/copy-button';
import { TilePicker } from './tile-picker';
import {
  DOOR_SIZE,
  ROOM_SHAPES,
  WINDOW_SIZE,
  buildCalcQuery,
  parseParts,
  serializeParts,
  type CalcParams,
  type RoomShape,
} from '@/lib/calc/params';
import {
  WASTE_OPTIONS,
  calculateTiles,
  lShapeArea,
  multiRectArea,
  perimeter,
  rectangleArea,
  wallArea,
  type WastePercent,
} from '@/lib/calc/tile-calculator';
import { routes } from '@/lib/routes';
import { formatArea, formatPrice } from '@/lib/utils/format';
import { pickLocalized } from '@/lib/catalog/schema';
import type { ProductCard } from '@/lib/catalog/queries';
import type { Locale } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';

type Props = {
  initial: CalcParams;
  initialTile: ProductCard | null;
};

export function CalculatorForm({ initial, initialTile }: Props) {
  const locale = useLocale() as Locale;
  const t = useTranslations('calculator');
  const tCommon = useTranslations('common');
  const [params, setParams] = useState<CalcParams>(initial);
  const [tile, setTile] = useState<ProductCard | null>(initialTile);
  const [parts, setParts] = useState(() => {
    const parsed = parseParts(initial.qismlar);
    return parsed.length > 0 ? parsed : [{ length: 4, width: 3 }];
  });

  const update = <K extends keyof CalcParams>(key: K, value: CalcParams[K]) => {
    setParams((current) => ({ ...current, [key]: value }));
  };

  // Holat oʻzgarganda URL yangilanadi — hisobni havola bilan ulashish mumkin.
  useEffect(() => {
    const next: CalcParams = {
      ...params,
      qismlar: params.shakl === 'qismlar' ? serializeParts(parts) : undefined,
      plitka: tile?.slug,
    };
    const query = buildCalcQuery(next);
    window.history.replaceState(null, '', `${window.location.pathname}${query}`);
  }, [params, parts, tile]);

  const floorArea = useMemo(() => {
    if (params.shakl === 'l') return lShapeArea(params.u, params.k, params.lu, params.lk);
    if (params.shakl === 'qismlar') return multiRectArea(parts);
    return rectangleArea(params.u, params.k);
  }, [params.shakl, params.u, params.k, params.lu, params.lk, parts]);

  const wallsArea = useMemo(() => {
    if (!params.devor) return 0;

    const roomPerimeter =
      params.shakl === 'qismlar'
        ? parts.reduce((sum, part) => sum + perimeter(part.length, part.width), 0)
        : perimeter(params.u, params.k);

    return wallArea(roomPerimeter, params.b, [
      { ...DOOR_SIZE, count: params.eshik },
      { ...WINDOW_SIZE, count: params.deraza },
    ]);
  }, [
    params.devor,
    params.shakl,
    params.u,
    params.k,
    params.b,
    params.eshik,
    params.deraza,
    parts,
  ]);

  const totalArea = Math.round((floorArea + wallsArea) * 100) / 100;

  const result = useMemo(
    () =>
      calculateTiles({
        areaSqm: totalArea,
        sqmPerBox: tile?.sqm_per_box ?? null,
        wastePercent: params.zaxira,
        pricePerSqm: tile?.price_per_sqm ?? null,
        pricePerBox: tile?.price_per_box ?? null,
        weightPerBoxKg: tile?.weight_per_box_kg ?? null,
      }),
    [totalArea, tile, params.zaxira],
  );

  const summary = [
    t('printTitle'),
    `${t('floorArea')}: ${formatArea(floorArea, locale)} ${tCommon('sqm')}`,
    params.devor ? `${t('wallArea')}: ${formatArea(wallsArea, locale)} ${tCommon('sqm')}` : '',
    `${t('withWaste')} (+${params.zaxira}%): ${formatArea(result.areaWithWaste, locale)} ${tCommon('sqm')}`,
    tile ? `${pickLocalized(tile.name, locale)} (${tile.sku})` : '',
    result.boxes > 0 ? `${t('boxes')}: ${result.boxes}` : '',
    result.totalWeightKg
      ? `${t('weight')}: ${formatArea(result.totalWeightKg, locale, 1)} kg`
      : '',
    result.totalPrice
      ? `${t('total')}: ${formatPrice(result.totalPrice, locale)} ${tCommon('sum')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const shareUrl =
    typeof window === 'undefined'
      ? ''
      : `${window.location.origin}${window.location.pathname}${buildCalcQuery({
          ...params,
          qismlar: params.shakl === 'qismlar' ? serializeParts(parts) : undefined,
          plitka: tile?.slug,
        })}`;

  const catalogHref = `${routes.catalog}?mavjud=1${
    tile?.category ? `&kategoriya=${tile.category}` : ''
  }`;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start">
      <div className="space-y-8 print:hidden">
        <section>
          <h2 className="mb-3 text-sm font-semibold">{t('shape')}</h2>
          <div className="flex flex-wrap gap-2">
            {ROOM_SHAPES.map((shape) => (
              <button
                key={shape}
                type="button"
                onClick={() => update('shakl', shape as RoomShape)}
                aria-pressed={params.shakl === shape}
                className={cn(
                  'rounded-button min-h-11 border px-4 text-sm font-medium transition-colors',
                  params.shakl === shape
                    ? 'border-accent bg-accent-soft text-accent-deep'
                    : 'border-border bg-surface hover:border-border-strong',
                )}
              >
                {t(`shapes.${shape}`)}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold">{t('floor')}</h2>

          {params.shakl === 'qismlar' ? (
            <div className="space-y-3">
              {parts.map((part, index) => (
                <div key={index} className="flex items-end gap-3">
                  <div className="flex-1">
                    <Label htmlFor={`part-l-${index}`}>
                      {t('part', { index: index + 1 })} — {t('length')}
                    </Label>
                    <Input
                      id={`part-l-${index}`}
                      type="number"
                      min="0"
                      step="0.1"
                      inputMode="decimal"
                      className="mt-1.5"
                      value={part.length}
                      onChange={(event) =>
                        setParts((current) =>
                          current.map((item, position) =>
                            position === index
                              ? { ...item, length: Number(event.target.value) }
                              : item,
                          ),
                        )
                      }
                    />
                  </div>
                  <div className="flex-1">
                    <Label htmlFor={`part-w-${index}`}>{t('width')}</Label>
                    <Input
                      id={`part-w-${index}`}
                      type="number"
                      min="0"
                      step="0.1"
                      inputMode="decimal"
                      className="mt-1.5"
                      value={part.width}
                      onChange={(event) =>
                        setParts((current) =>
                          current.map((item, position) =>
                            position === index
                              ? { ...item, width: Number(event.target.value) }
                              : item,
                          ),
                        )
                      }
                    />
                  </div>
                  {parts.length > 1 ? (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t('removePart')}
                      onClick={() =>
                        setParts((current) =>
                          current.filter((_, position) => position !== index),
                        )
                      }
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  ) : null}
                </div>
              ))}

              {parts.length < 10 ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setParts((current) => [...current, { length: 2, width: 2 }])}
                >
                  <Plus aria-hidden />
                  {t('addPart')}
                </Button>
              ) : null}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="calc-u">{t('length')}</Label>
                <Input
                  id="calc-u"
                  type="number"
                  min="0"
                  step="0.1"
                  inputMode="decimal"
                  className="mt-1.5"
                  value={params.u}
                  onChange={(event) => update('u', Number(event.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="calc-k">{t('width')}</Label>
                <Input
                  id="calc-k"
                  type="number"
                  min="0"
                  step="0.1"
                  inputMode="decimal"
                  className="mt-1.5"
                  value={params.k}
                  onChange={(event) => update('k', Number(event.target.value))}
                />
              </div>
            </div>
          )}

          {params.shakl === 'l' ? (
            <div className="rounded-card border-border bg-surface mt-4 border p-4">
              <p className="mb-3 text-sm font-medium">{t('cutTitle')}</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="calc-lu">{t('cutLength')}</Label>
                  <Input
                    id="calc-lu"
                    type="number"
                    min="0"
                    step="0.1"
                    inputMode="decimal"
                    className="mt-1.5"
                    value={params.lu}
                    onChange={(event) => update('lu', Number(event.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="calc-lk">{t('cutWidth')}</Label>
                  <Input
                    id="calc-lk"
                    type="number"
                    min="0"
                    step="0.1"
                    inputMode="decimal"
                    className="mt-1.5"
                    value={params.lk}
                    onChange={(event) => update('lk', Number(event.target.value))}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </section>

        <section className="rounded-card border-border bg-surface border p-4">
          <div className="flex items-center justify-between gap-4">
            <Label htmlFor="calc-walls" className="text-sm font-semibold">
              {t('walls')}
            </Label>
            <Switch
              id="calc-walls"
              checked={params.devor}
              onCheckedChange={(checked) => update('devor', checked)}
            />
          </div>

          {params.devor ? (
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div>
                <Label htmlFor="calc-b">{t('wallHeight')}</Label>
                <Input
                  id="calc-b"
                  type="number"
                  min="0"
                  step="0.1"
                  inputMode="decimal"
                  className="mt-1.5"
                  value={params.b}
                  onChange={(event) => update('b', Number(event.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="calc-doors" title={t('doorNote')}>
                  {t('doors')}
                </Label>
                <Input
                  id="calc-doors"
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  className="mt-1.5"
                  value={params.eshik}
                  onChange={(event) => update('eshik', Number(event.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="calc-windows" title={t('windowNote')}>
                  {t('windows')}
                </Label>
                <Input
                  id="calc-windows"
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  className="mt-1.5"
                  value={params.deraza}
                  onChange={(event) => update('deraza', Number(event.target.value))}
                />
              </div>
            </div>
          ) : null}
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold">{t('waste')}</h2>
          <div className="grid grid-cols-3 gap-3">
            {WASTE_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => update('zaxira', option as WastePercent)}
                aria-pressed={params.zaxira === option}
                className={cn(
                  'rounded-card border p-3 text-left transition-colors',
                  params.zaxira === option
                    ? 'border-accent bg-accent-soft'
                    : 'border-border bg-surface hover:border-border-strong',
                )}
              >
                <span className="block text-lg font-bold">{option}%</span>
                <span className="text-ink-muted mt-1 block text-xs leading-snug">
                  {t(`wasteHints.${option}`)}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-1 flex items-center gap-1 text-sm font-semibold">
            {t('tile')}
            <InfoTooltip content={t('tileHint')} label={t('tile')} />
          </h2>
          <p className="text-ink-muted mb-3 text-xs">{t('tileHint')}</p>
          <TilePicker selected={tile} onSelect={setTile} />
        </section>
      </div>

      <aside className="lg:sticky lg:top-24">
        <div className="rounded-card border-border bg-surface border p-5 print:border-0 print:p-0">
          <h2 className="text-lg font-bold">{t('results')}</h2>

          <dl className="border-border mt-4 space-y-2.5 border-b pb-3 text-sm">
            <Row
              label={t('floorArea')}
              value={`${formatArea(floorArea, locale)} ${tCommon('sqm')}`}
            />
            {params.devor ? (
              <Row
                label={t('wallArea')}
                value={`${formatArea(wallsArea, locale)} ${tCommon('sqm')}`}
              />
            ) : null}
            <Row
              label={t('totalArea')}
              value={`${formatArea(totalArea, locale)} ${tCommon('sqm')}`}
            />
            <Row
              label={`${t('withWaste')} (+${params.zaxira}%)`}
              value={`${formatArea(result.areaWithWaste, locale)} ${tCommon('sqm')}`}
              strong
            />

            {tile ? (
              <>
                <Row label={t('boxes')} value={String(result.boxes)} strong />
                <Row
                  label={t('leftover')}
                  value={`${formatArea(result.leftoverSqm, locale)} ${tCommon('sqm')}`}
                />
                {result.totalWeightKg !== null ? (
                  <Row
                    label={t('weight')}
                    value={`${formatArea(result.totalWeightKg, locale, 1)} kg`}
                  />
                ) : null}
                {result.totalPrice !== null ? (
                  <Row
                    label={t('total')}
                    value={`${formatPrice(result.totalPrice, locale)} ${tCommon('sum')}`}
                    strong
                  />
                ) : (
                  <p className="text-ink-muted text-xs">{tCommon('priceOnRequest')}</p>
                )}
              </>
            ) : null}
          </dl>

          {!tile ? <p className="text-ink-muted mt-3 text-xs">{t('noTile')}</p> : null}
          {tile && result.totalPrice === null ? (
            <p className="text-ink-muted mt-3 text-xs">{tCommon('priceOnRequest')}</p>
          ) : null}

          <div className="mt-5 flex flex-wrap gap-2 print:hidden">
            <CopyButton value={summary} label={t('copy')} className="border-border border">
              <span>{t('copy')}</span>
            </CopyButton>
            <CopyButton value={shareUrl} label={t('copyLink')} className="border-border border">
              <Link2 aria-hidden className="size-4" />
              <span>{t('copyLink')}</span>
            </CopyButton>
          </div>

          <div className="mt-3 flex flex-wrap gap-2 print:hidden">
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer aria-hidden />
              {t('print')}
            </Button>
            <Button variant="outline" size="sm" asChild>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(summary)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Send aria-hidden />
                {t('shareTelegram')}
              </a>
            </Button>
          </div>

          <p className="text-ink-muted mt-4 hidden text-xs print:block">{t('printNote')}</p>
        </div>

        <div className="rounded-card border-border bg-accent-soft mt-4 border p-5 print:hidden">
          <h3 className="text-accent-deep text-sm font-bold">{t('matching')}</h3>
          <p className="text-ink mt-1 text-xs">{t('matchingHint')}</p>
          <Button asChild className="mt-4 w-full">
            <Link href={catalogHref}>
              {t('matching')}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      </aside>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-ink-muted">{label}</dt>
      <dd
        className={cn('tabular-nums', strong ? 'text-ink text-base font-bold' : 'font-medium')}
      >
        {value}
      </dd>
    </div>
  );
}
