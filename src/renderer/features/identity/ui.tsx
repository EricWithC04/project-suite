import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
} from 'react';

const inputClassName =
  'mt-1 w-full rounded-lg border border-border-subtle bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25';

const primaryButtonClassName =
  'w-full rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60';

const secondaryButtonClassName =
  'rounded-lg border border-border-subtle bg-surface-raised px-4 py-2 text-sm font-medium text-ink transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-60';

export function AuthLayout({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface p-6 text-ink">
      <section className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface-raised p-8 shadow-sm">
        <p className="text-sm font-medium text-accent">{eyebrow}</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-ink-muted">{description}</p>
        <div className="mt-6">{children}</div>
      </section>
    </main>
  );
}

export function Field({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink">{label}</span>
      <input className={inputClassName} {...props} />
    </label>
  );
}

export function ErrorAlert({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
    >
      {message}
    </p>
  );
}

export function PrimaryButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="submit" className={primaryButtonClassName} {...props} />;
}

export function SecondaryButton(
  props: ButtonHTMLAttributes<HTMLButtonElement>,
) {
  return (
    <button type="button" className={secondaryButtonClassName} {...props} />
  );
}
