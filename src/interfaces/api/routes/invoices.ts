import { Router, Request, Response } from 'express';
import { CreateInvoiceUseCase } from "../../../invoices/application/use_cases/CreateInvoiceUseCase";
import { UpdateInvoiceUseCase } from "../../../invoices/application/use_cases/UpdateInvoiceUseCase";
import { DeleteInvoiceUseCase } from "../../../invoices/application/use_cases/DeleteInvoiceUseCase";
import { GetInvoiceUseCase } from "../../../invoices/application/use_cases/GetInvoiceUseCase";
import { GetInvoicesUseCase } from "../../../invoices/application/use_cases/GetInvoicesUseCase";
// Import the Joi schemas and middleware
import {
  createInvoiceSchema,
  updateInvoiceSchema,
  listInvoicesQuerySchema
} from "../middleware/validationSchemas";
import { joiValidation, joiQueryValidation } from "../middleware/joiValidationMiddleware";

export const createInvoiceRouter = (
  createInvoiceUseCase: CreateInvoiceUseCase,
  updateInvoiceUseCase: UpdateInvoiceUseCase,
  deleteInvoiceUseCase: DeleteInvoiceUseCase,
  getInvoiceUseCase: GetInvoiceUseCase,
  getInvoicesUseCase: GetInvoicesUseCase
): Router => {
  const router = Router();

  router.post('/', joiValidation(createInvoiceSchema), async (req: Request, res: Response) => { // Add middleware
    try {
      const dto = req.body;
      const result = await createInvoiceUseCase.execute(dto);
      res.status(201).json(result);
    } catch (error) {
      // Handle errors potentially thrown by use cases (e.g., domain errors)
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: "An unknown error occurred" });
      }
    }
  });

  router.get('/', joiQueryValidation(listInvoicesQuerySchema), async (req: Request, res: Response) => { // Add middleware for query
    try {
      // Parse query parameters from the request (validation already happened via middleware)
      const query = {
        search: req.query.search as string | undefined,
        sortBy: req.query.sortBy as 'number' | 'status' | 'total' | 'issuedDate' | 'dueDate' | 'clientId' | 'createdAt' | 'updatedAt' | undefined,
        sortOrder: req.query.sortOrder as 'ASC' | 'DESC' | undefined,
        page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 10,
      };

      const results = await getInvoicesUseCase.execute(query);
      res.json(results);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  router.put('/:id', joiValidation(updateInvoiceSchema), async (req: Request, res: Response) => { // Add middleware
    try {
      const dto = { id: req.params.id, ...req.body };
      const result = await updateInvoiceUseCase.execute(dto);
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
    // You could add a UUID check here if desired, but Joi validation is primarily for body/query.
    try {
      const result = await deleteInvoiceUseCase.execute({ id: req.params.id });
      if (result) {
        res.status(204).send();
      } else {
        res.status(404).json({ message: "Invoice not found" });
      }
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: "An unknown error occurred" });
      }
    }
  });

  router.get('/:id', async (req: Request, res: Response) => {
    // No specific validation needed for the ID in the path for retrieval beyond the route structure itself.
    try {
      const result = await getInvoiceUseCase.execute({ id: req.params.id });
      if (result) {
        res.json(result);
      } else {
        res.status(404).json({ message: "Invoice not found" });
      }
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  return router;
};