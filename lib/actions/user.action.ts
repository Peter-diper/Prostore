"use server";

import {
  shippingAddressSchema,
  signInFormSchena,
  signUpFormSchena,
} from "../validators";
import { auth, signIn, signOut } from "@/auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { hashSync } from "bcrypt-ts-edge";
import { prisma } from "@/db/prisma";
import { formatError } from "../utils";
import { ShippingAddress } from "../../types";
import z, { success } from "zod";
import { paymentMethodSchema } from "./../validators";
import { id } from "zod/v4/locales";

// Sign in the user with credentials

export async function signInWithCredentials(
  prevState: unknown,
  formData: FormData,
) {
  try {
    const user = signInFormSchena.parse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    await signIn("credentials", user);
    return { success: true, message: "Signed in successfully" };
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    return { success: false, message: "Invalid email or password" };
  }
}

// Sign user out

export async function signOutUser() {
  await signOut({ redirectTo: "/sign-in" });
}

// Sign up user

export async function signUpUser(prevState: unknown, formData: FormData) {
  try {
    const user = signUpFormSchena.parse({
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    });
    const plainPassword = user.password;

    user.password = hashSync(user.password, 10);

    await prisma.user.create({
      data: {
        name: user.name,
        password: user.password,
        email: user.email,
      },
    });

    await signIn("credentials", {
      email: user.email,
      password: plainPassword,
    });

    return { success: true, message: "User registered successfully" };
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    return { success: false, message: formatError(error) };
  }
}

// get user by id

export const getUserById = async (id: string) => {
  const user = await prisma.user.findFirst({ where: { id } });

  if (!user) {
    throw new Error("user not found");
  }

  return user;
};

// update user address

export async function updateUserAddress(data: ShippingAddress) {
  try {
    const session = await auth();
    const currentUser = await prisma.user.findFirst({
      where: { id: session?.user?.id },
    });
    if (!currentUser) throw new Error("user not found");

    const address = shippingAddressSchema.parse(data);
    await prisma.user.update({
      where: { id: currentUser.id },
      data: { address },
    });

    return { success: true, message: "User Updated secsessfully" };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// update users payment method

export async function updateUserPaymentMethod(
  data: z.infer<typeof paymentMethodSchema>,
) {
  try {
    const session = await auth();
    const currentUser = await prisma.user.findFirst({
      where: { id: session?.user?.id },
    });

    if (!currentUser) throw new Error("User not found");

    const paymentMethod = paymentMethodSchema.parse(data);

    await prisma.user.update({
      where: { id: currentUser.id },
      data: { paymentMethod: paymentMethod.type },
    });

    return { success: true, message: "User Updated Successfully" };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Update user profile

export async function updateProfile(user: { name: string; email: string }) {
  try {
    const session = await auth();
    const currentUser = await prisma.user.findFirst({
      where: { id: session?.user?.id },
    });

    if (!currentUser) throw new Error("User not found");

    const res = await prisma.user.update({
      where: { id: currentUser.id },
      data: { name: user.name },
    });

    console.log(res);

    return { success: true, messsage: "User updated successfully" };
  } catch (error) {
    return { success: false, messsage: formatError(error) };
  }
}
