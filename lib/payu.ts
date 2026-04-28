import crypto from "node:crypto";

export type PayuRequestHashInput = {
  key: string;
  txnid: string;
  amount: string;
  productinfo: string;
  firstname: string;
  email: string;
  udf1?: string;
  udf2?: string;
  udf3?: string;
  udf4?: string;
  udf5?: string;
  salt: string;
};

export type PayuResponseHashInput = {
  additionalCharges?: string;
  salt: string;
  status: string;
  udf5?: string;
  udf4?: string;
  udf3?: string;
  udf2?: string;
  udf1?: string;
  email: string;
  firstname: string;
  productinfo: string;
  amount: string;
  txnid: string;
  key: string;
};

export type PayuCallbackFields = {
  key?: string;
  txnid?: string;
  amount?: string;
  productinfo?: string;
  firstname?: string;
  email?: string;
  status?: string;
  hash?: string;
  mihpayid?: string;
  error?: string;
  error_Message?: string;
  additionalCharges?: string;
  udf1?: string;
  udf2?: string;
  udf3?: string;
  udf4?: string;
  udf5?: string;
};

function sha512(value: string) {
  return crypto.createHash("sha512").update(value).digest("hex");
}

export function generatePayuTransactionId() {
  return `CR${Date.now()}${crypto.randomBytes(4).toString("hex")}`;
}

export function generatePayuRequestHash(input: PayuRequestHashInput) {
  const hashSequence = [
    input.key,
    input.txnid,
    input.amount,
    input.productinfo,
    input.firstname,
    input.email,
    input.udf1 ?? "",
    input.udf2 ?? "",
    input.udf3 ?? "",
    input.udf4 ?? "",
    input.udf5 ?? "",
    "",
    "",
    "",
    "",
    "",
    input.salt,
  ];

  return sha512(hashSequence.join("|"));
}

export function generatePayuResponseHash(input: PayuResponseHashInput) {
  const hashSequence = [
    input.salt,
    input.status,
    "",
    "",
    "",
    "",
    "",
    input.udf5 ?? "",
    input.udf4 ?? "",
    input.udf3 ?? "",
    input.udf2 ?? "",
    input.udf1 ?? "",
    input.email,
    input.firstname,
    input.productinfo,
    input.amount,
    input.txnid,
    input.key,
  ];

  if (input.additionalCharges) {
    hashSequence.unshift(input.additionalCharges);
  }

  return sha512(hashSequence.join("|"));
}

export function isValidPayuResponseHash(
  fields: PayuCallbackFields,
  salt: string,
) {
  if (
    !fields.hash ||
    !fields.status ||
    !fields.email ||
    !fields.firstname ||
    !fields.productinfo ||
    !fields.amount ||
    !fields.txnid ||
    !fields.key
  ) {
    return false;
  }

  const expectedHash = generatePayuResponseHash({
    salt,
    additionalCharges: fields.additionalCharges,
    status: fields.status,
    udf5: fields.udf5,
    udf4: fields.udf4,
    udf3: fields.udf3,
    udf2: fields.udf2,
    udf1: fields.udf1,
    email: fields.email,
    firstname: fields.firstname,
    productinfo: fields.productinfo,
    amount: fields.amount,
    txnid: fields.txnid,
    key: fields.key,
  });

  const expected = Buffer.from(expectedHash, "utf8");
  const actual = Buffer.from(fields.hash, "utf8");

  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

export function formDataToPayuCallbackFields(formData: FormData) {
  return Object.fromEntries(formData.entries()) as PayuCallbackFields;
}
