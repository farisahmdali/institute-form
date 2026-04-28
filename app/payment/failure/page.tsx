import Link from "next/link";

export default async function PaymentFailurePage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string; txnid?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-xl rounded-lg border border-red-200 bg-white p-8 text-center shadow-lg shadow-slate-900/5">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-red-100 text-2xl font-bold text-red-700">
          !
        </div>
        <h1 className="mt-5 text-3xl font-bold text-slate-950">
          Payment Not Completed
        </h1>
        <p className="mt-3 text-slate-600">
          We could not verify a successful payment. You can return to the
          registration form and try again with the same details.
        </p>
        <div className="mt-6 rounded-md bg-slate-50 p-4 text-left text-sm text-slate-700">
          <p>
            <span className="font-semibold">Reason:</span>{" "}
            {params.reason ?? "Payment failed or was cancelled"}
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
          Try again
        </Link>
      </section>
    </main>
  );
}
