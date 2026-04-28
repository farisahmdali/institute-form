"use client";

import { FormEvent, ReactNode, useMemo, useState } from "react";

type FormState = {
  fullName: string;
  email: string;
  phone: string;
  altPhone: string;
  qualification: string;
  termsAccepted: boolean;
};

type PayuInitiateResponse = {
  payuUrl: string;
  fields: Record<string, string>;
};

type FormErrors = Partial<Record<keyof FormState | "form", string>>;
type TouchedFields = Partial<Record<keyof FormState, boolean>>;
type SubmitStage = "idle" | "saving" | "preparingPayment" | "redirecting";

const initialFormState: FormState = {
  fullName: "",
  email: "",
  phone: "",
  altPhone: "",
  qualification: "",
  termsAccepted: false,
};

function validateForm(form: FormState) {
  const errors: FormErrors = {};

  if (!form.fullName.trim()) {
    errors.fullName = "Please enter the student's full name.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (!/^\d{10}$/.test(form.phone.trim())) {
    errors.phone = "Please enter a 10 digit phone number.";
  }
  if (!/^\d{10}$/.test(form.altPhone.trim())) {
    errors.altPhone = "Please enter a 10 digit alternative phone number.";
  }
  if (!form.qualification.trim()) {
    errors.qualification = "Please enter the education qualification.";
  }
  if (!form.termsAccepted) {
    errors.termsAccepted = "Please accept the terms and conditions.";
  }

  return errors;
}

function sanitizePhone(value: string) {
  return value.replace(/\D/g, "").slice(0, 10);
}

function getLoadingLabel(stage: SubmitStage) {
  if (stage === "saving") return "Saving details...";
  if (stage === "preparingPayment") return "Preparing payment...";
  if (stage === "redirecting") return "Redirecting to PayU...";
  return "Register & Pay";
}

function submitPayuForm({ payuUrl, fields }: PayuInitiateResponse) {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = payuUrl;
  form.target = "_self";
  form.acceptCharset = "UTF-8";
  form.style.display = "none";

  Object.entries(fields).forEach(([name, value]) => {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  });

  document.body.appendChild(form);

  HTMLFormElement.prototype.submit.call(form);
}

