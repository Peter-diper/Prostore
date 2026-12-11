"use client";

import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Product } from "@/types";
import { productDefaultValues } from "@/lib/const";
import { productFormSchema } from "@/lib/validators";

import { Field, FieldSet } from "@/components/ui/field";

const ProductForm = ({
  type,
  product,
  productId,
}: {
  type: "Create" | "Update";
  product?: Product;
  productId?: string;
}) => {
  const form = useForm<
    z.input<typeof productFormSchema>,
    undefined,
    z.output<typeof productFormSchema>
  >({
    resolver: zodResolver(productFormSchema),
    defaultValues:
      product && type === "Update" ? product : productDefaultValues,
  });

  return (
    <form className="space-y-8">
      <div className="flex flex-col gap-5 md:flex-row">
        {/* Name */}
        {/* Slug */}
      </div>

      <div className="flex flex-col gap-5 md:flex-row">
        {/* Category */}
        {/* Brand */}
      </div>

      <div className="flex flex-col gap-5 md:flex-row">
        {/* Price */}
        {/* Stock */}
      </div>

      <div className="upload-field flex flex-col gap-5 md:flex-row">
        {/* Images */}
      </div>

      <div className="upload-field">{/* Is Featured */}</div>

      <div>{/* Description */}</div>

      <div>{/* Submit */}</div>
    </form>
  );
};

export default ProductForm;
