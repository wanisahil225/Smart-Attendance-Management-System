"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateSchema = void 0;
const zod_error_1 = require("zod-error");
const options = {
    delimiter: {
        error: " error ",
    },
    code: {
        enabled: false,
    },
    // path: {
    //   enabled: true,
    // },
    maxErrors: 1,
    transform: ({ errorMessage }) => `  ${errorMessage}`,
};
const validateSchema = 
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(schema) => (req, res, next) => {
    try {
        const result = schema.safeParse({
            body: req.body,
            query: req.query,
            params: req.params,
        });
        if (!result.success) {
            const errorMessage = (0, zod_error_1.generateErrorMessage)(result.error.issues, options);
            return res.status(400).send(errorMessage);
        }
        next();
    }
    catch (error) {
        res.status(400).json({ message: error });
    }
};
exports.validateSchema = validateSchema;
//# sourceMappingURL=AuthenticateSchema.js.map