export function RegisterForm({ feeLabel }: { feeLabel: string }) {
  const [form, setForm] = useState<FormState>(initialFormState);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [submitStage, setSubmitStage] = useState<SubmitStage>("idle");

  const validationErrors = useMemo(() => validateForm(form), [form]);
  const isSubmitting = submitStage !== "idle";
  const isFormValid = Object.keys(validationErrors).length === 0;
  const isSubmitDisabled = isSubmitting || !isFormValid;

  function updateField<K extends keyof FormState>(
    key: K,
    value: FormState[K],
  ) {
    const nextForm = { ...form, [key]: value };

    setForm(nextForm);
    setErrors((current) => ({
      ...current,
      [key]: touched[key] || submitAttempted ? validateForm(nextForm)[key] : undefined,
      form: undefined,
    }));
  }

  function handleBlur(key: keyof FormState) {
    setTouched((current) => ({ ...current, [key]: true }));
    setErrors((current) => ({
      ...current,
      [key]: validateForm(form)[key],
    }));
  }

  function showFieldError(key: keyof FormState) {
    return touched[key] || submitAttempted ? errors[key] ?? validationErrors[key] : undefined;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitAttempted(true);

    const nextErrors = validateForm(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    try {
      setSubmitStage("saving");

      const registrationResponse = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          email: form.email.trim().toLowerCase(),
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          altPhone: form.altPhone.trim(),
          qualification: form.qualification.trim(),
        }),
      });

      const registrationData = await registrationResponse.json().catch(() => ({
        error: "We could not read the registration response.",
      }));

      if (!registrationResponse.ok) {
        setErrors({
          form:
            registrationData.error ??
            "We could not save your registration. Please try again.",
          ...(registrationData.details ?? {}),
        });
        return;
      }

      setSubmitStage("preparingPayment");

      const paymentResponse = await fetch("/api/payu/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationId: registrationData.registrationId,
        }),
      });

      const paymentData = await paymentResponse.json().catch(() => ({
        error: "We could not read the PayU payment response.",
      }));

      if (!paymentResponse.ok) {
        setErrors({
          form:
            paymentData.error ??
            "We could not start the PayU payment. Please try again.",
        });
        return;
      }

      if (!paymentData.payuUrl || !paymentData.fields) {
        setErrors({
          form: "PayU payment details were not generated. Please try again.",
        });
        return;
      }

      setSubmitStage("redirecting");
      submitPayuForm(paymentData);
    } catch {
      setErrors({
        form: "Something went wrong. Please check your connection and try again.",
      });
    } finally {
      setSubmitStage("idle");
    }
  }

  return (
    <form className="grid gap-4 sm:gap-5" onSubmit={onSubmit} noValidate>
      {errors.form ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-6 text-red-700">
          {errors.form}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id="fullName"
          label="Full Name"
          error={showFieldError("fullName")}
        >
          <input
            className="field"
            id="fullName"
            value={form.fullName}
            onChange={(event) => updateField("fullName", event.target.value)}
            onBlur={() => handleBlur("fullName")}
            placeholder="Enter student full name"
            autoComplete="name"
            disabled={isSubmitting}
            required
            aria-invalid={Boolean(showFieldError("fullName"))}
            aria-describedby="fullName-error"
          />
        </Field>

        <Field
          id="email"
          label="Email Address"
          error={showFieldError("email")}
        >
          <input
            className="field"
            id="email"
            type="email"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            onBlur={() => handleBlur("email")}
            placeholder="student@example.com"
            autoComplete="email"
            disabled={isSubmitting}
            required
            aria-invalid={Boolean(showFieldError("email"))}
            aria-describedby="email-error"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id="phone"
          label="Phone Number"
          error={showFieldError("phone")}
          helper="Use 10 digits only, without +91."
        >
          <input
            className="field"
            id="phone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={form.phone}
            onChange={(event) =>
              updateField("phone", sanitizePhone(event.target.value))
            }
            onBlur={() => handleBlur("phone")}
            placeholder="10 digit mobile number"
            autoComplete="tel"
            disabled={isSubmitting}
            required
            aria-invalid={Boolean(showFieldError("phone"))}
            aria-describedby="phone-helper phone-error"
          />
        </Field>

        <Field
          id="altPhone"
          label="Alternative Phone Number"
          error={showFieldError("altPhone")}
          helper="Use another 10 digit number."
        >
          <input
            className="field"
            id="altPhone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={form.altPhone}
            onChange={(event) =>
              updateField("altPhone", sanitizePhone(event.target.value))
            }
            onBlur={() => handleBlur("altPhone")}
            placeholder="Parent or guardian number"
            autoComplete="tel"
            disabled={isSubmitting}
            required
            aria-invalid={Boolean(showFieldError("altPhone"))}
            aria-describedby="altPhone-helper altPhone-error"
          />
        </Field>
      </div>

      <Field
        id="qualification"
        label="Education Qualification"
        error={showFieldError("qualification")}
      >
        <input
          className="field"
          id="qualification"
          value={form.qualification}
          onChange={(event) => updateField("qualification", event.target.value)}
          onBlur={() => handleBlur("qualification")}
          placeholder="Example: B.Com, Class 12, Diploma"
          autoComplete="organization-title"
          disabled={isSubmitting}
          required
          aria-invalid={Boolean(showFieldError("qualification"))}
          aria-describedby="qualification-error"
        />
      </Field>

      <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
        <div className="grid gap-3 sm:flex sm:items-start sm:justify-between sm:gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Registration Fee
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Pay securely through PayU after submitting your details.
            </p>
          </div>
          <p className="w-fit shrink-0 rounded bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-800">
            {feeLabel}
          </p>
        </div>
      </div>

      <label className="flex gap-3 rounded-md border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700">
        <input
          className="mt-1 size-4 shrink-0 rounded border-slate-300 disabled:cursor-not-allowed"
          id="termsAccepted"
          type="checkbox"
          checked={form.termsAccepted}
          disabled={isSubmitting}
          onChange={(event) =>
            updateField("termsAccepted", event.target.checked)
          }
          onBlur={() => handleBlur("termsAccepted")}
          required
          aria-invalid={Boolean(showFieldError("termsAccepted"))}
          aria-describedby="termsAccepted-error"
        />
        <span>
          I confirm that the information provided is accurate and I accept the
          institute&apos;s terms and conditions for course registration.
          {showFieldError("termsAccepted") ? (
            <span
              className="mt-1 block font-medium text-red-600"
              id="termsAccepted-error"
            >
              {showFieldError("termsAccepted")}
            </span>
          ) : null}
        </span>
      </label>

      <button
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-blue-700 px-5 py-3 text-base font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        type="submit"
        disabled={isSubmitDisabled}
      >
        {isSubmitting ? (
          <span
            className="size-4 rounded-full border-2 border-white/40 border-t-white motion-safe:animate-spin"
            aria-hidden="true"
          />
        ) : null}
        {getLoadingLabel(submitStage)}
      </button>

      {!isSubmitting && !isFormValid ? (
        <p className="text-center text-sm font-medium text-slate-600">
          Fill all details correctly and accept the terms to continue.
        </p>
      ) : null}
    </form>
  );
}

function Field({
  id,
  label,
  error,
  helper,
  children,
}: {
  id: keyof FormState;
  label: string;
  error?: string;
  helper?: string;
  children: ReactNode;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-semibold text-slate-800">{label}</span>
      {children}
      {helper ? (
        <span className="text-xs font-medium text-slate-500" id={`${id}-helper`}>
          {helper}
        </span>
      ) : null}
      {error ? (
        <span
          className="text-sm font-medium leading-5 text-red-600"
          id={`${id}-error`}
        >
          {error}
        </span>
      ) : null}
    </label>
  );
}
