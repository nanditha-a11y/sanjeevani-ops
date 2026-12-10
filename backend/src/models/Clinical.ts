import mongoose, { Schema } from 'mongoose';

const IsolationRoomSchema = new Schema(
  {
    roomId: { type: String, required: true, unique: true },
    roomNumber: { type: String, required: true },
    airPressure: { type: String, enum: ['negative', 'positive', 'normal'], required: true },
    category: {
      type: String,
      enum: ['negative', 'positive', 'anteroom', 'convertible'],
      required: true,
    },
    isolationType: { type: String, enum: ['Airborne', 'Contact', 'Viral'], required: true },
    patientName: { type: String, default: '' },
    diagnosis: { type: String, default: '' },
    admissionDate: { type: String, default: '' },
    sanitizationStatus: { type: String, enum: ['clean', 'pending_decon'], default: 'clean' },
    pressurePa: { type: Number, default: 0 },
    hepaFilterHealth: { type: Number, default: 100 },
    airScrubbingMinutesRemaining: { type: Number, default: 0 },
    patientId: String,
    attendingPhysician: String,
    vitalsSummary: String,
    clinicalRisk: { type: String, enum: ['stable', 'elevated', 'critical'] },
    checklist: {
      ppeEquipmentChecked: { type: Boolean, default: false },
      hepaFilterInspected: { type: Boolean, default: false },
      pressureTestPassed: { type: Boolean, default: false },
    },
    linkedBedId: String,
  },
  { timestamps: true }
);

const DepartmentSchema = new Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  color: { type: String, required: true },
  doctors: [
    {
      _id: false,
      id: { type: String, required: true },
      name: { type: String, required: true },
      status: {
        type: String,
        enum: ['On Duty', 'In OPD', 'On Call', 'On Leave'],
        default: 'On Duty',
      },
    },
  ],
  patients: [
    {
      _id: false,
      id: { type: String, required: true },
      patientId: { type: String, required: true },
      patientName: { type: String, required: true },
      priority: { type: String, enum: ['high', 'moderate', 'low'], default: 'moderate' },
      wardName: { type: String, required: true },
      bedNumber: { type: String, required: true },
    },
  ],
});

const PhysicianWorkloadSchema = new Schema({
  doctorId: { type: String, required: true, unique: true },
  doctorName: { type: String, required: true },
  department: { type: String, required: true },
  activePatientsCount: { type: Number, default: 0 },
  blockedPatientsCount: { type: Number, default: 0 },
  capacityStatus: {
    type: String,
    enum: ['overloaded', 'balanced', 'available'],
    default: 'balanced',
  },
  availability: { type: String, enum: ['On Duty', 'In OPD', 'On Call', 'On Leave'] },
});

const HospitalAppointmentSchema = new Schema({
  id: { type: String, required: true, unique: true },
  doctor: { type: String, required: true },
  department: { type: String, required: true },
  dateTime: { type: String, required: true },
  status: {
    type: String,
    enum: ['Cancelled', 'Completed', 'No-show', 'Open slot', 'Scheduled', 'Waiting'],
    default: 'Scheduled',
  },
  waitingTimeMinutes: { type: Number, default: null },
});

const EDWaitTimeSchema = new Schema({
  date: { type: String, required: true },
  hour: { type: String, required: true },
  averageWaitMinutes: { type: Number, default: null },
});

const DischargeRequestSchema = new Schema({
  id: { type: String, required: true, unique: true },
  patientId: { type: String, required: true },
  ward: { type: String, required: true },
  bedId: { type: String, required: true },
  requestedTime: { type: String, required: true },
  pendingTasks: { type: String, default: '' },
  medicationStatus: { type: String, default: '' },
  documentStatus: { type: String, default: '' },
});

export const IsolationRoom = mongoose.model('IsolationRoom', IsolationRoomSchema);
export const Department = mongoose.model('Department', DepartmentSchema);
export const PhysicianWorkload = mongoose.model('PhysicianWorkload', PhysicianWorkloadSchema);
export const HospitalAppointment = mongoose.model('HospitalAppointment', HospitalAppointmentSchema);
export const EDWaitTime = mongoose.model('EDWaitTime', EDWaitTimeSchema);
export const DischargeRequest = mongoose.model('DischargeRequest', DischargeRequestSchema);