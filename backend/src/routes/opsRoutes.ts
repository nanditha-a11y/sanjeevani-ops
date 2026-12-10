import { Router, Request, Response } from 'express';
import { Patient } from '../models/Patient.js';
import { Bed } from '../models/Bed.js';
import {
  Ward,
  LabTest,
  OperationalAlert,
  InsuranceClaim,
  PatientFeedback,
} from '../models/Operations.js';
import {
  IsolationRoom,
  Department,
  PhysicianWorkload,
  HospitalAppointment,
  EDWaitTime,
  DischargeRequest,
} from '../models/Clinical.js';
import { Campaign, BloodInventory, DonorAppointment } from '../models/BloodBank.js';
import { AboutUs, TrashRecord } from '../models/Admin.js';

const router = Router();

// 1. Bootstrap all initial state for Zustand
router.get('/bootstrap', async (_req: Request, res: Response) => {
  try {
    const [
      patients,
      beds,
      wards,
      labTests,
      alerts,
      insuranceClaims,
      patientFeedback,
      isolationRooms,
      departments,
      physicianWorkloads,
      appointments,
      edWaitTimes,
      dischargeRequests,
      campaigns,
      bloodInventory,
      donorAppointments,
      aboutUs,
      trashRecords,
    ] = await Promise.all([
      Patient.find().lean(),
      Bed.find().lean(),
      Ward.find().lean(),
      LabTest.find().lean(),
      OperationalAlert.find().lean(),
      InsuranceClaim.find().lean(),
      PatientFeedback.find().lean(),
      IsolationRoom.find().lean(),
      Department.find().lean(),
      PhysicianWorkload.find().lean(),
      HospitalAppointment.find().lean(),
      EDWaitTime.find().lean(),
      DischargeRequest.find().lean(),
      Campaign.find().lean(),
      BloodInventory.find().lean(),
      DonorAppointment.find().lean(),
      AboutUs.findOne().lean(),
      TrashRecord.find().lean(),
    ]);

    res.json({
      patients,
      beds,
      wards,
      labTests,
      alerts,
      insuranceClaims,
      patientFeedback,
      isolationRooms,
      departments,
      physicianWorkloads,
      appointments,
      edWaitTimes,
      dischargeRequests,
      campaigns,
      bloodInventory,
      donorAppointments,
      aboutUs,
      trashRecords,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load hospital state', details: err });
  }
});

// 2. Patients
router.post('/patients', async (req: Request, res: Response) => {
  const created = await Patient.create(req.body);
  res.status(201).json(created);
});

router.patch('/patients/:id', async (req: Request, res: Response) => {
  const updated = await Patient.findOneAndUpdate({ id: req.params.id }, req.body, {
    new: true,
    upsert: true,
  }).lean();
  res.json(updated);
});

router.delete('/patients/:id', async (req: Request, res: Response) => {
  await Patient.findOneAndDelete({ id: req.params.id });
  res.json({ deleted: true, id: req.params.id });
});

// 3. Beds & Wards
router.post('/beds', async (req: Request, res: Response) => {
  const created = await Bed.create(req.body);
  res.status(201).json(created);
});

router.patch('/beds/:id', async (req: Request, res: Response) => {
  const updated = await Bed.findOneAndUpdate({ id: req.params.id }, req.body, {
    new: true,
    upsert: true,
  }).lean();
  res.json(updated);
});

router.post('/wards', async (req: Request, res: Response) => {
  const created = await Ward.create(req.body);
  res.status(201).json(created);
});

router.delete('/wards/:id', async (req: Request, res: Response) => {
  await Ward.findOneAndDelete({ id: req.params.id });
  res.json({ deleted: true, id: req.params.id });
});

// 4. Isolation Rooms
router.post('/isolation', async (req: Request, res: Response) => {
  const created = await IsolationRoom.create(req.body);
  res.status(201).json(created);
});

router.patch('/isolation/:roomId', async (req: Request, res: Response) => {
  const updated = await IsolationRoom.findOneAndUpdate(
    { roomId: req.params.roomId },
    req.body,
    { new: true, upsert: true }
  ).lean();
  res.json(updated);
});

router.delete('/isolation/:roomId', async (req: Request, res: Response) => {
  await IsolationRoom.findOneAndDelete({ roomId: req.params.roomId });
  res.json({ deleted: true, roomId: req.params.roomId });
});

// 5. Blood Bank & Campaigns
router.post('/campaigns', async (req: Request, res: Response) => {
  const created = await Campaign.create(req.body);
  res.status(201).json(created);
});

router.patch('/campaigns/:id', async (req: Request, res: Response) => {
  const updated = await Campaign.findOneAndUpdate({ id: req.params.id }, req.body, {
    new: true,
    upsert: true,
  }).lean();
  res.json(updated);
});

router.delete('/campaigns/:id', async (req: Request, res: Response) => {
  await Campaign.findOneAndDelete({ id: req.params.id });
  res.json({ deleted: true, id: req.params.id });
});

router.patch('/blood-inventory/:bloodType', async (req: Request, res: Response) => {
  const bloodType = String(req.params.bloodType) as 'O-Negative' | 'A-Positive' | 'B-Positive';
  const updated = await BloodInventory.findOneAndUpdate(
    { bloodType },
    req.body,
    { new: true, upsert: true }
  ).lean();
  res.json(updated);
});

router.patch('/donors/:id', async (req: Request, res: Response) => {
  const updated = await DonorAppointment.findOneAndUpdate(
    { id: req.params.id },
    req.body,
    { new: true, upsert: true }
  ).lean();
  res.json(updated);
});

// 6. Lab Tests, Claims, Feedback, Alerts & Trash
router.patch('/lab-tests/:id', async (req: Request, res: Response) => {
  const updated = await LabTest.findOneAndUpdate({ id: req.params.id }, req.body, {
    new: true,
  }).lean();
  if (!updated) return res.status(404).json({ error: 'Lab test not found' });
  res.json(updated);
});

router.post('/claims', async (req: Request, res: Response) => {
  const created = await InsuranceClaim.create(req.body);
  res.status(201).json(created);
});

router.patch('/claims/:claimId', async (req: Request, res: Response) => {
  const updated = await InsuranceClaim.findOneAndUpdate(
    { claimId: req.params.claimId },
    req.body,
    { new: true, upsert: true }
  ).lean();
  res.json(updated);
});

router.delete('/claims/:claimId', async (req: Request, res: Response) => {
  await InsuranceClaim.findOneAndDelete({ claimId: req.params.claimId });
  res.json({ deleted: true, claimId: req.params.claimId });
});

router.post('/feedback', async (req: Request, res: Response) => {
  const created = await PatientFeedback.create(req.body);
  res.status(201).json(created);
});

router.patch('/feedback/:id', async (req: Request, res: Response) => {
  const updated = await PatientFeedback.findOneAndUpdate({ id: req.params.id }, req.body, {
    new: true,
  }).lean();
  if (!updated) return res.status(404).json({ error: 'Feedback not found' });
  res.json(updated);
});

router.delete('/alerts/:id', async (req: Request, res: Response) => {
  await OperationalAlert.findOneAndDelete({ id: req.params.id });
  res.json({ deleted: true, id: req.params.id });
});

router.post('/trash', async (req: Request, res: Response) => {
  const created = await TrashRecord.create(req.body);
  res.status(201).json(created);
});

router.delete('/trash/:id', async (req: Request, res: Response) => {
  await TrashRecord.findOneAndDelete({ id: req.params.id });
  res.json({ deleted: true, id: req.params.id });
});

// 7. Departments, Physician Workloads & About Us
router.put('/departments/:id', async (req: Request, res: Response) => {
  const updated = await Department.findOneAndUpdate({ id: req.params.id }, req.body, {
    new: true,
    upsert: true,
  }).lean();
  res.json(updated);
});

router.delete('/departments/:id', async (req: Request, res: Response) => {
  await Department.findOneAndDelete({ id: req.params.id });
  res.json({ deleted: true, id: req.params.id });
});

router.put('/workloads/:doctorId', async (req: Request, res: Response) => {
  const updated = await PhysicianWorkload.findOneAndUpdate(
    { doctorId: req.params.doctorId },
    req.body,
    { new: true, upsert: true }
  ).lean();
  res.json(updated);
});

router.put('/about-us', async (req: Request, res: Response) => {
  const updated = await AboutUs.findOneAndUpdate({}, req.body, { new: true, upsert: true }).lean();
  res.json(updated);
});

export default router;