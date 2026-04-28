import { getPayuConfig } from "@/lib/env";
import { redirectWithParams } from "@/lib/http";
import {
  formDataToPayuCallbackFields,
  isValidPayuResponseHash,
} from "@/lib/payu";
import { connectToDatabase } from "@/lib/mongoose";
import { RegistrationModel } from "@/models/Registration";

export async function POST(request: Request) {
  const config = getPayuConfig();
  const formData = await request.formData();
  const fields = formDataToPayuCallbackFields(formData);
  const failureUrl = `${config.appUrl}/payment/failure`;

  if (!isValidPayuResponseHash(fields, config.salt)) {
    return redirectWithParams(failureUrl, {
      reason: "invalid_hash",
      txnid: fields.txnid,
    });
  }

  if (fields.txnid) {
    await connectToDatabase();
    const registration = await RegistrationModel.findOne({
      transactionId: fields.txnid,
    }).exec();

    if (registration && registration.paymentStatus !== "PAID") {
      registration.set({
        paymentStatus: "FAILED",
        payuPaymentId: fields.mihpayid,
      });
      await registration.save();
    }
  }

  return redirectWithParams(failureUrl, {
    reason: fields.error_Message || fields.error || fields.status || "failed",
    txnid: fields.txnid,
  });
}
