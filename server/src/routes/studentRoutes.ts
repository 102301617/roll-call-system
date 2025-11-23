import { Router } from 'express';
import multer from 'multer';
import * as studentController from '../controllers/studentController';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// 导入学生（Excel文件）
router.post('/import', upload.single('file'), studentController.importStudents);

// 获取所有学生
router.get('/', studentController.getAllStudents);

// 获取积分排名
router.get('/ranking', studentController.getRanking);

// 导出积分详单
router.get('/export', studentController.exportScoreSheet);

export { router as studentRoutes };

