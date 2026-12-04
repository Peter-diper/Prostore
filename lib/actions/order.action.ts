"use server";

import { isRedirectError } from "next/dist/client/components/redirect-error";
import { convertToPlaneObject, formatError } from "../utils";
import { auth } from "../../auth";
import { getMyCart } from "./cart.action";
import { getUserById } from "./user.action";
import { insertOrderSchema } from "../validators";
import { prisma } from "../../db/prisma";
import {
  CartItem,
  PaymentResult,
  PayPalCreateOrderResponse,
} from "../../types";
import { paypal } from "../paypal";
import { revalidatePath } from "next/cache";

// Create Order and create the Oder Items

export async function createOrder() {
  try {
    // validate user
    const session = await auth();
    if (!session) throw new Error("User is not Authenticated");

    const cart = await getMyCart();
    const userId = session.user?.id;
    if (!userId) throw new Error("User not found");

    const user = await getUserById(userId);

    // check if statement
    if (!cart || cart.items.length === 0)
      return {
        success: false,
        message: "Your cart is emty",
        redirectTo: "/cart",
      };

    if (!user.address)
      return {
        success: false,
        message: "No shippin address",
        redirectTo: "/shippin-address",
      };

    if (!user.paymentMethod)
      return {
        success: false,
        message: "No payment method",
        redirectTo: "/payment-method",
      };

    // Create order object

    const order = insertOrderSchema.parse({
      userId: user.id,
      shippingAddress: user.address,
      paymentMethod: user.paymentMethod,
      itemsPrice: cart.itemsPrice,
      shippingPrice: cart.shippingPrice,
      totalPrice: cart.totalPrice,
      taxPrice: cart.taxPrice,
    });

    // create a transaction to create order and order items in database
    const insertedOrderId = await prisma.$transaction(async (tx) => {
      const insertedOrder = await tx.order.create({
        data: order,
      });
      // create order item
      for (const item of cart.items as CartItem[]) {
        await tx.orderItem.create({
          data: {
            ...item,
            price: item.price,
            orderId: insertedOrder.id,
          },
        });
      }

      // clear the cart with update

      await tx.cart.update({
        where: { id: cart.id },
        data: {
          items: [],
          totalPrice: 0,
          taxPrice: 0,
          itemsPrice: 0,
          shippingPrice: 0,
        },
      });

      // return the transaction id
      return insertedOrder.id;
    });

    if (!insertedOrderId) throw new Error("Order not created");

    return {
      success: true,
      message: "order created succesfuly",
      redirectTo: `/order/${insertedOrderId}`,
    };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return { success: false, message: formatError(error) };
  }
}

export async function getOrderById(orderId: string) {
  // find order
  const data = await prisma.order.findFirst({
    where: { id: orderId },
    include: {
      orderItems: true,
      user: {
        select: { name: true, email: true },
      },
    },
  });

  return convertToPlaneObject(data);
}
// create new paypal order
export async function createPaypalOrder(orderId: string) {
  try {
    //Get order from the data base
    const order = await prisma.order.findFirst({ where: { id: orderId } });

    if (order) {
      // Create PayPal order
      const paypalOrder: PayPalCreateOrderResponse = await paypal.createOrder(
        Number(order.totalPrice),
      );

      // Update order with paypal order id
      await prisma.order.update({
        where: { id: orderId },
        data: {
          paymentResult: {
            id: paypalOrder.id,
            email_address: "",
            status: "",
            pricePaid: 0,
          },
        },
      });

      return {
        success: true,
        message: "Item order created successfully",
        data: paypalOrder.id,
      };
    } else {
      throw new Error("Order not found");
    }
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
