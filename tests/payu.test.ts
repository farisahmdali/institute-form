import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  generatePayuRequestHash,
  generatePayuResponseHash,
  isValidPayuResponseHash,
} from "@/lib/payu";

function sha512(value: string) {
  return crypto.createHash("sha512").update(value).digest("hex");
}

describe("PayU hash helpers", () => {
  it("generates the expected request hash sequence", () => {
    const input = {
      key: "merchant-key",
      txnid: "CR123",
      amount: "500.00",
      productinfo: "Course Registration Fee",
      firstname: "Ananya Sharma",
      email: "ananya@example.com",
      salt: "merchant-salt",
    };

    const sequence =
      "merchant-key|CR123|500.00|Course Registration Fee|Ananya Sharma|ananya@example.com|||||||||||merchant-salt";

    expect(generatePayuRequestHash(input)).toBe(sha512(sequence));
  });

  it("includes udf fields in the request hash sequence", () => {
    const input = {
      key: "2kM9hG",
      txnid: "CR17773849174684d3f8be5",
      amount: "500.00",
      productinfo: "Course Registration Fee",
      firstname: "Faris",
      email: "farisahmdaliz@gmail.com",
      udf1: "69f0bdd50308d6c3a6aa9bae",
      salt: "B0AtOqaBpbubBV1Tl8tlrObFS0gTBzMq",
    };

    const sequence =
      "2kM9hG|CR17773849174684d3f8be5|500.00|Course Registration Fee|Faris|farisahmdaliz@gmail.com|69f0bdd50308d6c3a6aa9bae||||||||||B0AtOqaBpbubBV1Tl8tlrObFS0gTBzMq";

    expect(generatePayuRequestHash(input)).toBe(
      "750effc0bf7a77b6bda434ceb91a128a260a32004a857464a33d345b997dc0915e1a2001090efa9d6a4b221a4580303bd44ea75f1c68bff970037317a4a6f690",
    );
    expect(generatePayuRequestHash(input)).toBe(sha512(sequence));
  });

  it("generates the expected response hash sequence", () => {
    const input = {
      salt: "merchant-salt",
      status: "success",
      email: "ananya@example.com",
      firstname: "Ananya Sharma",
      productinfo: "Course Registration Fee",
      amount: "500.00",
      txnid: "CR123",
      key: "merchant-key",
    };

    const sequence =
      "merchant-salt|success|||||||||||ananya@example.com|Ananya Sharma|Course Registration Fee|500.00|CR123|merchant-key";

    expect(generatePayuResponseHash(input)).toBe(sha512(sequence));
  });

  it("validates a callback hash in constant-time compatible form", () => {
    const hash = generatePayuResponseHash({
      salt: "merchant-salt",
      status: "success",
      email: "ananya@example.com",
      firstname: "Ananya Sharma",
      productinfo: "Course Registration Fee",
      amount: "500.00",
      txnid: "CR123",
      key: "merchant-key",
    });

    expect(
      isValidPayuResponseHash(
        {
          hash,
          status: "success",
          email: "ananya@example.com",
          firstname: "Ananya Sharma",
          productinfo: "Course Registration Fee",
          amount: "500.00",
          txnid: "CR123",
          key: "merchant-key",
        },
        "merchant-salt",
      ),
    ).toBe(true);
  });

  it("supports PayU response hashes that include additional charges", () => {
    const input = {
      additionalCharges: "10.00",
      salt: "merchant-salt",
      status: "success",
      email: "ananya@example.com",
      firstname: "Ananya Sharma",
      productinfo: "Course Registration Fee",
      amount: "500.00",
      txnid: "CR123",
      key: "merchant-key",
    };

    const sequence =
      "10.00|merchant-salt|success|||||||||||ananya@example.com|Ananya Sharma|Course Registration Fee|500.00|CR123|merchant-key";

    expect(generatePayuResponseHash(input)).toBe(sha512(sequence));
  });
});
