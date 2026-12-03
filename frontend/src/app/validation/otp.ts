import { z } from 'zod';

/** Messages are translation keys, resolved with `t()` in the UI. */
export const loginSchema = z.object({
  email: z
    .string()
    .nonempty({ message: 'validation.email.required' })
    .email({ message: 'validation.email.invalid' }),
});

export const otpSchema = z.object({
  code: z
    .string()
    .length(6, { message: 'validation.otp.length' })
    .regex(/^[0-9]+$/, { message: 'validation.otp.digits' }),
});
