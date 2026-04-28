import Link from "next/link";

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ registrationId?: string; txnid?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-xl rounded-lg border border-emerald-200 bg-white p-8 text-center shadow-lg shadow-slate-900/5">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-700">
          ✓
        </div>
        <h1 className="mt-5 text-3xl font-bold text-slate-950">
          Registration Confirmed
        </h1>
        <p className="mt-3 text-slate-600">
          Your payment was verified successfully and your course registration is
          marked as paid.
        </p>
        <div className="mt-6 rounded-md bg-slate-50 p-4 text-left text-sm text-slate-700">
          <p>
            <span className="font-semibold">Registration ID:</span>{" "}
            {params.registrationId ?? "Unavailable"}
          </p>
          <p className="mt-2">
            <span className="font-semibold">Transaction ID:</span>{" "}
            {params.txnid ?? "Unavailable"}
          </p>
        </div>
        <Link
          className="mt-6 inline-flex rounded-md bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
          href="/register"
        >
          Register another student
        </Link>
      </section>
    </main>
  );
}
