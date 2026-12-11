import z, { currencyCode } from "zod";
import { formatNumberWithDecimal } from "./utils";
import { PAYMENT_METHODS } from "./const";

// schema for curency
const curency = z
  .string()
  .refine(
    (value) => /^\d+(\.\d{2})?$/.test(formatNumberWithDecimal(Number(value))),
    "Price must have exactly two decimal places",
  );

// schema for inserting products
export const insertProductSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  slug: z.string().min(3, "Slug must be at least 3 characters"),
  category: z.string().min(3, "Category must be at least 3 characters"),
  brand: z.string().min(3, "Brand must be at least 3 characters"),
  description: z.string().min(3, "Description must be at least 3 characters"),
  stock: z.coerce.number(),
  images: z.array(z.string()).min(1, "Product most have at least one image"),
  isFeatured: z.boolean(),
  banner: z.string().nullable(),
  price: curency,
  numReviews: z.coerce.number(),
  rating: z.string(),
});

//  schema for sign in user in
export const signInFormSchena = z.object({
  email: z.string().email("Invalid Email Address"),
  password: z.string().min(6, "password must be at least 6 charecter"),
});
//  schema for sign up user in
export const signUpFormSchena = z
  .object({
    email: z.string().email("Invalid Email Address"),
    password: z.string().min(6, "password must be at least 6 charecter"),
    confirmPassword: z
      .string()
      .min(6, "Confirm Password must be at least 6 charecter"),
    name: z.string().min(6, "name must be at least 3 characters"),
  })
  .refine((data) => data.confirmPassword === data.password, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

// Cart schemas
export const cartItemSchema = z.object({
  productId: z.string().min(1, "product is requierd"),
  name: z.string().min(1, "name is requierd"),
  slug: z.string().min(1, "slug requierd"),
  qty: z.number().int().nonnegative("quantity most be a postive number"),
  image: z.string().min(1, "image requierd"),
  price: curency,
});

export const insertCartSchema = z.object({
  items: z.array(cartItemSchema),
  itemsPrice: curency,
  totalPrice: curency,
  shippingPrice: curency,
  taxPrice: curency,
  sessionCartId: z.string().min(1, "Session cart id is reqierd"),
  userId: z.string().optional().nullable(),
});

// schema for the shipping address

export const shippingAddressSchema = z.object({
  fullname: z.string().min(3, "name most be at least 3 character"),
  streetAddress: z.string().min(4, "address most be at least 4 character"),
  city: z.string().min(3, "city most be at least 3 character"),
  postalCode: z.string().min(3, "postal code most be at least 3 character"),
  country: z.string().min(3, "country most be at least 3 character"),
  lat: z.number().optional(),
  lng: z.number().optional(),
});

// Schema for payment method
export const paymentMethodSchema = z
  .object({
    type: z.string().min(1, "Payment method is required!"),
  })
  .refine((data) => PAYMENT_METHODS.includes(data.type), {
    path: ["type"],
    message: "invalid patyment method",
  });

// Schema for inserting order

export const insertOrderSchema = z.object({
  userId: z.string().min(1, "user is rquaired"),
  itemsPrice: curency,
  shippingPrice: curency,
  taxPrice: curency,
  totalPrice: curency,
  paymentMethod: z.string().refine((data) => PAYMENT_METHODS.includes(data), {
    message: "Invalid payment method ",
  }),
  shippingAddress: shippingAddressSchema,
});

//Schema for inserting an order item
export const insertOrderItemSchema = z.object({
  productId: z.string(),
  slug: z.string(),
  image: z.string(),
  price: curency,
  name: z.string(),
  qty: z.number(),
});

export const paymentResultSchema = z.object({
  id: z.string(),
  status: z.string(),
  email_address: z.string(),
  pricePaid: z.string(),
});

// schema for updating user profile

export const updateProfileSchema = z.object({
  name: z.string().min(3, "name must be at least 3"),
  email: z.string().min(3, "email must be at least 3"),
});

// Schema for updating a product
export const updateProductSchema = insertProductSchema.extend({
  id: z.string().min(1, "Id is required"),
});

export const productFormSchema = insertProductSchema.extend({
  id: z.string().optional(),
});
