import { RegisterForm } from "@/components/RegisterForm";

export default function RegisterPage() {
  const registrationFee = process.env.REGISTRATION_FEE_INR;
  const feeLabel = registrationFee ? `INR ${registrationFee}` : "Configured fee";

  return (
    <main className="min-h-screen bg-[linear-gradient(135deg,#f6f8fb_0%,#e9f2ff_45%,#f7fafc_100%)] px-4 py-5 text-slate-950 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-8">
        <section className="py-2 lg:py-10">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-700 sm:text-sm sm:tracking-[0.16em]">
            Institute Course Admission
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight text-slate-950 sm:mt-4 sm:text-5xl">
            Secure your seat with a quick registration payment.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:mt-5 sm:text-base sm:leading-7">
            Complete your student details, accept the registration terms, and
            continue to PayU for a secure fee payment. Confirmation is issued
            immediately after successful verification.
          </p>

          <div className="mt-5 grid gap-3 text-sm text-slate-700 sm:mt-8 sm:grid-cols-3 lg:max-w-xl">
            <div className="rounded-md border border-white/70 bg-white/80 p-4 shadow-sm">
              <p className="font-bold text-slate-950">Verified</p>
              <p className="mt-1">Server-side payment validation</p>
            </div>
            <div className="rounded-md border border-white/70 bg-white/80 p-4 shadow-sm">
              <p className="font-bold text-slate-950">Secure</p>
              <p className="mt-1">PayU keys stay on backend</p>
            </div>
            <div className="rounded-md border border-white/70 bg-white/80 p-4 shadow-sm">
              <p className="font-bold text-slate-950">Responsive</p>
              <p className="mt-1">Works cleanly on mobile</p>
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-white/80 bg-white p-4 shadow-xl shadow-blue-950/10 sm:p-8">
          <div className="mb-5 border-b border-slate-200 pb-4 sm:mb-6 sm:pb-5">
            <h2 className="text-xl font-bold text-slate-950 sm:text-2xl">
              Student Registration
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              All fields are mandatory. Payment opens after backend validation.
            </p>
          </div>
          <RegisterForm feeLabel={feeLabel} />
        </section>
      </div>
    </main>
  );
}
