import { connectToDatabase } from "@/lib/mongoose";
import type { RegistrationInput } from "@/lib/validation";
import { RegistrationModel } from "@/models/Registration";

export async function findPaidRegistrationByContact(email: string, phone: string) {
  await connectToDatabase();

  return RegistrationModel.findOne({
    paymentStatus: "PAID",
    $or: [{ email }, { phone }],
  }).exec();
}

export async function createOrReusePendingRegistration(
  input: RegistrationInput,
  amount: string,
) {
  const paidRegistration = await findPaidRegistrationByContact(
    input.email,
    input.phone,
  );

  if (paidRegistration) {
    return {
      registration: null,
      duplicate: paidRegistration.email === input.email ? "email" : "phone",
    };
  }

  const reusableRegistration = await RegistrationModel.findOne({
    paymentStatus: { $in: ["PENDING_PAYMENT", "FAILED"] },
    $or: [{ email: input.email }, { phone: input.phone }],
  })
    .sort({ createdAt: -1 })
    .exec();

  if (reusableRegistration) {
    reusableRegistration.set({
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      altPhone: input.altPhone,
      qualification: input.qualification,
      paymentStatus: "PENDING_PAYMENT",
      amount,
    });

    const registration = await reusableRegistration.save();

    return { registration, duplicate: null };
  }

  const registration = await RegistrationModel.create({
      fullName: input.fullName,
      email: input.email,
      phone: input.phone,
      altPhone: input.altPhone,
      qualification: input.qualification,
      amount,
      paymentStatus: "PENDING_PAYMENT",
  });

  return { registration, duplicate: null };
}
