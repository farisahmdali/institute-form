import { NextResponse } from "next/server";
import { getRegistrationFee } from "@/lib/env";
import { jsonError } from "@/lib/http";
import { createOrReusePendingRegistration } from "@/lib/registrations";
import { formatZodErrors, registrationSchema } from "@/lib/validation";
import { getRegistrationId } from "@/models/Registration";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registrationSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError(
        "Please fix the highlighted fields.",
        422,
        formatZodErrors(parsed.error),
      );
    }

    const amount = getRegistrationFee();
    const { registration, duplicate } = await createOrReusePendingRegistration(
      parsed.data,
      amount,
    );

    if (!registration) {
      return jsonError(
        `A paid registration already exists for this ${duplicate}.`,
        409,
      );
    }

    return NextResponse.json({
      registrationId: getRegistrationId(registration),
      paymentStatus: registration.paymentStatus,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create registration.";

    return jsonError(message, 500);
  }
}
