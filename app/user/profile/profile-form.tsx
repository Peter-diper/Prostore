"use client";
import { useSession } from "next-auth/react";
import { Controller, useForm } from "react-hook-form";
import z from "zod";
import { updateProfileSchema } from "../../../lib/validators";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FieldError, FieldSet } from "../../../components/ui/field";
import { RadioGroup } from "../../../components/ui/radio-group";
import { Button } from "../../../components/ui/button";
import { useTransition } from "react";
import { Input } from "../../../components/ui/input";
import { updateProfile } from "../../../lib/actions/user.actions";
import { toast } from "../../../components/ui/toast";

const ProfileForm = () => {
  const { data: session, update } = useSession();
  const form = useForm<z.infer<typeof updateProfileSchema>>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: session?.user?.name ?? "",
      email: session?.user?.email ?? "",
    },
  });

  const onSubmit = async (values: z.infer<typeof updateProfileSchema>) => {
    const res = await updateProfile(values);

    if (!res.success) {
      return toast.add({ type: "error", description: res.messsage });
    }

    const newSession = {
      ...session,
      user: { ...session?.user, name: values.name },
    };

    console.log(newSession);

    await update(newSession);

    toast.add({ type: "success", description: "User Updated Successfully" });
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <h2 className="h2-bold text-gray-500">Edit Your Profile</h2>
      <div className="flex flex-col  gap-5">
        <FieldSet className="w-full">
          <Controller
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <Input {...field} />
              </Field>
            )}
          />
        </FieldSet>
        <FieldSet className="w-full">
          <Controller
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <Input {...field} />
                <FieldError />
              </Field>
            )}
          />
        </FieldSet>
      </div>
      <Button
        type="submit"
        className={"w-full"}
        disabled={form.formState.isSubmitting}
      >
        {form.formState.isSubmitting ? "Submitting ..." : "Update Profile"}
      </Button>
    </form>
  );
};

export default ProfileForm;
