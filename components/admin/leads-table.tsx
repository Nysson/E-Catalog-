'use client';

import { useState, useTransition } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { updateLeadAction } from '@/app/admin/actions/leads';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/input';
import { adminText } from '@/lib/admin/strings';
import { formatDateTime } from '@/lib/utils/format';
import type { LeadStatus } from '@/lib/catalog/schema';

export type AdminLeadRow = {
  id: string;
  name: string;
  phone: string;
  message: string | null;
  status: LeadStatus;
  source: string;
  locale: string;
  admin_note: string | null;
  created_at: string;
  product_sku: string | null;
};

const STATUSES: LeadStatus[] = ['yangi', 'aloqada', 'yopilgan'];

export function LeadsTable({ rows }: { rows: AdminLeadRow[] }) {
  if (rows.length === 0) {
    return (
      <p className="rounded-card border-border text-ink-muted border border-dashed py-16 text-center text-sm">
        {adminText.leads.empty}
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {rows.map((lead) => (
        <LeadCard key={lead.id} lead={lead} />
      ))}
    </ul>
  );
}

function LeadCard({ lead }: { lead: AdminLeadRow }) {
  const [status, setStatus] = useState<LeadStatus>(lead.status);
  const [note, setNote] = useState(lead.admin_note ?? '');
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  function save(patch: { status?: LeadStatus; adminNote?: string }) {
    startTransition(async () => {
      const result = await updateLeadAction({ id: lead.id, ...patch });
      if (result.ok) {
        setSaved(true);
        window.setTimeout(() => setSaved(false), 1500);
      }
    });
  }

  return (
    <li className="rounded-card border-border bg-surface border p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-base font-semibold">{lead.name}</p>
          <a
            href={`tel:${lead.phone.replace(/[^\d+]/g, '')}`}
            className="text-accent-deep mt-0.5 inline-block text-sm hover:underline"
          >
            {lead.phone}
          </a>
          <p className="text-ink-muted mt-1 text-xs">
            {formatDateTime(lead.created_at, 'uz')} · {lead.source} · {lead.locale}
            {lead.product_sku ? ` · ${lead.product_sku}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isPending ? (
            <Loader2 aria-hidden className="text-ink-muted size-4 animate-spin" />
          ) : null}
          {saved ? <Check aria-hidden className="text-success size-4" /> : null}

          <div
            role="group"
            aria-label={adminText.leads.status}
            className="rounded-button border-border flex items-center gap-0.5 border p-0.5"
          >
            {STATUSES.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={status === option}
                onClick={() => {
                  setStatus(option);
                  save({ status: option });
                }}
                className={`min-h-8 rounded-[6px] px-2.5 text-xs font-medium transition-colors ${
                  status === option
                    ? 'bg-accent-soft text-accent-deep'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {adminText.leads.statuses[option]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {lead.message ? (
        <p className="rounded-button bg-surface-alt mt-3 px-3 py-2 text-sm">{lead.message}</p>
      ) : null}

      <div className="mt-3">
        <label htmlFor={`note-${lead.id}`} className="text-ink-muted text-xs font-medium">
          {adminText.leads.note}
        </label>
        <Textarea
          id={`note-${lead.id}`}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          onBlur={() => {
            if (note !== (lead.admin_note ?? '')) save({ adminNote: note });
          }}
          className="mt-1.5 min-h-16"
        />
      </div>

      {status === 'yangi' ? (
        <Badge tone="accent" className="mt-3">
          {adminText.leads.statuses.yangi}
        </Badge>
      ) : null}
    </li>
  );
}
