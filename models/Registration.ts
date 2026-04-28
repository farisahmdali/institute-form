import mongoose, {
  HydratedDocument,
  InferSchemaType,
  Model,
  Schema,
} from "mongoose";

export const paymentStatuses = [
  "PENDING_PAYMENT",
  "PAID",
  "FAILED",
] as const;

export type PaymentStatus = (typeof paymentStatuses)[number];

const registrationSchema = new Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 150,
      index: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    altPhone: {
      type: String,
      required: true,
      trim: true,
    },
    qualification: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    paymentStatus: {
      type: String,
      enum: paymentStatuses,
      default: "PENDING_PAYMENT",
      required: true,
      index: true,
    },
    transactionId: {
      type: String,
      unique: true,
      sparse: true,
    },
    payuPaymentId: {
      type: String,
    },
    amount: {
      type: String,
      required: true,
    },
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

export type Registration = InferSchemaType<typeof registrationSchema>;
export type RegistrationDocument = HydratedDocument<Registration>;

export function getRegistrationId(registration: RegistrationDocument) {
  return registration._id.toString();
}

export const RegistrationModel =
  (mongoose.models.Registration as Model<Registration>) ??
  mongoose.model<Registration>("Registration", registrationSchema);
