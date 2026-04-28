type RequiredEnvKey =
  | "DATABASE_URL"
  | "PAYU_KEY"
  | "PAYU_SALT"
  | "PAYU_BASE_URL"
  | "NEXT_PUBLIC_APP_URL"
  | "REGISTRATION_FEE_INR"
  | "PAYU_PRODUCT_INFO";

export const requiredEnvKeys: RequiredEnvKey[] = [
  "DATABASE_URL",
  "PAYU_KEY",
  "PAYU_SALT",
  "PAYU_BASE_URL",
  "NEXT_PUBLIC_APP_URL",
  "REGISTRATION_FEE_INR",
  "PAYU_PRODUCT_INFO",
] as const;

export function getRequiredEnv(key: RequiredEnvKey) {
  const value = process.env[key];

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}

export function getRegistrationFee() {
  const value = getRequiredEnv("REGISTRATION_FEE_INR");
  const amount = Number(value);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("REGISTRATION_FEE_INR must be a positive number");
  }

  return amount.toFixed(2);
}

export function getPayuConfig() {
  return {
    key: getRequiredEnv("PAYU_KEY"),
    salt: getRequiredEnv("PAYU_SALT"),
    baseUrl: getRequiredEnv("PAYU_BASE_URL"),
    appUrl: getRequiredEnv("NEXT_PUBLIC_APP_URL").replace(/\/$/, ""),
    productInfo: getRequiredEnv("PAYU_PRODUCT_INFO"),
    amount: getRegistrationFee(),
  };
}
