"use client";

import { useSignUp } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { favoriteGenres } from "@/config/site";
import {
  AuthHeading,
  errorText,
  Field,
  finishNavigation,
  FormAlert,
  GoogleButton,
  inputClass,
  OrDivider,
  SubmitButton,
  TextButton,
} from "./auth-ui";
import { checkHandleAvailable } from "../profile/profile-actions";
import { suggestHandle, validateProfile, type ProfileErrors } from "../profile/profile-fields";

/** Matches the Clerk instance's password policy (Configure → Password). */
const PASSWORD_MIN_LENGTH = 15;

/**
 * Create a Clerk account (email + password, verified by an emailed code)
 * and collect the Yoru profile fields. Those travel in unsafeMetadata and
 * become the Supabase profile on /welcome right after the session starts.
 */
export function SignUpForm({ redirectTo, onSwitchMode }: { redirectTo: string; onSwitchMode: () => void }) {
  const { signUp, errors, fetchStatus } = useSignUp();
  const router = useRouter();
  const [verifying, setVerifying] = useState(false);
  const [checking, setChecking] = useState(false);
  const [alert, setAlert] = useState<string>();
  const [fieldErrors, setFieldErrors] = useState<ProfileErrors>({});
  const [values, setValues] = useState({ displayName: "", handle: "", email: "", favoriteGenre: "" });
  const [handleEdited, setHandleEdited] = useState(false);
  const busy = fetchStatus === "fetching" || checking;
  const message = alert ?? errorText(errors.global?.[0]);
  const welcomeUrl = `/welcome?next=${encodeURIComponent(redirectTo)}`;

  const set = (key: keyof typeof values) => (event: { target: { value: string } }) => {
    const value = event.target.value;
    setValues((previous) => ({
      ...previous,
      [key]: value,
      // Suggest a username from the name until the user types their own.
      ...(key === "displayName" && !handleEdited ? { handle: suggestHandle(value) } : {}),
    }));
    if (key === "handle") setHandleEdited(true);
  };

  const submit = async (formData: FormData) => {
    setAlert(undefined);
    const profile = validateProfile(values);
    if (!profile.ok) {
      setFieldErrors(profile.errors);
      return;
    }
    setChecking(true);
    const handleCheck = await checkHandleAvailable(profile.value.handle);
    setChecking(false);
    if (!handleCheck.available) {
      setFieldErrors({ handle: handleCheck.error });
      return;
    }
    setFieldErrors({});

    const [firstName, ...rest] = profile.value.displayName.split(/\s+/);
    const { error } = await signUp.password({
      emailAddress: values.email.trim(),
      password: String(formData.get("password") ?? ""),
      firstName,
      lastName: rest.join(" ") || undefined,
      unsafeMetadata: {
        handle: profile.value.handle,
        displayName: profile.value.displayName,
        favoriteGenre: profile.value.favoriteGenre,
      },
    });
    if (error) return;

    const { error: sendError } = await signUp.verifications.sendEmailCode();
    if (sendError) setAlert(errorText(sendError));
    else setVerifying(true);
  };

  const verify = async (formData: FormData) => {
    setAlert(undefined);
    const { error } = await signUp.verifications.verifyEmailCode({ code: String(formData.get("code") ?? "").trim() });
    if (error) return;
    if (signUp.status !== "complete") {
      setAlert("Your account needs a few more details. Please try again.");
      return;
    }
    const { error: finalizeError } = await signUp.finalize({
      navigate: ({ decorateUrl }) => finishNavigation(decorateUrl(welcomeUrl), router.push),
    });
    if (finalizeError) setAlert(errorText(finalizeError));
  };

  const google = async () => {
    setAlert(undefined);
    const { error } = await signUp.sso({
      strategy: "oauth_google",
      redirectUrl: welcomeUrl,
      redirectCallbackUrl: "/sso-callback",
    });
    if (error) setAlert(errorText(error));
  };

  if (verifying) {
    return (
      <>
        <AuthHeading id="auth-title" title="One last step.">
          We sent a 6-digit code to {values.email}. Enter it to confirm it’s you.
        </AuthHeading>
        <form action={verify} className="mt-6 space-y-4">
          <FormAlert>{message}</FormAlert>
          <Field
            label="Verification code"
            name="code"
            required
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            placeholder="6-digit code"
            error={errorText(errors.fields.code)}
          />
          <SubmitButton busy={busy}>Create my account</SubmitButton>
        </form>
        <div className="mt-4 flex flex-wrap justify-between gap-2">
          <TextButton onClick={() => signUp.verifications.sendEmailCode()} disabled={busy}>
            Send a new code
          </TextButton>
          <TextButton
            onClick={async () => {
              await signUp.reset();
              setVerifying(false);
            }}
          >
            Change my details
          </TextButton>
        </div>
      </>
    );
  }

  return (
    <>
      <AuthHeading id="auth-title" title="Join the adventure.">
        Create your account to save a watchlist, track what you watch and find your people.
      </AuthHeading>
      <div className="mt-6 space-y-4">
        <GoogleButton onClick={google} busy={busy} label="Sign up with Google" />
        <OrDivider />
      </div>
      <form action={submit} className="mt-4 space-y-4">
        <FormAlert>{message}</FormAlert>
        <Field
          label="Your name"
          name="displayName"
          required
          maxLength={60}
          autoComplete="name"
          placeholder="What should we call you?"
          value={values.displayName}
          onChange={set("displayName")}
          error={fieldErrors.displayName ?? errorText(errors.fields.firstName ?? errors.fields.lastName)}
        />
        <Field
          label="Username"
          name="handle"
          required
          maxLength={30}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="aki.afterdark"
          value={values.handle}
          onChange={set("handle")}
          error={fieldErrors.handle}
          hint="How friends find you. Lowercase letters, numbers, dots and underscores."
        />
        <Field
          label="Email address"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={set("email")}
          error={errorText(errors.fields.emailAddress)}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          required
          minLength={PASSWORD_MIN_LENGTH}
          autoComplete="new-password"
          placeholder="Choose a password"
          error={errorText(errors.fields.password)}
          hint={`At least ${PASSWORD_MIN_LENGTH} characters. A short phrase works well.`}
        />
        <label className="block text-sm" htmlFor="auth-favoriteGenre">
          Favourite genre <span className="text-zinc-400">(optional)</span>
          <select
            id="auth-favoriteGenre"
            name="favoriteGenre"
            value={values.favoriteGenre}
            onChange={set("favoriteGenre")}
            className={`${inputClass} bg-elevated`}
          >
            <option value="">Pick one later</option>
            {favoriteGenres.map((genre) => (
              <option key={genre}>{genre}</option>
            ))}
          </select>
        </label>
        {/* Clerk's bot protection mounts here when enabled. */}
        <div id="clerk-captcha" />
        <SubmitButton busy={busy}>Create my account</SubmitButton>
      </form>
      <p className="mt-4 text-sm text-zinc-300">
        Already have an account? <TextButton onClick={onSwitchMode}>Sign in</TextButton>
      </p>
    </>
  );
}
