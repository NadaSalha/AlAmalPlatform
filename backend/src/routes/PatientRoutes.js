import express from 'express';
import {
  AddPatient,
  EditRequestDetails,
  GetAllProsthetic,
  GetRequestDetails,
  uploadPatientFile,
} from '../controllers/PatientController.js';
import { patientSchema } from '../validation/PatientValidator.js';
import { validate } from '../middlewares/validate.js';
import { authenticateToken } from '../middlewares/authToken.js';
import { upload } from '../middlewares/upload.js';

const router = express.Router();

router.post('/upload-patient-files', upload.single('file'), uploadPatientFile);
router.post('/register', authenticateToken, validate(patientSchema), AddPatient);
router.get('/prosthetic', GetAllProsthetic);

router.get('/requestDetails', authenticateToken, GetRequestDetails);
router.put('/requestDetails', authenticateToken, EditRequestDetails);

export default router;
