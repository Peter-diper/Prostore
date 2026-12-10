import Image from "next/image";
import Link from "next/link";
import { APP_NAME } from "@/lib/const/index";
import Menu from "./menu";

const Header = () => {
  return (
    <header className="w-full border-b">
      <div className="wrapper flex-between">
        {/* logo section */}
        <div className="flex-start">
          <Link href={"/"} className="flex-start">
            <Image
              src={"/images/logo.png"}
              alt={`${APP_NAME}`}
              height={70}
              width={70}
              priority={true}
            />
            <span className="hidden lg:block font-bold text-2xl ml-3">
              {APP_NAME}
            </span>
          </Link>
        </div>

        {/* right side section */}
        <Menu />
      </div>
    </header>
  );
};

export default Header;
