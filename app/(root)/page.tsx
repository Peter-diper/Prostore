import { getLatestProducts } from "../../lib/actions/product.actions";
import ProductList from "../../components/shared/product/product-list";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Order Page",
};

const HomePage = async () => {
  const latestProduct = await getLatestProducts();

  return (
    <>
      <ProductList data={latestProduct} title="Newest Arrivals" limit={4} />
    </>
  );
};

export default HomePage;
