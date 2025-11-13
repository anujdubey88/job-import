import { Router } from 'express';
import { triggerImport, getImportHistory } from '../controllers/import.controller';

const router = Router();

router.post('/imports', triggerImport);
router.get('/imports', getImportHistory);

export default router;
