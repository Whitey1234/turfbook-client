import { z } from 'zod';

// Client-side validation rules. They mirror the server's zod rules so the user gets
// instant feedback, but the server validates again because the browser can be bypassed.

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
});

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:MM (24 hour)');

export const turfSchema = z
  .object({
    name: z.string().trim().min(2, 'At least 2 characters').max(120),
    description: z.string().trim().min(10, 'At least 10 characters').max(3000),
    location: z.string().trim().min(2, 'City or area is required'),
    address: z.string().trim().min(5, 'At least 5 characters'),
    images: z.string().refine(
      (value) =>
        value
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
          .every((url) => /^https?:\/\/\S+$/.test(url)),
      'Each line must be a full image URL (https://…)'
    ),
    facilities: z.string(),
    pricePerHour: z.coerce.number().positive('Price must be more than 0'),
    openingTime: time,
    closingTime: time,
  })
  .refine((t) => t.openingTime < t.closingTime, {
    message: 'Closing time must be after opening time',
    path: ['closingTime'],
  });

// Converts the form's text fields into the JSON shape the API expects.
export function turfFormToBody(values) {
  const lines = (text, sep) =>
    text
      .split(sep)
      .map((s) => s.trim())
      .filter(Boolean);
  return {
    ...values,
    images: lines(values.images, '\n'),
    facilities: lines(values.facilities, ','),
    pricePerHour: Number(values.pricePerHour),
  };
}
