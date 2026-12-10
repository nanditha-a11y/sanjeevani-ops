import mongoose, { Schema } from 'mongoose';

const WardSchema = new Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  floor: { type: Number, default: null },
  totalRooms: { type: Number, required: true },
  emergencyCapacityThreshold: { type: Number, required: true },
});

const LabTestSchema = new Schema({
  id: { type: String, required: true, unique: true },
  testName: { type: String, required: true },
  patientId: { type: String, required: true },
  patientName: { type: String, required: true },
  status: { type: String, enum: ['pending', 'processing', 'completed'], default: 'pending' },
  requestedTimeMinutesAgo: { type: Number, default: 0 },
  isDischargeBlocker: { type: Boolean, default: false },
});

const OperationalAlertSchema = new Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  department: { type: String, required: true },
  urgency: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
  recommendedAction: String,
  blastRadiusSummary: String,
  autoPilotSecondsLeft: { type: Number, default: 0 },
  createdAt: { type: String, required: true },
  linkedLabTestIds: [String],
  linkedBedIds: [String],
});

const InsuranceClaimSchema = new Schema({
  claimId: { type: String, required: true, unique: true },
  patientName: { type: String, required: true },
  patientHealthStatus: { type: String, enum: ['critical', 'stable'], default: 'stable' },
  claimAmount: { type: Number, required: true },
  tpaProvider: { type: String, required: true },
  deadlineMinutesLeft: { type: Number, default: 60 },
  approvalStatus: { type: String, enum: ['pending', 'pre_approved', 'escalated'], default: 'pending' },
  requiresSuperintendentSignoff: { type: Boolean, default: false },
  vitalsWorsening: { type: Boolean, default: false },
  doctorNotes: { type: String, default: '' },
  attachedLabResults: [String],
  claimType: {
    type: String,
    enum: ['cashless', 'reimbursement', 'enhancement', 'copay', 'denial'],
    default: 'cashless',
  },
  icdCodes: [String],
});

const PatientFeedbackSchema = new Schema({
  id: { type: String, required: true, unique: true },
  patientName: { type: String, required: true },
  patientId: String,
  department: { type: String, required: true },
  category: { type: String, required: true },
  issueDescription: { type: String, required: true },
  severity: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
  status: { type: String, enum: ['open', 'investigating', 'resolved'], default: 'open' },
  timestamp: { type: String, required: true },
});

export const Ward = mongoose.model('Ward', WardSchema);
export const LabTest = mongoose.model('LabTest', LabTestSchema);
export const OperationalAlert = mongoose.model('OperationalAlert', OperationalAlertSchema);
export const InsuranceClaim = mongoose.model('InsuranceClaim', InsuranceClaimSchema);
export const PatientFeedback = mongoose.model('PatientFeedback', PatientFeedbackSchema);