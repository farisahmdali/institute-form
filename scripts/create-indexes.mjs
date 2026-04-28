import mongoose from "mongoose";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to create Mongoose indexes.");
}

const paymentStatuses = ["PENDING_PAYMENT", "PAID", "FAILED"];

try {
  await mongoose.connect(databaseUrl);

  const registrationSchema = new mongoose.Schema(
    {
      fullName: { type: String, required: true },
      email: { type: String, required: true, lowercase: true, index: true },
      phone: { type: String, required: true, index: true },
      altPhone: { type: String, required: true },
      qualification: { type: String, required: true },
      paymentStatus: {
        type: String,
        enum: paymentStatuses,
        default: "PENDING_PAYMENT",
        required: true,
        index: true,
      },
      transactionId: { type: String, unique: true, sparse: true },
      payuPaymentId: String,
      amount: { type: String, required: true },
    },
    {
      collection: "registrations",
      timestamps: true,
    },
  );

  registrationSchema.index(
    { email: 1 },
    {
      name: "unique_paid_registration_email",
      unique: true,
      partialFilterExpression: { paymentStatus: "PAID" },
    },
  );

  registrationSchema.index(
    { phone: 1 },
    {
      name: "unique_paid_registration_phone",
      unique: true,
      partialFilterExpression: { paymentStatus: "PAID" },
    },
  );

  const Registration =
    mongoose.models.Registration ??
    mongoose.model("Registration", registrationSchema);

  await Registration.syncIndexes();

  console.log("Mongoose indexes synced.");
} finally {
  await mongoose.disconnect();
}
