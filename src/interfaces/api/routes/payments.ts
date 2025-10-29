import { Router, Request, Response } from 'express';
import { CreatePaymentUseCase } from "../../../payments/application/use_cases/CreatePaymentUseCase";
import { UpdatePaymentUseCase } from "../../../payments/application/use_cases/UpdatePaymentUseCase";
import { DeletePaymentUseCase } from "../../../payments/application/use_cases/DeletePaymentUseCase";
import { GetPaymentsUseCase } from "../../../payments/application/use_cases/GetPaymentsUseCase";
// Import the Joi schemas and middleware
import {
  createPaymentSchema,
  updatePaymentSchema,
  listPaymentsQuerySchema
} from "../middleware/validationSchemas";
import { joiValidation, joiQueryValidation } from "../middleware/joiValidationMiddleware";

export const createPaymentRouter = (
  createPaymentUseCase: CreatePaymentUseCase,
  updatePaymentUseCase: UpdatePaymentUseCase,
  deletePaymentUseCase: DeletePaymentUseCase,
  getPaymentsUseCase: GetPaymentsUseCase
): Router => {
  const router = Router();

  router.post('/', joiValidation(createPaymentSchema), async (req: Request, res: Response) => { // Add middleware
    try {
      const dto = req.body;
      const result = await createPaymentUseCase.execute(dto);
      res.status(201).json(result);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: "An unknown error occurred" });
      }
    }
  });

  router.get('/', joiQueryValidation(listPaymentsQuerySchema), async (req: Request, res: Response) => { // Add middleware for query
    try {
      // Parse query parameters from the request (validation already happened via middleware)
      const query = {
        search: req.query.search as string | undefined,
        sortBy: req.query.sortBy as 'reference' | 'amount' | 'date' | 'invoiceId' | 'createdAt' | 'updatedAt' | undefined,
        sortOrder: req.query.sortOrder as 'ASC' | 'DESC' | undefined,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 10,
      };

      const results = await getPaymentsUseCase.execute(query);
      res.json(results);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  router.put('/:id', joiValidation(updatePaymentSchema), async (req: Request, res: Response) => { // Add middleware
    try {
      const dto = { id: req.params.id, ...req.body };
      const result = await updatePaymentUseCase.execute(dto);
      res.json(result);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: "An unknown error occurred" });
      }
    }
  });

  router.delete('/:id', async (req: Request, res: Response) => {
    // No specific validation needed for the ID in the path for deletion beyond the route structure itself.
    try {
      const result = await deletePaymentUseCase.execute({ id: req.params.id });
      if (result) {
        res.status(204).send();
      } else {
        res.status(404).json({ message: "Payment not found" });
      }
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: "An unknown error occurred" });
      }
    }
  });

  return router;
};