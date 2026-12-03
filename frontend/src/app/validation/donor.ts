import { z } from 'zod';

/** Messages are translation keys, resolved with `t()` in the UI. */
export const donorSchema = z.object({
  name: z.string().trim().nonempty({ message: 'validation.donor.nameRequired' }),
  gender: z.enum(['MALE', 'FEMALE'], { message: 'validation.donor.genderRequired' }),
  country: z.string().trim().nonempty({ message: 'validation.donor.countryRequired' }),
  phone: z
    .string()
    .nonempty({ message: 'validation.phone.required' })
    .regex(/^[0-9]{10,15}$/, { message: 'validation.donor.phoneFormat' }),
});

export type DonorFormData = z.infer<typeof donorSchema>;
