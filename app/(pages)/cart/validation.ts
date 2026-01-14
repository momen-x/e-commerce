import z from "zod";

export const AddUserInfo = z.object({
  phone: z.string().min(1, { message: "the phone number is required" }),
  address: z.string().min(1, { message: "the address is required" }),
  customerEmail: z.string().email().optional(),
});

export type TUserInfo = z.infer<typeof AddUserInfo>;
