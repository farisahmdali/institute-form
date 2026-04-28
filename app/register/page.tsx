import { RegisterForm } from "@/components/RegisterForm";

export default function RegisterPage() {
  const registrationFee = process.env.REGISTRATION_FEE_INR;
  const feeLabel = registrationFee ? `INR ${registrationFee}` : "Configured fee";

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-5 text-slate-950 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-2xl">
        <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-lg shadow-slate-900/5 sm:p-8">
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
