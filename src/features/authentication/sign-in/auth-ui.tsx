"use client";

import type { ComponentProps, ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { Wordmark } from "@/components/layout/wordmark";

/** Building blocks for the auth forms, styled like the design's sign-in dialog. */

export const inputClass =
  "mt-2 min-h-12 w-full rounded-md border border-white/20 bg-white/5 px-3 outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400 aria-[invalid=true]:border-red-400";

type MessageLike = { message?: string; longMessage?: string } | null | undefined;

/** Best human-readable text for a Clerk error. */
export function errorText(error: MessageLike) {
  return error ? error.longMessage || error.message || "Something went wrong. Please try again." : undefined;
}

export function AuthHeading({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <>
      <Wordmark className="text-2xl" />
      <h2 id={id} className="mt-7 text-3xl font-bold">
        {title}
      </h2>
      <p className="mt-3 text-sm leading-6 text-zinc-300">{children}</p>
    </>
  );
}

type FieldProps = ComponentProps<"input"> & { label: string; error?: string; hint?: string };

export function Field({ label, error, hint, id, name, ...input }: FieldProps) {
  const fieldId = id ?? `auth-${name}`;
  const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;
  return (
    <label className="block text-sm" htmlFor={fieldId}>
      {label}
      <input id={fieldId} name={name} aria-invalid={error ? true : undefined} aria-describedby={describedBy} className={inputClass} {...input} />
      {error ? (
        <span id={`${fieldId}-error`} className="mt-2 block text-xs leading-5 text-red-300">
          {error}
        </span>
      ) : hint ? (
        <span id={`${fieldId}-hint`} className="mt-2 block text-xs leading-5 text-zinc-400">
          {hint}
        </span>
      ) : null}
    </label>
  );
}

export function SubmitButton({ busy, children }: { busy: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={busy}
      aria-busy={busy}
      className="focus-ring mt-2 flex min-h-12 w-full items-center justify-center gap-3 rounded-md bg-crimson text-sm font-semibold hover:bg-red-500 disabled:cursor-wait disabled:opacity-70"
    >
      {children}
      <Icon name="arrow" className="h-4 w-4" />
    </button>
  );
}

export function SecondaryButton(props: ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className="focus-ring flex min-h-12 w-full items-center justify-center gap-3 rounded-md border border-white/20 text-sm font-semibold hover:bg-white/10 disabled:opacity-60"
    />
  );
}

export function TextButton(props: ComponentProps<"button">) {
  return <button type="button" {...props} className="focus-ring min-h-11 rounded px-1 text-sm font-semibold text-blush hover:text-white" />;
}

export function FormAlert({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm leading-6 text-red-200">
      {children}
    </p>
  );
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-3 text-xs text-zinc-400" aria-hidden="true">
      <span className="h-px flex-1 bg-white/10" />
      or
      <span className="h-px flex-1 bg-white/10" />
    </div>
  );
}

export function GoogleButton({ onClick, busy, label }: { onClick: () => void; busy: boolean; label: string }) {
  return (
    <SecondaryButton onClick={onClick} disabled={busy}>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
        <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.3 12 2.3 6.6 2.3 2.3 6.6 2.3 12s4.3 9.7 9.7 9.7c5.6 0 9.3-3.9 9.3-9.5 0-.6-.1-1.1-.2-1.6H12z" />
      </svg>
      {label}
    </SecondaryButton>
  );
}

/** Navigate after Clerk finalizes a session; decorateUrl may return an absolute URL (Safari ITP). */
export function finishNavigation(url: string, push: (href: string) => void) {
  if (url.startsWith("http")) window.location.href = url;
  else push(url);
}
