'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocale, useTranslations } from 'next-intl';
import { CheckCircle2, Loader2, MessageSquarePlus } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { submitLead } from '@/app/actions/lead';
import { leadFormSchema, type LeadFormValues } from '@/lib/leads/schema';
import type { Locale } from '@/i18n/routing';

type Props = {
  productSlug?: string;
  productName?: string;
  storeSlug?: string;
  source?: 'web' | 'calculator';
  trigger?: React.ReactNode;
};

export function LeadDialog({
  productSlug,
  productName,
  storeSlug,
  source = 'web',
  trigger,
}: Props) {
  const locale = useLocale() as Locale;
  const t = useTranslations('lead');
  const tCommon = useTranslations('common');
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      name: '',
      phone: '',
      message: '',
      website: '',
      productSlug,
      storeSlug,
      source,
      locale,
    },
  });

  function onSubmit(values: LeadFormValues) {
    setServerError(null);
    startTransition(async () => {
      const result = await submitLead({ ...values, locale, source, productSlug, storeSlug });

      if (result.ok) {
        setDone(true);
        form.reset();
        return;
      }

      setServerError(t(`errors.${result.reason}`));
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setDone(false);
          setServerError(null);
        }
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <MessageSquarePlus aria-hidden />
            {tCommon('leaveRequest')}
          </Button>
        )}
      </DialogTrigger>

      <DialogContent
        title={done ? t('success') : t('title')}
        description={done ? undefined : t('subtitle')}
        closeLabel={tCommon('close')}
      >
        {done ? (
          <div className="py-4 text-center">
            <CheckCircle2
              aria-hidden
              className="text-success mx-auto size-12"
              strokeWidth={1.5}
            />
            <p className="text-ink-muted mt-4 text-sm">{t('successText')}</p>
            <Button className="mt-6 w-full" onClick={() => setOpen(false)}>
              {tCommon('close')}
            </Button>
          </div>
        ) : (
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {productName ? (
              <p className="rounded-button bg-surface-alt text-ink-muted px-3 py-2 text-xs">
                {t('productContext', { name: productName })}
              </p>
            ) : null}

            <div>
              <Label htmlFor="lead-name">{t('name')}</Label>
              <Input
                id="lead-name"
                className="mt-1.5"
                autoComplete="name"
                placeholder={t('namePlaceholder')}
                aria-invalid={Boolean(form.formState.errors.name)}
                {...form.register('name')}
              />
              {form.formState.errors.name ? (
                <p className="text-danger mt-1 text-xs">{t('errors.name')}</p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="lead-phone">{t('phone')}</Label>
              <Input
                id="lead-phone"
                className="mt-1.5"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder={t('phonePlaceholder')}
                aria-invalid={Boolean(form.formState.errors.phone)}
                {...form.register('phone')}
              />
              {form.formState.errors.phone ? (
                <p className="text-danger mt-1 text-xs">{t('errors.phone')}</p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="lead-message">{t('message')}</Label>
              <Textarea
                id="lead-message"
                className="mt-1.5"
                placeholder={t('messagePlaceholder')}
                {...form.register('message')}
              />
            </div>

            {/* Honeypot: ekranda ham, skrin-riderda ham koʻrinmaydi. */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor="lead-website">Website</label>
              <input
                id="lead-website"
                tabIndex={-1}
                autoComplete="off"
                {...form.register('website')}
              />
            </div>

            {serverError ? (
              <p
                role="alert"
                className="rounded-button bg-danger/10 text-danger px-3 py-2 text-sm"
              >
                {serverError}
              </p>
            ) : null}

            <Button type="submit" size="lg" className="w-full" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 aria-hidden className="animate-spin" />
                  {t('sending')}
                </>
              ) : (
                t('submit')
              )}
            </Button>

            <p className="text-ink-muted text-center text-xs">{t('consent')}</p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
