import { Router } from 'express';
import * as rollCallController from '../controllers/rollCallController';

const router = Router();

// 随机点名
router.get('/random', rollCallController.randomCall);

// 顺序点名
router.get('/sequential', rollCallController.sequentialCall);

// 记录点名结果
router.post('/record', rollCallController.recordRollCall);

// 获取点名记录
router.get('/records', rollCallController.getRollCallRecords);

export { router as rollCallRoutes };

