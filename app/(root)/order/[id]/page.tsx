import { Metadata } from "next";
import { getOrderById } from "../../../../lib/actions/order.actions";
import { notFound } from "next/navigation";
import OrderDetaiTable from "./order-details-table";
import { ShippingAddress } from "../../../../types";
import { auth } from "../../../../auth";

export const metadata: Metadata = {
  title: "Panora | Order Details",
};

const OrderDetailsPage = async (props: { params: Promise<{ id: string }> }) => {
  const { id } = await props.params;
  const session = await auth();

  const order = await getOrderById(id);
  if (!order) notFound();

  return (
    <OrderDetaiTable
      isAdmin={session?.user.role === "admin" || false}
      paypalClientId={process.env.PAYPAL_CLIENT_ID || "sb"}
      order={{
        ...order,
        shippingAddress: order.shippingAddress as ShippingAddress,
      }}
    />
  );
};

export default OrderDetailsPage;
