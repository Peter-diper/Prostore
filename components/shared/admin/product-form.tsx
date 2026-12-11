"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm, type SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import slugify from "slugify";

import { Product } from "@/types";
import { productDefaultValues } from "@/lib/const";
import { productFormSchema } from "@/lib/validators";

import {
  createProduct,
  updateProduct,
} from "../../../lib/actions/product.actions";

import { toast } from "../../ui/toast";

import { Field, FieldSet, FieldError, FieldLabel } from "@/components/ui/field";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const ProductForm = ({
  type,
  product,
  productId,
}: {
  type: "Create" | "Update";
  product?: Product;
  productId?: string;
}) => {
  const router = useRouter();

  const form = useForm<
    z.input<typeof productFormSchema>,
    undefined,
    z.output<typeof productFormSchema>
  >({
    resolver: zodResolver(productFormSchema),
    defaultValues:
      product && type === "Update" ? product : productDefaultValues,
  });

  // Handle form submit
  const onSubmit: SubmitHandler<z.output<typeof productFormSchema>> = async (
    values,
  ) => {
    if (type === "Create") {
      const res = await createProduct(values);

      if (!res.success) {
        toast.add({
          type: "error",
          description: res.message,
        });
      } else {
        toast.add({
          description: res.message,
        });

        router.push("/admin/products");
      }
    }

    if (type === "Update") {
      if (!productId) {
        router.push("/admin/products");
        return;
      }

      const res = await updateProduct({
        ...values,
        id: productId,
      });

      if (!res.success) {
        toast.add({
          type: "error",
          description: res.message,
        });
      } else {
        router.push("/admin/products");
      }
    }
  };

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      method="post"
      className="space-y-8"
    >
      {/* Name & Slug */}
      <div className="flex flex-col gap-5 md:flex-row">
        <div className="flex flex-col gap-5 md:flex-row">
          {/* Name */}
          <FieldSet className="w-full">
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Name</FieldLabel>
                  <Input placeholder="Enter product name" {...field} />
                  <FieldError />
                </Field>
              )}
            />
          </FieldSet>

          {/* Slug */}
          <FieldSet className="w-full">
            <Controller
              control={form.control}
              name="slug"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Slug</FieldLabel>

                  <div className="relative">
                    <Input
                      placeholder="Enter product slug"
                      className="pl-8"
                      {...field}
                    />

                    <Button
                      type="button"
                      className="mt-2"
                      onClick={() => {
                        form.setValue(
                          "slug",
                          slugify(form.getValues("name"), {
                            lower: true,
                          }),
                        );
                      }}
                    >
                      Generate
                    </Button>
                  </div>

                  <FieldError />
                </Field>
              )}
            />
          </FieldSet>
        </div>
      </div>

      {/* Category & Brand */}
      <div className="flex flex-col gap-5 md:flex-row">
        <div className="flex flex-col gap-5 md:flex-row">
          {/* Category */}
          <FieldSet className="w-full">
            <Controller
              control={form.control}
              name="category"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Category</FieldLabel>
                  <Input placeholder="Enter category" {...field} />
                  <FieldError />
                </Field>
              )}
            />
          </FieldSet>

          {/* Brand */}
          <FieldSet className="w-full">
            <Controller
              control={form.control}
              name="brand"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Brand</FieldLabel>
                  <Input placeholder="Enter product brand" {...field} />
                  <FieldError />
                </Field>
              )}
            />
          </FieldSet>
        </div>
      </div>

      {/* Price & Stock */}
      <div className="flex flex-col gap-5 md:flex-row">
        <div className="flex flex-col gap-5 md:flex-row">
          {/* Price */}
          <FieldSet className="w-full">
            <Controller
              control={form.control}
              name="price"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Price</FieldLabel>
                  <Input placeholder="Enter product price" {...field} />
                  <FieldError />
                </Field>
              )}
            />
          </FieldSet>

          {/* Stock */}
          <FieldSet className="w-full">
            <Controller
              control={form.control}
              name="stock"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Stock</FieldLabel>
                  <Input
                    type="number"
                    placeholder="Enter product stock"
                    {...field}
                    value={String(field.value ?? "")}
                  />
                  <FieldError />
                </Field>
              )}
            />
          </FieldSet>
        </div>
      </div>

      {/* Images */}
      <div className="upload-field flex flex-col gap-5 md:flex-row">
        {/* Images */}
      </div>

      {/* Is Featured */}
      <div className="upload-field">{/* Is Featured */}</div>

      {/* Description */}
      <div>
        <div>
          <FieldSet>
            <Controller
              control={form.control}
              name="description"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Description</FieldLabel>
                  <Textarea
                    placeholder="Enter product description"
                    className="resize-none"
                    {...field}
                  />
                  <FieldError />
                </Field>
              )}
            />
          </FieldSet>
        </div>
      </div>

      {/* Submit */}
      <div>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Submitting..." : `${type} Product`}
        </Button>
      </div>
    </form>
  );
};

export default ProductForm;
