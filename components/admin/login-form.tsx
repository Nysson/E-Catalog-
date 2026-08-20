'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { LogIn } from 'lucide-react';
import { loginAction, type LoginState } from '@/app/admin/actions/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { adminText } from '@/lib/admin/strings';

const ERRORS: Record<string, string> = {
  invalid: adminText.login.error,
  notConfigured: adminText.login.notConfigured,
  noAccess: adminText.login.noAccess,
};

export function LoginForm() {
  const [state, formAction] = useActionState<LoginState, FormData>(loginAction, {
    error: null,
  });

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="email">{adminText.login.email}</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          className="mt-1.5"
        />
      </div>

      <div>
        <Label htmlFor="password">{adminText.login.password}</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-1.5"
        />
      </div>

      {state.error ? (
        <p role="alert" className="rounded-button bg-danger/10 text-danger px-3 py-2 text-sm">
          {ERRORS[state.error] ?? adminText.common.error}
        </p>
      ) : null}

      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      <LogIn aria-hidden />
      {pending ? adminText.login.submitting : adminText.login.submit}
    </Button>
  );
}
