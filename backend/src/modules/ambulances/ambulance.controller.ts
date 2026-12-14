import { Request, Response } from 'express';
import { z } from 'zod';
import { getAllAmbulances } from './ambulance.service';
import { sendSuccess } from '../../utils/api-response';
import { asyncHandler } from '../../utils/async-handler';

const ambulanceFiltersSchema = z.object({
  status: z.enum(['available', 'busy']).optional(),
  type: z.enum(['BLS', 'ALS']).optional(),
});

export const getAmbulances = asyncHandler(async (req: Request, res: Response) => {
  const filters = ambulanceFiltersSchema.parse(req.query);
  const data = await getAllAmbulances(filters);
  sendSuccess(res, data, 'Ambulances retrieved successfully');
});
