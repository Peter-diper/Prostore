import "@/assets/styles/globals.css";
import { APP_NAME } from "../../lib/const";
import MainNav from "./main-nav";
import Image from "next/image";
import Menu from "../../components/shared/header/menu";
import { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: "Home",
};

export default function UserLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <div className="flex-col">
        <div className="border-b container mx-auto">
          <div className="flex items-center h-16 px-4">
            <Link href={"/"}>
              <Image
                loading="eager"
                src={"/images/logo.png"}
                height={55}
                width={55}
                alt="app_name"
              />
            </Link>
            <MainNav className="mx-6 " />
            {/* main nav */}

            <div className="ml-auto items-center flex space-x-4">
              {" "}
              <Menu />
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-4 p-8 pt-6 container mx-auto">
          {" "}
          {children}
        </div>
      </div>
    </>
  );
}
