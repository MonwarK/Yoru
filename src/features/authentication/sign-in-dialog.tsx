"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { Wordmark } from "@/components/layout/wordmark";
import { useProfile } from "./use-profile";

const SignInDialogContext = createContext<(() => void) | null>(null);

/** Opens the demo sign-in dialog from anywhere in the tree. */
export function useSignInDialog() {
  const open = useContext(SignInDialogContext);
  if (!open) throw new Error("useSignInDialog must be used inside <SignInDialogProvider>.");
  return open;
}

export function SignInDialogProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  return (
    <SignInDialogContext value={open}>
      {children}
      <SignInDialog isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </SignInDialogContext>
  );
}

const inputClass =
  "mt-2 min-h-12 w-full rounded-md border border-white/20 bg-white/5 px-3 outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400";

function SignInDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { signIn } = useProfile();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  // Sync React state with the native <dialog> (top layer, focus trap, Esc).
  useEffect(() => {
    if (isOpen) dialog.current?.showModal();
    else dialog.current?.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="auth-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-md rounded-2xl border border-white/15 bg-surface p-8 text-white backdrop:bg-black/80"
    >
      <button
        aria-label="Close sign in"
        onClick={onClose}
        className="focus-ring absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"
      >
        <Icon name="close" />
      </button>
      <Wordmark className="text-2xl" />
      <h2 id="auth-title" className="mt-7 text-3xl font-bold">
        Your world awaits.
      </h2>
      <p className="mt-3 text-sm leading-6 text-zinc-300">
        Create a local demo profile to make yourself at home. No password needed.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          signIn({ name: name.trim(), email: email.trim() });
          onClose();
        }}
        className="mt-6 space-y-4"
      >
        <label className="block text-sm">
          Your name
          <input
            required
            minLength={2}
            maxLength={40}
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="given-name"
            placeholder="What should we call you?"
            className={inputClass}
          />
        </label>
        <label className="block text-sm">
          Email address
          <input
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            placeholder="you@example.com"
            className={inputClass}
          />
        </label>
        <button
          type="submit"
          className="focus-ring mt-2 flex min-h-12 w-full items-center justify-center gap-3 rounded-md bg-crimson text-sm font-semibold hover:bg-red-500"
        >
          Enter your world
          <Icon name="arrow" className="h-4 w-4" />
        </button>
        <p className="text-xs leading-5 text-zinc-300">
          Demo only. Your profile and watchlist stay in this browser, not on a server. Do not enter sensitive information.
        </p>
      </form>
    </dialog>
  );
}
