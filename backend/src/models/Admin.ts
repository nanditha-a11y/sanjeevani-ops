import mongoose, { Schema } from 'mongoose';

const AuthUserSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['hospital_admin', 'ward_doctor', 'lab_tech', 'tpa_officer'],
      default: 'hospital_admin',
    },
    staffId: String,
    department: String,
  },
  { timestamps: true }
);

const AboutUsSchema = new Schema({
  mission: { type: String, default: '' },
  history: { type: String, default: '' },
  bedCapacity: { type: Number, default: 0 },
  specialtyCenters: { type: String, default: '' },
  ownership: { type: String, default: '' },
  accreditations: { type: String, default: '' },
  safetyRating: { type: String, default: '' },
  nationalRanking: { type: String, default: '' },
  performanceMetrics: { type: String, default: '' },
  leadership: { type: String, default: '' },
  affiliations: { type: String, default: '' },
  communityOutreach: { type: String, default: '' },
});

const TrashRecordSchema = new Schema({
  id: { type: String, required: true, unique: true },
  recordType: {
    type: String,
    enum: ['Patient', 'Ward', 'Isolation Unit', 'Blood Drive', 'Insurance Claim'],
    required: true,
  },
  itemName: { type: String, required: true },
  deletedAt: { type: String, required: true },
  reason: { type: String, default: '' },
  record: { type: Schema.Types.Mixed, required: true },
  relatedBeds: [{ type: Schema.Types.Mixed }],
});

export const AuthUser = mongoose.model('AuthUser', AuthUserSchema);
export const AboutUs = mongoose.model('AboutUs', AboutUsSchema);
export const TrashRecord = mongoose.model('TrashRecord', TrashRecordSchema);