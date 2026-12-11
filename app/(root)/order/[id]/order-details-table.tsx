"use client";

import { Badge } from "../../../../components/ui/badge";
import { Card, CardContent } from "../../../../components/ui/card";
import {
  formatCurrency,
  formatDateTime,
  formatId,
} from "../../../../lib/utils";
import { Order } from "../../../../types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../components/ui/table";
import Link from "next/link";
import Image from "next/image";
import {
  PayPalButtons,
  PayPalScriptProvider,
  usePayPalScriptReducer,
} from "@paypal/react-paypal-js";
import {
  createPaypalOrder,
  approvePaypalOrder,
  deliverOrder,
  updateOrderToPaidByCOD,
} from "../../../../lib/actions/order.actions";
import { toast } from "../../../../components/ui/toast";
import { Button } from "../../../../components/ui/button";
import { useTransition } from "react";

const MarkAsPaidButton = ({ orderId }: { orderId: string }) => {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          const res = await updateOrderToPaidByCOD(orderId);

          toast.add({
            type: res.success ? "default" : "error",
            description: res.message,
          });
        })
      }
    >
      {isPending ? "processing..." : "Mark As Paid"}
    </Button>
  );
};

const MarkAsDeliveredButton = ({ orderId }: { orderId: string }) => {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          const res = await deliverOrder(orderId);

          toast.add({
            type: res.success ? "default" : "error",
            description: res.message,
          });
        })
      }
    >
      {isPending ? "processing..." : "Mark As Delivered"}
    </Button>
  );
};

const OrderDetaiTable = ({
  order,
  paypalClientId,
  isAdmin,
}: {
  order: Order;
  paypalClientId: string;
  isAdmin: boolean;
}) => {
  const {
    shippingAddress,
    orderItems,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
    paymentMethod,
    isPaid,
    paidAt,
    isDeliverd,
    deliveredAt,
  } = order;

  const handleCreatePayPalOrder = async (): Promise<string> => {
    const res = await createPaypalOrder(order.id);

    if (!res.success) {
      toast.add({
        description: res.message,
        type: "error",
        priority: "high",
      });
    }
    if (typeof res.data !== "string" || !res.data) {
      throw new Error("PayPal Order ID is missing");
    }

    return res.data;
  };

  const handleApprovePayPalOrder = async (data: { orderID: string }) => {
    const res = await approvePaypalOrder(order.id, data);
    toast.add({
      description: res.message,
      type: !res.message ? "error" : "success",
      priority: "high",
    });
  };

  return (
    <>
      <Badge
        variant={"outline"}
        className="mb-3 px-4 py-6 text-2xl font-medium"
      >
        <span>Order: </span> {formatId(order.id)}
      </Badge>
      <form className="grid gap-4 md:grid-cols-5">
        <div className="col-span-3 flex flex-col gap-4">
          <Card>
            <CardContent className="p-4 flex flex-col gap-4">
              <h2 className="text-xl pb-4">Payment Method</h2>
              <p>{paymentMethod}</p>
              {isPaid ? (
                <Badge className="p-4 rounded-sm" variant="secondary">
                  Paid at {formatDateTime(paidAt!).dateTime}
                </Badge>
              ) : (
                <Badge className="p-4 rounded-sm" variant="destructive">
                  Not paid
                </Badge>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 gap-4 flex flex-col ">
              <h2 className="text-xl pb-4">Shipping Address</h2>
              <p>{shippingAddress.fullname}</p>
              <p>
                {shippingAddress.streetAddress}, {shippingAddress.city},{" "}
                {shippingAddress.postalCode}, {shippingAddress.country}{" "}
              </p>
              {isDeliverd ? (
                <Badge className="p-4 rounded-sm" variant="secondary">
                  Delivered at {formatDateTime(deliveredAt!).dateTime}
                </Badge>
              ) : (
                <Badge className="p-4 rounded-sm" variant="destructive">
                  Not delivered
                </Badge>
              )}
            </CardContent>
          </Card>
          <Card className="md:col-span-2">
            <CardContent className="p-4 ">
              <h2 className="text-xl pb-4">Order Items</h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Price</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orderItems.map((item) => (
                    <TableRow key={item.slug}>
                      <TableCell>
                        <Link
                          href={`/product/${item.slug}`}
                          className="flex items-center"
                        >
                          <Image
                            src={item.image}
                            alt={item.name}
                            width={50}
                            height={50}
                          ></Image>
                          <span className="px-2">
                            {item.name.slice(0, 10)} ...
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <span className="px-2">{item.qty}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        ${item.price}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-2 col-span-3">
          <Card>
            <CardContent className="p-4 space-y-4 gap-4">
              <h2 className="text-xl pb-4">Order Summary</h2>
              <div className="flex justify-between">
                <div>Items</div>
                <div>{formatCurrency(itemsPrice)}</div>
              </div>
              <div className="flex justify-between">
                <div>Tax</div>
                <div>{formatCurrency(taxPrice)}</div>
              </div>
              <div className="flex justify-between">
                <div>Shipping</div>
                <div>{formatCurrency(shippingPrice)}</div>
              </div>
              <div className="flex justify-between">
                <div>Total</div>
                <div>{formatCurrency(totalPrice)}</div>
              </div>
              {/* paypal payment */}
              {!isPaid && paymentMethod === "PayPal" && (
                <div className="bg-gre500">
                  <PayPalScriptProvider options={{ clientId: paypalClientId }}>
                    <PayPalButtons
                      createOrder={handleCreatePayPalOrder}
                      onApprove={handleApprovePayPalOrder}
                    />
                  </PayPalScriptProvider>
                </div>
              )}
              {/* Cash On Delivery */}
              {isAdmin && !isPaid && paymentMethod === "CashOnDelivery" && (
                <MarkAsPaidButton orderId={order.id} />
              )}

              {isAdmin && isPaid && !isDeliverd && (
                <MarkAsDeliveredButton orderId={order.id} />
              )}
            </CardContent>
          </Card>
        </div>
      </form>
    </>
  );
};

export default OrderDetaiTable;
