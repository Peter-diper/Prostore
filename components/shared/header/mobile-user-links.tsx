"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../../../lib/utils";
import { Button } from "../../ui/button";
import {
  CornerDownLeft,
  Dot,
  ListOrderedIcon,
  PackageSearch,
  SquareChartGantt,
  SquareChevronLeft,
} from "lucide-react";
import { useSession } from "next-auth/react";

const LINKS = [
  { title: "User Profile", href: "/user/profile" },
  { title: "Order History", href: "/user/orders" },
];

const MobileUserLinksButton = () => {
  const pathname = usePathname();
  const { data, update } = useSession();

  console.log(data?.user.role);

  return (
    <div className="w-full flex mt-6 flex-col gap-2">
      {LINKS.map((item) => (
        <Button key={item.href} className={"w-full p-6"}>
          <Link
            className="w-full h-full py-6 items-center flex rounded-md justify-between"
            href={item.href}
          >
            {item.title}
            {pathname === item.href && <Dot className="scale-200" />}
          </Link>
        </Button>
      ))}

      {data && data?.user?.role === "admin" && (
        <Button className={"w-full p-6"}>
          <Link
            className="w-full h-full py-6 items-center flex rounded-md justify-between"
            href={"/admin/overview"}
          >
            {pathname === "/admin/overview" && <Dot className="scale-200" />}
            Admin
          </Link>
        </Button>
      )}
    </div>
  );
};

export default MobileUserLinksButton;
