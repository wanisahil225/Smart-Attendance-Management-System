"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.studentValidationSchema = void 0;
const zod_1 = require("zod");
const studentValidationSchema = zod_1.z.object({
    body: zod_1.z.object({
        aadhaarNumber: zod_1.z.string(),
        studentName: zod_1.z.string({ required_error: "Student Name is required" }),
        parentage: zod_1.z.string({ required_error: "Student Parentage is required" }),
        class: zod_1.z.string({ invalid_type_error: "Class Name is Required" }),
        phone: zod_1.z.string(),
        email: zod_1.z.string().email({ message: "Invalid email" }),
        address: zod_1.z.string(),
        isoTemplate: zod_1.z.string({ required_error: "Finger Print is required" }),
        profileImage: zod_1.z.string().optional(), // No validation for profile image for simplicity
    }),
});
exports.studentValidationSchema = studentValidationSchema;
//# sourceMappingURL=StudentRegister.js.map