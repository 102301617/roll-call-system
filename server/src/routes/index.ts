import { Router } from 'express';
import { studentRoutes } from './studentRoutes';
import { rollCallRoutes } from './rollCallRoutes';

const router = Router();

router.use('/students', studentRoutes);
router.use('/roll-call', rollCallRoutes);

export default router;

