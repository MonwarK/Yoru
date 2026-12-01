"use client";

import { useAuth } from "@clerk/nextjs";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { SignInForm } from "./sign-in-form";
import { SignUpForm } from "./sign-up-form";

export type AuthMode = "sign-in" | "sign-up";

const AuthDialogContext = createContext<((mode?: AuthMode) => void) | null>(null);

/** Open the sign-in / sign-up dialog from anywhere in the tree. */
export function useAuthDialog() {
  const open = useContext(AuthDialogContext);
  if (!open) throw new Error("useAuthDialog must be used inside <SignInDialogProvider>.");
  return open;
}

/** Opens the dialog on the sign-in step. */
export function useSignInDialog() {
  const open = useAuthDialog();
  return useCallback(() => open("sign-in"), [open]);
}

export function SignInDialogProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<AuthMode | null>(null);
  const [returnTo, setReturnTo] = useState("/");
  // Come back to the page the dialog was opened from. Read at open time so
  // the provider doesn't subscribe to the URL (keeps routes prerenderable).
  const open = useCallback((next: AuthMode = "sign-in") => {
    setReturnTo(`${window.location.pathname}${window.location.search}`);
    setMode(next);
  }, []);
  return (
    <AuthDialogContext value={open}>
      {children}
      <AuthDialog mode={mode} returnTo={returnTo} onModeChange={setMode} onClose={() => setMode(null)} />
    </AuthDialogContext>
  );
}

function AuthDialog({
  mode,
  returnTo,
  onModeChange,
  onClose,
}: {
  mode: AuthMode | null;
  returnTo: string;
  onModeChange: (mode: AuthMode) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { isSignedIn } = useAuth();

  // Sync React state with the native <dialog> (top layer, focus trap, Esc).
  useEffect(() => {
    if (mode) dialog.current?.showModal();
    else dialog.current?.close();
  }, [mode]);

  // Close once a sign-in or sign-up completes.
  useEffect(() => {
    if (isSignedIn && mode) onClose();
  }, [isSignedIn, mode, onClose]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="auth-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-md overflow-y-auto rounded-2xl border border-white/15 bg-surface p-8 text-white backdrop:bg-black/80"
    >
      <button
        aria-label="Close"
        onClick={onClose}
        className="focus-ring absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"
      >
        <Icon name="close" />
      </button>
      {mode === "sign-in" && <SignInForm redirectTo={returnTo} onSwitchMode={() => onModeChange("sign-up")} />}
      {mode === "sign-up" && <SignUpForm redirectTo={returnTo} onSwitchMode={() => onModeChange("sign-in")} />}
    </dialog>
  );
}
