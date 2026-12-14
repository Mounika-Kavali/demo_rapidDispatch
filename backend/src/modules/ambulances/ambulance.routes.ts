import { Router } from 'express';
import { getAmbulances } from './ambulance.controller';

const router = Router();

router.get('/', getAmbulances);

export default router;
