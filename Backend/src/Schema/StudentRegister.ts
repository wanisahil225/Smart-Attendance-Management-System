import { z, } from "zod";

const studentValidationSchema = z.object({
  body: z.object({
    aadhaarNumber: z.string(),
    studentName: z.string({ required_error: "Student Name is required" }),
    parentage: z.string({ required_error: "Student Parentage is required" }),
    class: z.string({ invalid_type_error: "Class Name is Required" }),
    phone: z.string(),
    email: z.string().email({ message: "Invalid email" }),
    address: z.string(),
    isoTemplate: z.string({ required_error: "Finger Print is required" }),
    profileImage: z.string().optional(), // No validation for profile image for simplicity
  }),
});
type StudentSchemaType = z.infer<typeof studentValidationSchema>;
export { studentValidationSchema, StudentSchemaType };
