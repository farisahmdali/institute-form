import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getPayuConfig } from "@/lib/env";
import { jsonError } from "@/lib/http";
import { connectToDatabase } from "@/lib/mongoose";
import {
  generatePayuRequestHash,
  generatePayuTransactionId,
} from "@/lib/payu";
import { findPaidRegistrationByContact } from "@/lib/registrations";
import { formatZodErrors, initiatePaymentSchema } from "@/lib/validation";
import {
  getRegistrationId,
  RegistrationModel,
} from "@/models/Registration";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = initiatePaymentSchema.safeParse(body);

    if (!parsed.success) {
      return jsonError(
        "Invalid payment request.",
        422,
        formatZodErrors(parsed.error),
      );
    }

    const config = getPayuConfig();
    await connectToDatabase();

    if (!mongoose.isValidObjectId(parsed.data.registrationId)) {
      return jsonError("Registration was not found.", 404);
    }

    const registration = await RegistrationModel.findById(
      parsed.data.registrationId,
    ).exec();

    if (!registration) {
      return jsonError("Registration was not found.", 404);
    }

    if (registration.paymentStatus === "PAID") {
      return jsonError("This registration has already been paid.", 409);
    }

    const paidDuplicate = await findPaidRegistrationByContact(
      registration.email,
      registration.phone,
    );

    if (paidDuplicate) {
      return jsonError(
        "A paid registration already exists for this email or phone number.",
        409,
      );
    }

    const transactionId = generatePayuTransactionId();
    const amount = config.amount;
    registration.set({
      transactionId,
      amount,
      paymentStatus: "PENDING_PAYMENT",
    });
    const updatedRegistration = await registration.save();
    const registrationId = getRegistrationId(updatedRegistration);

    const fields = {
      key: config.key,
      txnid: transactionId,
      amount,
      productinfo: config.productInfo,
      firstname: updatedRegistration.fullName,
      email: updatedRegistration.email,
      phone: updatedRegistration.phone,
      surl: `${config.appUrl}/api/payu/success`,
      furl: `${config.appUrl}/api/payu/failure`,
      hash: generatePayuRequestHash({
        key: config.key,
        txnid: transactionId,
        amount,
        productinfo: config.productInfo,
        firstname: updatedRegistration.fullName,
        email: updatedRegistration.email,
        udf1: registrationId,
        salt: config.salt,
      }),
      udf1: registrationId,
    };

    return NextResponse.json({
      payuUrl: config.baseUrl,
      fields,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to initiate payment.";

    return jsonError(message, 500);
  }
}
