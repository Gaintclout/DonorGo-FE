import { z } from 'zod';

// Blood group values (case-insensitive)
const bloodGroupEnum = z.enum(
  ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  {
    errorMap: () => ({ message: 'Please select a valid blood group' }),
  }
);

// Gender values (case-insensitive, accepts MALE/FEMALE/OTHER or M/F/O)
const genderEnum = z.enum(
  ['MALE', 'FEMALE', 'OTHER', 'M', 'F', 'O'],
  {
    errorMap: () => ({ message: 'Please select a valid gender' }),
  }
).transform((val) => {
  // Normalize to full form
  if (val === 'M') return 'MALE';
  if (val === 'F') return 'FEMALE';
  if (val === 'O') return 'OTHER';
  return val.toUpperCase();
});

// Date validation (yyyy-MM-dd format)
const dateOfBirthSchema = z.string()
  .min(1, 'Date of birth is required')
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in yyyy-MM-dd format')
  .refine((date) => {
    const parsedDate = new Date(date);
    return !isNaN(parsedDate.getTime()) && parsedDate <= new Date();
  }, 'Date of birth must be a valid date in the past');

// Mobile number validation (exactly 10 digits, numeric)
const mobileNumberSchema = z.string()
  .min(1, 'Mobile number is required')
  .regex(/^\d+$/, 'Mobile number must contain only digits')
  .refine((val) => val.length === 10, {
    message: 'Mobile number must be exactly 10 digits',
  });

// Pincode validation (exactly 6 digits)
const pincodeSchema = z.string()
  .min(1, 'Pincode is required')
  .regex(/^\d{6}$/, 'Pincode must be exactly 6 digits');

// Password validation (min 8 characters)
const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters long');

// Latitude validation (-90 to 90)
const latitudeSchema = z.number()
  .min(-90, 'Latitude must be between -90 and 90')
  .max(90, 'Latitude must be between -90 and 90');

// Longitude validation (-180 to 180)
const longitudeSchema = z.number()
  .min(-180, 'Longitude must be between -180 and 180')
  .max(180, 'Longitude must be between -180 and 180');

// Login Schema
export const loginSchema = z.object({
  mobileNumber: mobileNumberSchema,
  password: z.string()
    .min(1, 'Password is required')
    .refine((val) => val.trim().length > 0, 'Password cannot be blank'),
});

// User Registration Schema
export const userRegistrationSchema = z.object({
  fullName: z.string()
    .min(1, 'Full name is required')
    .trim()
    .refine((val) => val.length > 0, 'Full name cannot be blank'),
  
  mobileNumber: mobileNumberSchema,
  
  gender: genderEnum,
  
  dateOfBirth: dateOfBirthSchema,
  
  bloodGroup: bloodGroupEnum,
  
  password: passwordSchema,
  
  confirmPassword: z.string()
    .min(1, 'Please confirm your password'),
  
  address: z.string()
    .min(1, 'Address is required')
    .trim()
    .refine((val) => val.length > 0, 'Address cannot be blank'),
  
  city: z.string()
    .min(1, 'City is required')
    .trim()
    .refine((val) => val.length > 0, 'City cannot be blank'),
  
  state: z.string()
    .min(1, 'State is required')
    .trim()
    .refine((val) => val.length > 0, 'State cannot be blank'),
  
  pincode: pincodeSchema,
  
  // Latitude and longitude are optional initially - will be captured on form submit
  latitude: z.number().nullable().optional(),
  
  longitude: z.number().nullable().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Password and confirm password do not match',
  path: ['confirmPassword'],
});
