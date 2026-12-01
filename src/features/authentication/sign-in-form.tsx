"use client";

import { useSignIn } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AuthHeading,
  errorText,
  Field,
  finishNavigation,
  FormAlert,
  GoogleButton,
  OrDivider,
  SubmitButton,
  TextButton,
} from "./auth-ui";

type Step = "credentials" | "email-code" | "verify-device";

/**
 * Email + password sign-in, with an emailed one-time code as an alternative
 * and Google. Handles Clerk's new-device check (`needs_client_trust`) and
 * email-code second factors.
 */
export function SignInForm({ redirectTo, onSwitchMode }: { redirectTo: string; onSwitchMode: () => void }) {
  const { signIn, errors, fetchStatus } = useSignIn();
  const router = useRouter();
  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [alert, setAlert] = useState<string>();
  const busy = fetchStatus === "fetching";
  // Field errors render under their inputs; anything else shows as an alert.
  const message = alert ?? errorText(errors.global?.[0]);

  const finish = async () => {
    const { error } = await signIn.finalize({
      navigate: ({ decorateUrl }) => finishNavigation(decorateUrl(redirectTo), router.push),
    });
    if (error) setAlert(errorText(error));
    else router.refresh();
  };

  /** Route on the sign-in status after a step succeeds. */
  const advance = async () => {
    if (signIn.status === "complete") return finish();
    if (signIn.status === "needs_client_trust" || signIn.status === "needs_second_factor") {
      const canEmail = signIn.supportedSecondFactors.some((factor) => factor.strategy === "email_code");
      if (!canEmail) {
        setAlert("This account needs a verification method this form doesn’t support yet.");
        return;
      }
      const { error } = await signIn.mfa.sendEmailCode();
      if (error) setAlert(errorText(error));
      else setStep("verify-device");
      return;
    }
    setAlert("We couldn’t finish signing you in. Please try again.");
  };

  const submitPassword = async (formData: FormData) => {
    setAlert(undefined);
    const emailAddress = String(formData.get("email") ?? "").trim();
    setEmail(emailAddress);
    const { error } = await signIn.password({ emailAddress, password: String(formData.get("password") ?? "") });
    if (!error) await advance();
  };

  const sendEmailCode = async () => {
    setAlert(undefined);
    if (!email) {
      setAlert("Enter your email address first.");
      return;
    }
    const { error } = await signIn.emailCode.sendCode({ emailAddress: email });
    if (error) setAlert(errorText(error));
    else setStep("email-code");
  };

  const verifyCode = async (formData: FormData) => {
    setAlert(undefined);
    const code = String(formData.get("code") ?? "").trim();
    const { error } =
      step === "email-code" ? await signIn.emailCode.verifyCode({ code }) : await signIn.mfa.verifyEmailCode({ code });
    if (!error) await advance();
  };

  const google = async () => {
    setAlert(undefined);
    const { error } = await signIn.sso({
      strategy: "oauth_google",
      redirectUrl: `/welcome?next=${encodeURIComponent(redirectTo)}`,
      redirectCallbackUrl: "/sso-callback",
    });
    if (error) setAlert(errorText(error));
  };

  const startOver = async () => {
    await signIn.reset();
    setStep("credentials");
    setAlert(undefined);
  };

  if (step !== "credentials") {
    return (
      <>
        <AuthHeading id="auth-title" title="Check your inbox.">
          {step === "email-code"
            ? `We sent a sign-in code to ${email}.`
            : `New device? We sent a code to ${email} to make sure it’s you.`}
        </AuthHeading>
        <form action={verifyCode} className="mt-6 space-y-4">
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
          <SubmitButton busy={busy}>Continue</SubmitButton>
        </form>
        <div className="mt-4 flex flex-wrap justify-between gap-2">
          <TextButton onClick={step === "email-code" ? sendEmailCode : () => signIn.mfa.sendEmailCode()} disabled={busy}>
            Send a new code
          </TextButton>
          <TextButton onClick={startOver}>Use a different email</TextButton>
        </div>
      </>
    );
  }

  return (
    <>
      <AuthHeading id="auth-title" title="Your world awaits.">
        Welcome back. Sign in to pick up where you left off.
      </AuthHeading>
      <div className="mt-6 space-y-4">
        <GoogleButton onClick={google} busy={busy} label="Continue with Google" />
        <OrDivider />
      </div>
      <form action={submitPassword} className="mt-4 space-y-4">
        <FormAlert>{message}</FormAlert>
        <Field
          label="Email address"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={errorText(errors.fields.identifier)}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Your password"
          error={errorText(errors.fields.password)}
        />
        <SubmitButton busy={busy}>Enter your world</SubmitButton>
      </form>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-300">
        <TextButton onClick={sendEmailCode} disabled={busy}>
          Email me a code instead
        </TextButton>
        <span>
          New to Yoru? <TextButton onClick={onSwitchMode}>Create an account</TextButton>
        </span>
      </div>
    </>
  );
}
