import { Metadata } from "next";
import { getMyCart } from "../../../lib/actions/cart.actions";
import { auth } from "../../../auth";
import { getUserById } from "../../../lib/actions/user.actions";
import { redirect } from "next/navigation";
import { ShippingAddress } from "../../../types";
import CheckOutSteps from "../../../components/shared/checkout-steps";
import { Card, CardContent } from "../../../components/ui/card";
import Link from "next/link";
import { Button } from "../../../components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import Image from "next/image";
import { formatCurrency } from "../../../lib/utils";
import PlaceOrderForm from "./place-order-form";

export const metadata: Metadata = {
  title: "Place Order",
};

const PlaceOrderPage = async () => {
  const cart = await getMyCart();
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    throw new Error("user not found");
  }

  const user = await getUserById(userId);

  if (!cart || cart.items.length === 0) redirect("/cart");
  if (!user.address) redirect("/shipping-address");
  if (!user.paymentMethod) redirect("/payment-method");

  const userAddress = user.address as ShippingAddress;

  return (
    <>
      <CheckOutSteps current={3} />
      <h1 className="py-4 text-2xl">Place Order</h1>

      <div className="grid md:grid-cols-3  md:gap-5">
        <div className="md:col-span-2 space-y-4">
          <Card>
            <CardContent className="p-4  space-y-2">
              <h2 className="font-bold text-xl pb-4">Shipping Address</h2>
              <p>{userAddress.fullname}</p>
              <p>
                {userAddress.streetAddress}, {userAddress.city}{" "}
                {userAddress.postalCode}, {userAddress.country}{" "}
              </p>
              <div className="mt-3">
                <Link href={"/shipping-address"}>
                  <Button variant={"outline"} className={"rounded-lg"}>
                    Edit
                  </Button>
                </Link>
              </div>{" "}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4  space-y-2">
              <h2 className="font-bold text-xl pb-4">Payment Method</h2>
              <p className="text-[14px]">{user.paymentMethod}</p>
              <div className="mt-3">
                <Link href={"/payment-method"}>
                  <Button variant={"outline"} className={"rounded-lg"}>
                    Edit
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4  space-y-2">
              <h2 className="font-bold text-xl pb-4">Order Items</h2>

              <div className="mt-3">
                <Link href={"/payment-method"}>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Price</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {cart.items.map((item: (typeof cart.items)[number]) => (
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
                              />
                              <span className="px-2">
                                {item.name.slice(0, 10)} ...
                              </span>
                            </Link>
                          </TableCell>
                          <TableCell>
                            <span className="px-2">{item.qty}</span>
                          </TableCell>
                          <TableCell className="text-left ">
                            ${item.price}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="md:mt-0 mt-4">
          <Card>
            <CardContent className="p-4 gap-4 space-y-4">
              <div className="flex justify-between">
                <div className="text-[16px] font-bold">Items</div>
                <div>{formatCurrency(cart.itemsPrice)}</div>
              </div>{" "}
              <div className="flex justify-between">
                <div className="text-[16px] font-bold">Tax</div>
                <div>{formatCurrency(cart.taxPrice)}</div>
              </div>{" "}
              <div className="flex justify-between">
                <div className="text-[16px] font-bold">Shipping</div>
                <div>{formatCurrency(cart.shippingPrice)}</div>
              </div>{" "}
              <div className="flex justify-between">
                <div className="text-[16px] font-bold">Total</div>
                <div>{formatCurrency(cart.totalPrice)}</div>
              </div>
              <PlaceOrderForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default PlaceOrderPage;
