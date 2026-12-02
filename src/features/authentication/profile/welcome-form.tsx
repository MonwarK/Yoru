"use client";

import { useActionState } from "react";
import { favoriteGenres } from "@/config/site";
import { Field, inputClass, SubmitButton } from "../sign-in/auth-ui";
import { createProfileAction, type WelcomeState } from "./profile-actions";

export function WelcomeForm({ next, initial }: { next: string; initial: WelcomeState }) {
  const [state, action, pending] = useActionState(createProfileAction, initial);
  return (
    <form action={action} className="mt-8 space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field
        label="Your name"
        name="displayName"
        required
        maxLength={60}
        autoComplete="name"
        defaultValue={state.values.displayName}
        error={state.errors.displayName}
      />
      <Field
        label="Username"
        name="handle"
        required
        maxLength={30}
        autoCapitalize="none"
        spellCheck={false}
        defaultValue={state.values.handle}
        error={state.errors.handle}
        hint="How friends find you. Lowercase letters, numbers, dots and underscores."
      />
      <label className="block text-sm" htmlFor="welcome-genre">
        Favourite genre <span className="text-zinc-400">(optional)</span>
        <select id="welcome-genre" name="favoriteGenre" defaultValue={state.values.favoriteGenre} className={`${inputClass} bg-elevated`}>
          <option value="">Pick one later</option>
          {favoriteGenres.map((genre) => (
            <option key={genre}>{genre}</option>
          ))}
        </select>
      </label>
      <SubmitButton busy={pending}>Enter your world</SubmitButton>
    </form>
  );
}
