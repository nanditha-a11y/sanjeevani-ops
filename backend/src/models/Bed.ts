import mongoose, { Schema, Document } from 'mongoose';

export interface IBed extends Document {
  id: string;
  ward: string;
  bedNumber: string;
  occupancyStatus: 'occupied' | 'discharge_pending' | 'available';
  dischargeReadiness: number;
  blockedByTaskId?: string;
  patientId?: string;
  itemizedBill: Array<{ description: string; cost: number; cleared: boolean }>;
  billingStatus: 'pending_clearance' | 'fully_paid' | 'tpa_preauthorized';
  wardType: 'general' | 'surgical' | 'pediatric' | 'stepdown' | 'daycare';
  attendingPhysician: string;
  wardIssue: string;
}

const BedSchema = new Schema<IBed>(
  {
    id: { type: String, required: true, unique: true },
    ward: { type: String, required: true },
    bedNumber: { type: String, required: true },
    occupancyStatus: {
      type: String,
      enum: ['occupied', 'discharge_pending', 'available'],
      default: 'available',
    },
    dischargeReadiness: { type: Number, default: 0 },
    blockedByTaskId: String,
    patientId: String,
    itemizedBill: [
      {
        _id: false,
        description: String,
        cost: Number,
        cleared: Boolean,
      },
    ],
    billingStatus: {
      type: String,
      enum: ['pending_clearance', 'fully_paid', 'tpa_preauthorized'],
      default: 'pending_clearance',
    },
    wardType: {
      type: String,
      enum: ['general', 'surgical', 'pediatric', 'stepdown', 'daycare'],
      required: true,
    },
    attendingPhysician: { type: String, default: '' },
    wardIssue: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Bed = mongoose.model<IBed>('Bed', BedSchema);