import fs from 'node:fs/promises';
import path from 'node:path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { Patient } from './models/Patient.js';
import { Bed } from './models/Bed.js';
import {
  Ward,
  LabTest,
  OperationalAlert,
  PatientFeedback,
} from './models/Operations.js';
import {
  Department,
  PhysicianWorkload,
  HospitalAppointment,
  EDWaitTime,
  DischargeRequest,
} from './models/Clinical.js';

dotenv.config();

const DATA_DIR = path.resolve(__dirname, '../../frontend/public/data');
const DATA_SNAPSHOT = new Date('2026-11-16T10:00:00');

type CsvRow = Record<string, string>;

function parseCsv(text: string): CsvRow[] {
  const source = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"' && field.length === 0) {
      quoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[i + 1] === '\n') i += 1;
      row.push(field);
      if (row.some((v) => v.trim() !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((v) => v.trim() !== '')) rows.push(row);
  }

  const header = rows.shift()?.map((v) => v.trim()) ?? [];
  return rows
    .filter((values) => values.length === header.length)
    .map((values) => Object.fromEntries(header.map((key, idx) => [key, values[idx].trim()])));
}

async function readCsv(fileName: string): Promise<CsvRow[]> {
  const raw = await fs.readFile(path.join(DATA_DIR, fileName), 'utf-8');
  return parseCsv(raw);
}

const normalize = (v?: string) => (v ?? '').trim().toLowerCase();

function dateValue(v?: string): string {
  if (!v?.trim()) return '';
  const norm = v.trim().replace(' ', 'T');
  const parsed = new Date(/^\d{4}-\d{2}-\d{2}$/.test(norm) ? `${norm}T00:00:00` : norm);
  return Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString();
}

function minutesAgo(v?: string): number {
  const parsed = dateValue(v);
  if (!parsed) return 0;
  return Math.max(0, Math.floor((DATA_SNAPSHOT.getTime() - new Date(parsed).getTime()) / 60_000));
}

const departmentSlug = (v: string) =>
  v.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function mapWardType(v?: string) {
  const t = normalize(v);
  if (t.includes('paediatric') || t.includes('pediatric')) return 'pediatric';
  if (t.includes('surg')) return 'surgical';
  if (t.includes('day')) return 'daycare';
  if (t.includes('step') || t.includes('hdu')) return 'stepdown';
  return 'general';
}

function patientStatus(v: string | undefined, hasBed: boolean) {
  const s = normalize(v);
  if (s.includes('discharg')) return 'discharged';
  if (s.includes('triage')) return 'triage';
  if (s.includes('consult')) return 'consulting';
  if (s.includes('wait')) return 'waiting';
  if (hasBed || s.includes('bed') || s.includes('admit')) return 'admitted';
  return 'arrived';
}

function hasPendingDiagnosticTask(pendingTasks?: string): boolean {
  const tasks = normalize(pendingTasks);
  return tasks.includes('lab') || tasks.includes('report pending') || tasks.includes('diagnostic');
}

