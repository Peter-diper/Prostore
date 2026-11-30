import { generateAccessToken, paypal } from "../lib/paypal";
import { expect, jest, test } from "@jest/globals";

// Test to generate access token from paypal

test("generates a token from paypal", async () => {
  const tokenRespnse = await generateAccessToken();
  console.log(tokenRespnse);
  expect(typeof tokenRespnse).toBe("string");
  expect(tokenRespnse.length).toBeGreaterThan(0);
}, 15000);

// Test to create a paypal order

test("test a paypal order", async () => {
  const token = await generateAccessToken();
  const price = 10.0;

  const orderResponse = await paypal.createOrder(price);
  console.log(orderResponse);

  expect(orderResponse).toHaveProperty("id");
  expect(orderResponse).toHaveProperty("status");
  expect(orderResponse.status).toBe("CREATED");
});

// Test to capture payment with a mock order
test("simulate capture a payment from an order", async () => {
  const orderId = "100";

  const mockCapurePayment = jest
    .spyOn(paypal, "capturePayment")
    .mockResolvedValue({
      status: "COMPLETED",
    });

  const captureResponse = await paypal.capturePayment(orderId);
  expect(captureResponse).toHaveProperty("status", "COMPLETED");
  mockCapurePayment.mockRestore();
});
