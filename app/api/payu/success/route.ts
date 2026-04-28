import { getPayuConfig } from "@/lib/env";
import { redirectWithParams } from "@/lib/http";
import {
  formDataToPayuCallbackFields,
  isValidPayuResponseHash,
} from "@/lib/payu";
import { connectToDatabase } from "@/lib/mongoose";
import { getRegistrationId, RegistrationModel } from "@/models/Registration";

export async function POST(request: Request) {
  const config = getPayuConfig();
  const formData = await request.formData();
  const fields = formDataToPayuCallbackFields(formData);
  const failureUrl = `${config.appUrl}/payment/failure`;
  const successUrl = `${config.appUrl}/payment/success`;

  if (!isValidPayuResponseHash(fields, config.salt)) {
    return redirectWithParams(failureUrl, {
      reason: "invalid_hash",
      txnid: fields.txnid,
    });
  }

  if (!fields.txnid) {
    return redirectWithParams(failureUrl, { reason: "missing_transaction" });
  }

  await connectToDatabase();
  const registration = await RegistrationModel.findOne({
    transactionId: fields.txnid,
  }).exec();

  if (!registration) {
    return redirectWithParams(failureUrl, {
      reason: "registration_not_found",
      txnid: fields.txnid,
    });
  }

  if (
    fields.status !== "success" ||
    fields.amount !== config.amount ||
    fields.key !== config.key
  ) {
    registration.set({
      paymentStatus: "FAILED",
      payuPaymentId: fields.mihpayid,
    });
    await registration.save();

    return redirectWithParams(failureUrl, {
      reason: "payment_not_verified",
      txnid: fields.txnid,
    });
  }

  registration.set({
    paymentStatus: "PAID",
    payuPaymentId: fields.mihpayid,
  });
  await registration.save();

  return redirectWithParams(successUrl, {
    registrationId: getRegistrationId(registration),
    txnid: fields.txnid,
  });
}