async function seedDatabase() {
  await connectDB();

  const [
    patientRows,
    bedRows,
    admissionRows,
    diagnosticRows,
    dischargeRows,
    staffRows,
    feedbackRows,
    appointmentRows,
    edWaitRows,
  ] = await Promise.all([
    readCsv('patients.csv'),
    readCsv('beds.csv'),
    readCsv('admissions.csv'),
    readCsv('diagnostics.csv'),
    readCsv('discharge.csv'),
    readCsv('staff.csv'),
    readCsv('feedback.csv'),
    readCsv('appointments.csv'),
    readCsv('ed_wait_times.csv'),
  ]);

  const admissionsByPatient = new Map(
    admissionRows.filter((r) => r.patient_id).map((r) => [r.patient_id, r])
  );

  const dischargeRequests = dischargeRows
    .filter((r) => r.patient_id)
    .map((r) => ({
      id: r.request_id,
      patientId: r.patient_id,
      ward: r.ward || 'Unassigned ward',
      bedId: r.bed_id || '',
      requestedTime: dateValue(r.requested_time) || DATA_SNAPSHOT.toISOString(),
      pendingTasks: r.pending_tasks || '',
      medicationStatus: r.medication_status || 'Unknown',
      documentStatus: r.document_status || 'Unknown',
    }));
  const requestsByPatient = new Map(dischargeRequests.map((r) => [r.patientId, r]));

  const testsByPatient = new Map<string, CsvRow[]>();
  diagnosticRows.filter((r) => r.patient_id).forEach((r) => {
    const list = testsByPatient.get(r.patient_id) ?? [];
    list.push(r);
    testsByPatient.set(r.patient_id, list);
  });

  const labTests = diagnosticRows
    .filter((r) => r.patient_id)
    .map((r) => {
      const status = normalize(r.status);
      const req = requestsByPatient.get(r.patient_id);
      return {
        id: r.test_id,
        testName: r.test || 'Diagnostic test',
        patientId: r.patient_id,
        patientName: r.patient_id,
        status:
          status.includes('complete') || status.includes('final')
            ? 'completed'
            : status.includes('process') || status.includes('progress')
            ? 'processing'
            : 'pending',
        requestedTimeMinutesAgo: minutesAgo(r.requested_time),
        isDischargeBlocker: Boolean(status !== 'completed' && hasPendingDiagnosticTask(req?.pendingTasks)),
      };
    });

  const beds = bedRows.map((r) => {
    const patientId = r.patient_id || undefined;
    const occupancy = normalize(r.occupancy);
    const dischargeState = normalize(r.admission_discharge_status);
    const req = patientId ? requestsByPatient.get(patientId) : undefined;
    const pendingTest =
      patientId && hasPendingDiagnosticTask(req?.pendingTasks)
        ? labTests.find(
            (t) => t.patientId === patientId && t.isDischargeBlocker && t.status !== 'completed'
          )
        : undefined;
    const isAvailable =
      occupancy.includes('vacant') ||
      occupancy.includes('available') ||
      occupancy.includes('free') ||
      (!occupancy && !patientId);
    const isDischargePending =
      dischargeState.includes('discharge') || Boolean(patientId && requestsByPatient.has(patientId));

    return {
      id: r.bed_id,
      ward: r.ward || 'Unassigned ward',
      bedNumber: r.bed_id,
      occupancyStatus: isAvailable
        ? 'available'
        : isDischargePending
        ? 'discharge_pending'
        : 'occupied',
      dischargeReadiness: isAvailable ? 100 : isDischargePending ? 50 : 0,
      blockedByTaskId: pendingTest?.id,
      patientId: isAvailable ? undefined : patientId,
      itemizedBill: [],
      billingStatus: 'pending_clearance',
      wardType: mapWardType(r.bed_type),
      attendingPhysician: 'Unassigned',
      wardIssue: isDischargePending ? 'Discharge pending' : '',
    };
  });

  const bedsByPatient = new Map(beds.filter((b) => b.patientId).map((b) => [b.patientId!, b]));

  const patients = patientRows.map((r) => {
    const id = r.patient_id;
    const admission = admissionsByPatient.get(id);
    const req = requestsByPatient.get(id);
    const bed = bedsByPatient.get(id);
    const rawPriority = normalize(admission?.triage_priority);
    const pending = normalize(req?.pendingTasks);
    const medicationDone = ['dispensed', 'complete', 'completed'].includes(
      normalize(req?.medicationStatus)
    );
    const documentDone =
      ['complete', 'completed', 'signed'].includes(normalize(req?.documentStatus)) &&
      !pending.includes('discharge summary');

    return {
      id,
      name: id,
      age: 0,
      ageGroup: r.age_group || undefined,
      admissionId: admission?.admission_id || undefined,
      admissionTime: dateValue(admission?.admission_time) || undefined,
      expectedDischarge: dateValue(admission?.expected_discharge) || undefined,
      triagePriority: rawPriority === 'p1' ? 'P1' : rawPriority === 'p2' ? 'P2' : undefined,
      department: admission?.department || r.department || 'Unspecified department',
      visitType: r.visit_type || 'Not recorded',
      status: patientStatus(admission?.status || r.status, Boolean(bed)),
      waitingTimeMinutes: 0,
      itemizedBill: [],
      billingStatus: 'pending_clearance',
      dischargeStages: [
        { id: 'doctor_signoff', label: 'Doctor Signoff', completed: documentDone },
        { id: 'pharmacy_check', label: 'Pharmacy Check', completed: medicationDone },
        { id: 'insurance_preapproval', label: 'Insurance Pre-Approval', completed: false },
        { id: 'payment_cleared', label: 'Payment Cleared', completed: false },
        { id: 'going_home', label: 'Going Home', completed: false },
      ],
      dischargeType: 'regular',
      billType: 'provisional',
      dischargeNote: req?.pendingTasks || '',
    };
  });

  const wardsByName = new Map<string, any>();
  beds.forEach((b) => {
    const existing = wardsByName.get(b.ward);
    if (existing) existing.totalRooms += 1;
    else {
      wardsByName.set(b.ward, {
        id: departmentSlug(b.ward),
        name: b.ward,
        floor: null,
        totalRooms: 1,
        emergencyCapacityThreshold: 85,
      });
    }
  });
  const wards = [...wardsByName.values()];

  const selectedShift = DATA_SNAPSHOT.getHours() < 14 ? 'morning' : 'evening';
  const latestStaffDate = staffRows.reduce((latest, r) => (r.date > latest ? r.date : latest), '');
  const uniqueStaff = new Map<string, CsvRow>();
  staffRows
    .filter(
      (r) =>
        r.date === latestStaffDate &&
        normalize(r.shift).includes(selectedShift) &&
        normalize(r.role) === 'doctor'
    )
    .forEach((r) => {
      if (r.staff_id && !uniqueStaff.has(r.staff_id)) uniqueStaff.set(r.staff_id, r);
    });

  const physicianWorkloads = [...uniqueStaff.values()].map((r) => {
    const count = Number.parseInt(r.patients_assigned, 10) || 0;
    const avail = normalize(r.availability);
    return {
      doctorId: r.staff_id,
      doctorName: r.name || r.staff_id,
      department: r.department || 'Unspecified department',
      activePatientsCount: count,
      blockedPatientsCount: 0,
      capacityStatus: count >= 25 ? 'overloaded' : count >= 10 ? 'balanced' : 'available',
      availability:
        avail.includes('leave') || avail.includes('unavailable')
          ? 'On Leave'
          : avail.includes('call')
          ? 'On Call'
          : avail.includes('opd')
          ? 'In OPD'
          : 'On Duty',
    };
  });

  const deptNames = new Set([
    ...patients.filter((p) => p.status !== 'discharged').map((p) => p.department),
    ...physicianWorkloads.map((d) => d.department),
  ]);
  const palette = ['#0f766e', '#0284c7', '#7c3aed', '#ea580c', '#be123c'];
  const departments = [...deptNames].map((name, idx) => {
    const slug = departmentSlug(name);
    return {
      id: slug,
      name,
      color: palette[idx % 5],
      doctors: physicianWorkloads
        .filter((d) => d.department === name)
        .map((d) => ({ id: d.doctorId, name: d.doctorName, status: d.availability })),
      patients: patients
        .filter((p) => p.status !== 'discharged' && p.department === name)
        .map((p) => {
          const bed = bedsByPatient.get(p.id);
          const adm = admissionsByPatient.get(p.id);
          return {
            id: `${slug}-${p.id}`,
            patientId: p.id,
            patientName: p.name,
            priority: p.triagePriority === 'P1' ? 'high' : p.triagePriority === 'P2' ? 'moderate' : 'low',
            wardName: bed?.ward || adm?.ward || 'Ward not assigned',
            bedNumber: bed?.bedNumber || 'Bed not assigned',
          };
        }),
    };
  });

  const patientFeedback = feedbackRows.map((r) => {
    const sev = normalize(r.severity);
    const st = normalize(r.resolution_status);
    return {
      id: r.feedback_id,
      patientName: 'Anonymous feedback',
      department: r.department || 'Unspecified department',
      category: r.category || 'Waiting time',
      issueDescription: r.comment || `${r.category || 'Waiting time'} feedback; no comment provided.`,
      severity: sev === 'high' ? 'high' : sev === 'low' ? 'low' : 'medium',
      status: st === 'resolved' || st === 'closed' ? 'resolved' : st === 'in progress' || st === 'investigating' ? 'investigating' : 'open',
      timestamp: dateValue(r.date) || DATA_SNAPSHOT.toISOString(),
    };
  });

  const alerts = dischargeRequests
    .filter((req) => {
      const medPend = !['dispensed', 'complete', 'completed'].includes(normalize(req.medicationStatus));
      const docPend = !['complete', 'completed', 'signed'].includes(normalize(req.documentStatus));
      const taskPend = Boolean(normalize(req.pendingTasks) && !normalize(req.pendingTasks).startsWith('none'));
      return medPend || docPend || taskPend;
    })
    .map((req) => {
      const linkedTests = (testsByPatient.get(req.patientId) ?? [])
        .filter((t) => !normalize(t.status).includes('complete') && hasPendingDiagnosticTask(req.pendingTasks))
        .map((t) => t.test_id)
        .filter(Boolean);
      const bed = beds.find((b) => b.id === req.bedId);
      return {
        id: `CSV-${req.id}`,
        title: `Discharge delayed · Patient ${req.patientId}`,
        description: req.pendingTasks || 'Discharge request is awaiting review.',
        department: admissionsByPatient.get(req.patientId)?.department || 'Discharge',
        urgency: linkedTests.length > 0 ? 'high' : 'medium',
        recommendedAction: 'Review pending discharge tasks',
        blastRadiusSummary: `Bed ${req.bedId || 'unassigned'} · ${req.ward}`,
        autoPilotSecondsLeft: 0,
        createdAt: req.requestedTime,
        linkedLabTestIds: linkedTests,
        linkedBedIds: bed ? [bed.id] : [],
      };
    });

  const validApptStatuses = ['Cancelled', 'Completed', 'No-show', 'Open slot', 'Scheduled', 'Waiting'];
  const appointments = appointmentRows.map((r) => ({
    id: r.appointment_id || '',
    doctor: r.doctor || 'Unassigned',
    department: r.department || 'Unspecified department',
    dateTime: dateValue(r.datetime) || '',
    status: validApptStatuses.includes(r.status) ? r.status : 'Waiting',
    waitingTimeMinutes:
      r.waiting_time_min?.trim() && Number.isFinite(Number(r.waiting_time_min))
        ? Number(r.waiting_time_min)
        : null,
  }));

  const edWaitTimes = edWaitRows.map((r) => ({
    date: r.date || '',
    hour: r.hour || '',
    averageWaitMinutes:
      r.ed_avg_wait_min?.trim() && Number.isFinite(Number(r.ed_avg_wait_min))
        ? Number(r.ed_avg_wait_min)
        : null,
  }));

  // Clear existing CSV-backed collections before inserting
  await Promise.all([
    Patient.deleteMany({}),
    Bed.deleteMany({}),
    Ward.deleteMany({}),
    LabTest.deleteMany({}),
    PatientFeedback.deleteMany({}),
    PhysicianWorkload.deleteMany({}),
    Department.deleteMany({}),
    HospitalAppointment.deleteMany({}),
    EDWaitTime.deleteMany({}),
    DischargeRequest.deleteMany({}),
    OperationalAlert.deleteMany({}),
  ]);

  await Promise.all([
    Patient.insertMany(patients),
    Bed.insertMany(beds),
    Ward.insertMany(wards),
    LabTest.insertMany(labTests),
    PatientFeedback.insertMany(patientFeedback),
    PhysicianWorkload.insertMany(physicianWorkloads),
    Department.insertMany(departments),
    HospitalAppointment.insertMany(appointments),
    EDWaitTime.insertMany(edWaitTimes),
    DischargeRequest.insertMany(dischargeRequests),
    OperationalAlert.insertMany(alerts),
  ]);

  console.log(`Seeded MongoDB: ${patients.length} patients, ${beds.length} beds, ${wards.length} wards, ${labTests.length} lab tests, ${alerts.length} alerts.`);
  await mongoose.disconnect();
}

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});