import { auth } from "@/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOrderSummary } from "../../../lib/actions/order.actions";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/utils";
import { BadgeDollarSign, Barcode, CreditCard, Users } from "lucide-react";
import { Metadata } from "next";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import Charts from "./chart";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

const AdminOverviewPage = async () => {
  const session = await auth();

  if (session?.user.role !== "admin") {
    throw new Error("admin permission required");
  }

  const summary = await getOrderSummary();

  const stats = [
    {
      title: "Total Revenue",
      value: formatCurrency(
        summary.totalSales._sum.totalPrice?.toString() ?? "0",
      ),
      icon: BadgeDollarSign,
    },
    {
      title: "Sales",
      value: formatNumber(summary.ordersCount),
      icon: CreditCard,
    },
    {
      title: "Customers",
      value: formatNumber(summary.usersCount),
      icon: Users,
    },
    {
      title: "Products",
      value: formatNumber(summary.productsCount),
      icon: Barcode,
    },
  ];

  console.log(summary.salesData);

  return (
    <main className="space-y-6 pb-8">
      {/* Page Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Here&apos;s an overview of your store performance.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card key={stat.title} className="shadow-sm">
              <CardContent className="flex items-center justify-between p-5">
                <div className="min-w-0 space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>
                  <p className="break-words text-2xl font-bold tracking-tight">
                    {stat.value}
                  </p>
                </div>

                <div className="ml-3 flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted">
                  <Icon className="size-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Dashboard Content */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-7">
        {/* Chart */}
        <Card className="min-h-[420px] shadow-sm xl:col-span-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Overview</CardTitle>
          </CardHeader>

          <CardContent className="pl-2">
            <Charts data={{ salesData: summary.salesData }} />
          </CardContent>
        </Card>

        {/* Recent Sales */}
        <Card className="shadow-sm xl:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Recent Sales
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Your latest customer orders.
            </p>
          </CardHeader>

          <CardContent className="px-0 sm:px-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-6 sm:pl-0">Buyer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead className="pr-6 sm:pr-0">Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {summary.latestOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="max-w-[120px] truncate pl-6 font-medium sm:pl-0">
                        {order.user?.name || "Deleted user"}
                      </TableCell>

                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {formatDateTime(order.createdAt).dateOnly}
                      </TableCell>

                      <TableCell className="whitespace-nowrap font-medium">
                        {formatCurrency(order.totalPrice)}
                      </TableCell>

                      <TableCell className="pr-6 sm:pr-0">
                        <Link
                          href={`/order/${order.id}`}
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          Details
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}

                  {summary.latestOrders.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="h-24 text-center text-muted-foreground"
                      >
                        No recent orders.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
};

export default AdminOverviewPage;
