import mongoose, { Schema, Document } from 'mongoose';

export interface IPatient extends Document {
  id: string;
  name: string;
  age: number;
  ageGroup?: string;
  admissionId?: string;
  admissionTime?: string;
  expectedDischarge?: string;
  triagePriority?: 'P1' | 'P2';
  department: string;
  visitType: string;
  status: 'arrived' | 'triage' | 'waiting' | 'consulting' | 'discharged' | 'admitted';
  waitingTimeMinutes: number;
  itemizedBill: Array<{ description: string; cost: number; cleared: boolean }>;
  billingStatus: 'pending_clearance' | 'fully_paid' | 'tpa_preauthorized';
  dischargeStages: Array<{
    id: 'doctor_signoff' | 'pharmacy_check' | 'insurance_preapproval' | 'payment_cleared' | 'going_home';
    label: string;
    completed: boolean;
  }>;
  dischargeType: 'regular' | 'lama' | 'transfer' | 'absconded';
  billType: 'provisional' | 'final' | 'credit';
  dischargeNote: string;
  lamaWaiverFlagged?: boolean;
  gender?: string;
  chiefComplaint?: string;
  currentDiagnosis?: string;
  medicalHistory?: string;
  adminNotes?: string;
  documents?: string[];
  operationalChecklist?: Array<{ id: string; label: string; completed: boolean }>;
  completedActions?: Array<{ description: string; completedAt: string }>;
}

const PatientSchema = new Schema<IPatient>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    age: { type: Number, required: true },
    ageGroup: String,
    admissionId: String,
    admissionTime: String,
    expectedDischarge: String,
    triagePriority: { type: String, enum: ['P1', 'P2'] },
    department: { type: String, required: true },
    visitType: { type: String, required: true },
    status: {
      type: String,
      enum: ['arrived', 'triage', 'waiting', 'consulting', 'discharged', 'admitted'],
      default: 'arrived',
    },
    waitingTimeMinutes: { type: Number, default: 0 },
    itemizedBill: [
      {
        _id: false,
        description: { type: String, required: true },
        cost: { type: Number, required: true },
        cleared: { type: Boolean, default: false },
      },
    ],
    billingStatus: {
      type: String,
      enum: ['pending_clearance', 'fully_paid', 'tpa_preauthorized'],
      default: 'pending_clearance',
    },
    dischargeStages: [
      {
        _id: false,
        id: {
          type: String,
          enum: ['doctor_signoff', 'pharmacy_check', 'insurance_preapproval', 'payment_cleared', 'going_home'],
          required: true,
        },
        label: { type: String, required: true },
        completed: { type: Boolean, default: false },
      },
    ],
    dischargeType: {
      type: String,
      enum: ['regular', 'lama', 'transfer', 'absconded'],
      default: 'regular',
    },
    billType: {
      type: String,
      enum: ['provisional', 'final', 'credit'],
      default: 'provisional',
    },
    dischargeNote: { type: String, default: '' },
    lamaWaiverFlagged: Boolean,
    gender: String,
    chiefComplaint: String,
    currentDiagnosis: String,
    medicalHistory: String,
    adminNotes: String,
    documents: [String],
    operationalChecklist: [
      {
        _id: false,
        id: String,
        label: String,
        completed: Boolean,
      },
    ],
    completedActions: [
      {
        _id: false,
        description: String,
        completedAt: String,
      },
    ],
  },
  { timestamps: true }
);

export const Patient = mongoose.model<IPatient>('Patient', PatientSchema);