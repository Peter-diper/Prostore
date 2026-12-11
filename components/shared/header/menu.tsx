import ModeToggle from "./mode-toggle";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { SessionProvider } from "next-auth/react";
import { EllipsisVertical, LogOut, ShoppingCart, UserIcon } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import UserButton from "./user-button";
import MobileUserLinksButton from "./mobile-user-links";
import { signOutUser } from "../../../lib/actions/user.actions";
import { auth } from "../../../auth";

const Menu = async () => {
  const session = await auth();
  return (
    <div className="flex justify-end gap-3">
      <nav className="hidden md:flex w-full max-w-xs gap-1">
        <div className="flex items-center space-x-2">
          <ModeToggle />
          <Button variant="ghost">
            <Link className={"flex-center gap-2"} href={"/cart"}>
              <ShoppingCart /> Cart
            </Link>
          </Button>
          <UserButton />
        </div>
      </nav>
      {/* mobile */}
      <nav className="md:hidden">
        <Sheet>
          <SheetTrigger className="align-middle">
            <EllipsisVertical />
          </SheetTrigger>
          <SheetContent className="flex flex-col justify-between p-6 items-start gap-3 ">
            {/* content top section */}
            <div className="w-full">
              <SheetTitle className={"font-medium shimmer-color-gray-900 mb-4"}>
                {session?.user?.id && (
                  <span className=" h-12 w-9 rounded-full bg-foreground text-accent flex items-center justify-center ">
                    {session?.user?.name?.slice(0, 1).toUpperCase()}
                  </span>
                )}
              </SheetTitle>
              <div className="flex justify-between w-full">
                <ModeToggle />
                <Button variant={"ghost"}>
                  <Link href={"/cart"} className="flex gap-2 items-center">
                    <ShoppingCart /> Cart
                  </Link>
                </Button>
              </div>
              <SessionProvider session={session}>
                <MobileUserLinksButton />
              </SessionProvider>
            </div>

            {session?.user && (
              <form action={signOutUser} className="w-full">
                <Button
                  className={" flex items-center justify-between w-full p-6"}
                  type="submit"
                  variant={"destructive"}
                >
                  Sign Out <LogOut />
                </Button>
              </form>
            )}
            {!session?.user && (
              <Button className={"w-full p-6  bg-green-300/80 "}>
                <Link
                  className={
                    " gap-2  p-6  flex-center light:text-black text-white"
                  }
                  href={"/sign-in"}
                >
                  <UserIcon /> Sign In
                </Link>
              </Button>
            )}
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  );
};

export default Menu;
