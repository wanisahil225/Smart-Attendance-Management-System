import { NextFunction, Request, Response } from 'express';
import { generateErrorMessage,ErrorMessageOptions} from 'zod-error'
const options: ErrorMessageOptions = {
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
  transform: ({ errorMessage }: { errorMessage: string }) =>
    `  ${errorMessage}`,
};
export const validateSchema =
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (schema:any) =>
    (req: Request, res: Response, next: NextFunction) => {
    try { 
      const result = schema.safeParse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      if (!result.success) {
        const errorMessage = generateErrorMessage(result.error.issues, options);
        return res.status(400).send(errorMessage);
      }
      next();
    } catch (error) {
      res.status(400).json({ message: error });
    }
  };

