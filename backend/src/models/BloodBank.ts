import mongoose, { Schema } from 'mongoose';

const CampaignSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    targetUnits: { type: Number, required: true },
    collectedUnits: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'scheduled'], default: 'scheduled' },
    impactSummary: { type: String, default: '' },
    bloodType: { type: String, enum: ['O-Negative', 'A-Positive', 'B-Positive'] },
    donationType: {
      type: String,
      enum: ['whole_blood', 'apheresis', 'autologous', 'mobile', 'directed'],
      default: 'whole_blood',
    },
    recipientDetails: { type: String, default: '' },
    driveLocation: { type: String, default: '' },
    machineStatus: { type: String, default: '' },
  },
  { timestamps: true }
);

const BloodInventorySchema = new Schema({
  bloodType: {
    type: String,
    enum: ['O-Negative', 'A-Positive', 'B-Positive'],
    required: true,
    unique: true,
  },
  currentUnits: { type: Number, default: 0 },
  targetUnits: { type: Number, required: true },
});

const DonorAppointmentSchema = new Schema({
  id: { type: String, required: true, unique: true },
  donorName: { type: String, required: true },
  bloodType: {
    type: String,
    enum: ['O-Negative', 'A-Positive', 'B-Positive'],
    required: true,
  },
  time: { type: String, required: true },
  checkedIn: { type: Boolean, default: false },
});

export const Campaign = mongoose.model('Campaign', CampaignSchema);
export const BloodInventory = mongoose.model('BloodInventory', BloodInventorySchema);
export const DonorAppointment = mongoose.model('DonorAppointment', DonorAppointmentSchema);