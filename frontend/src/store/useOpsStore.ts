import { create } from 'zustand';
import type {
  Campaign,
  BloodInventory,
  DonorAppointment,
  IsolationRoom,
  InsuranceClaim,
  Patient,
  Bed,
  LabTest,
  OperationalAlert,
  Ward,
  TrashRecord,
  BillingLineItem,
  AboutUsContent,
  AuthUser,
  PatientFeedback,
  PhysicianWorkload,
  Department,
  DischargeRequest,
  EDWaitTime,
  HospitalAppointment,
} from '../types';
import { loadHospitalCsvDataset } from '../data/csvData';
import { opsApi, syncApi } from '../api/opsApi';
import {
  mockBloodInventory,
  mockCampaigns,
  mockDonorAppointments,
  mockIsolationRooms,
  mockInsuranceClaims,
  mockPatients,
  mockBeds,
  mockLabTests,
  mockAlerts,
  mockWards,
  mockAboutUsContent,
  mockPatientFeedback,
  mockPhysicianWorkloads,
  mockDepartments,
} from '../data/mockData';

type TimeOffset = 'NOW' | '+1h' | '+2h' | '+4h';

interface OpsStore {
  isLoading: boolean;
  dataLoadError: string | null;
  appointments: HospitalAppointment[];
  edWaitTimes: EDWaitTime[];
  dischargeRequests: DischargeRequest[];
  loadCsvData: () => Promise<void>;
  hospitalHealthScore: number;
  activeTimeOffset: TimeOffset;
  alerts: OperationalAlert[];
  beds: Bed[];
  labTests: LabTest[];
  patients: Patient[];
  isolationRooms: IsolationRoom[];
  campaigns: Campaign[];
  insuranceClaims: InsuranceClaim[];
  bloodInventory: BloodInventory[];
  donorAppointments: DonorAppointment[];
  emergencySmsDispatches: number;
  wards: Ward[];
  aboutUsContent: AboutUsContent;
  currentUser: AuthUser | null;
  isAuthenticated: boolean;
  trashRecords: TrashRecord[];
  selectedPatientRecordId: string | null;
  patientFeedback: PatientFeedback[];
  physicianWorkloads: PhysicianWorkload[];
  departments: Department[];
  updateAboutUsContent: (updates: Partial<AboutUsContent>) => void;
  resetAboutUsSection: (section: keyof AboutUsContent) => void;
  clearAboutUsSection: (section: keyof AboutUsContent) => void;
  login: (user: Omit<AuthUser, 'id'>) => void;
  logout: () => void;

  dispatchAction: (alertId: string) => void;
  completeLabTest: (testId: string) => void;
  clearInsuranceClaim: (claimId: string) => void;
  completeRoomSanitization: (roomId: string) => void;
  startRoomDecontamination: (roomId: string) => void;
  incrementBloodDrive: (campaignId: string, units?: number) => void;
  clearBillingItem: (bedId: string, description: string) => void;
  completeDecontamination: (roomId: string) => void;
  checkInDonor: (appointmentId: string) => void;
  broadcastEmergencySms: () => void;
  completeDischargeStage: (patientId: string, stageId: Patient['dischargeStages'][number]['id']) => void;
  releaseBed: (bedId: string) => void;
  fastTrackBedDischarge: (bedId: string) => void;
  flagLamaWaiver: (patientId: string) => void;
  escalateExpiredClaims: () => void;
  emergencyTpaOverride: (claimId: string) => void;
  tickIsolationScrubbing: () => void;
  updateIsolationChecklist: (
    roomId: string,
    item: keyof IsolationRoom['checklist'],
    checked: boolean,
  ) => void;
  clearPatientBillingItem: (patientId: string, description: string) => void;
  setTimeOffset: (offset: TimeOffset) => void;
  moveToTrash: (recordType: TrashRecord['recordType'], recordId: string, reason?: string) => void;
  restoreFromTrash: (trashId: string) => void;
  permanentlyDelete: (trashId: string) => void;
  addWard: (ward: Omit<Ward, 'id'>) => void;
  addPatientToWard: (input: { wardName: string; id: string; name: string; age: number; gender: string; bedNumber: string; chiefComplaint: string; attendingPhysician: string }) => void;
  assignPatientToIsolationRoom: (roomId: string, patientId: string, attendingPhysician: string) => void;
  addIsolationRoom: (room: Omit<IsolationRoom, 'roomId'>) => void;
  addCampaign: (campaign: Omit<Campaign, 'id'>) => void;
  addInsuranceClaim: (claim: Omit<InsuranceClaim, 'claimId'>) => void;
  openPatientRecord: (patientId: string | null) => void;
  togglePatientChecklist: (patientId: string, itemId: string, completed: boolean) => void;
  addPatientDocument: (patientId: string, documentName: string) => void;
  addPatientCharge: (patientId: string, item: BillingLineItem) => void;
  updatePatientNotes: (patientId: string, notes: string) => void;
  addPatientFeedback: (feedback: Omit<PatientFeedback, 'id' | 'timestamp' | 'status'>) => void;
  updatePatientFeedbackStatus: (feedbackId: string, status: PatientFeedback['status']) => void;
  reassignPatientDoctor: (patientId: string, doctorName: string) => void;
  saveDepartment: (department: Department) => void;
  deleteDepartment: (departmentId: string) => void;
  removeDepartmentPatient: (departmentId: string, assignmentId: string) => void;
}

export const useOpsStore = create<OpsStore>((set, get) => ({
  isLoading: false,
  dataLoadError: null,
  appointments: [],
  edWaitTimes: [],
  dischargeRequests: [],
  loadCsvData: async () => {
    if (get().isLoading) return;
    set({ isLoading: true, dataLoadError: null });
    try {
      const data = await opsApi.bootstrap();
      if (data.patients?.length) {
        set({
          patients: data.patients,
          beds: data.beds,
          wards: data.wards,
          labTests: data.labTests,
          patientFeedback: data.patientFeedback,
          physicianWorkloads: data.physicianWorkloads,
          departments: data.departments,
          appointments: data.appointments,
          edWaitTimes: data.edWaitTimes,
          dischargeRequests: data.dischargeRequests,
          alerts: data.alerts,
          ...(data.isolationRooms?.length ? { isolationRooms: data.isolationRooms } : {}),
          ...(data.campaigns?.length ? { campaigns: data.campaigns } : {}),
          ...(data.insuranceClaims?.length ? { insuranceClaims: data.insuranceClaims } : {}),
          ...(data.bloodInventory?.length ? { bloodInventory: data.bloodInventory } : {}),
          ...(data.donorAppointments?.length ? { donorAppointments: data.donorAppointments } : {}),
          ...(data.aboutUs ? { aboutUsContent: data.aboutUs } : {}),
          ...(data.trashRecords?.length ? { trashRecords: data.trashRecords } : {}),
        });
        return;
      }
      throw new Error('Backend returned empty dataset; falling back to local CSVs.');
    } catch (apiError) {
      console.warn('Backend bootstrap unavailable, loading local CSVs:', apiError);
      try {
        const dataset = await loadHospitalCsvDataset();
        set({
          patients: dataset.patients,
          beds: dataset.beds,
          wards: dataset.wards,
          labTests: dataset.labTests,
          patientFeedback: dataset.patientFeedback,
          physicianWorkloads: dataset.physicianWorkloads,
          departments: dataset.departments,
          appointments: dataset.appointments,
          edWaitTimes: dataset.edWaitTimes,
          dischargeRequests: dataset.dischargeRequests,
          alerts: dataset.alerts,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown CSV data loading error.';
        console.error('Hospital CSV data could not be loaded; retaining mock fallback data.', error);
        set({ dataLoadError: message });
      }
    } finally {
      set({ isLoading: false });
    }
  },
  hospitalHealthScore: 72,
  activeTimeOffset: 'NOW',
  alerts: mockAlerts,
  beds: mockBeds,
  labTests: mockLabTests,
  patients: mockPatients,
  isolationRooms: mockIsolationRooms,
  campaigns: mockCampaigns,
  insuranceClaims: mockInsuranceClaims,
  bloodInventory: mockBloodInventory,
  donorAppointments: mockDonorAppointments,
  emergencySmsDispatches: 0,
  wards: mockWards,
  aboutUsContent: { ...mockAboutUsContent },
  currentUser: null,
  isAuthenticated: false,
  trashRecords: [],
  selectedPatientRecordId: null,
  patientFeedback: mockPatientFeedback,
  physicianWorkloads: mockPhysicianWorkloads,
  departments: mockDepartments,
  updateAboutUsContent: (updates) => {
    set((state) => state.currentUser?.role === 'hospital_admin'
      ? { aboutUsContent: { ...state.aboutUsContent, ...updates } }
      : state);
    if (get().currentUser?.role === 'hospital_admin') {
      syncApi(opsApi.saveAboutUs(get().aboutUsContent));
    }
  },
  resetAboutUsSection: (section) => {
    set((state) => state.currentUser?.role === 'hospital_admin'
      ? { aboutUsContent: { ...state.aboutUsContent, [section]: mockAboutUsContent[section] } }
      : state);
    if (get().currentUser?.role === 'hospital_admin') {
      syncApi(opsApi.saveAboutUs(get().aboutUsContent));
    }
  },
  clearAboutUsSection: (section) => {
    set((state) => state.currentUser?.role === 'hospital_admin'
      ? {
        aboutUsContent: {
          ...state.aboutUsContent,
          [section]: section === 'bedCapacity' ? 0 : '',
        },
      }
      : state);
    if (get().currentUser?.role === 'hospital_admin') {
      syncApi(opsApi.saveAboutUs(get().aboutUsContent));
    }
  },
  login: (user) => set({
    currentUser: { ...user, id: `USER-${Date.now()}` },
    isAuthenticated: true,
  }),
  logout: () => set({ currentUser: null, isAuthenticated: false }),

  dispatchAction: (alertId: string) => {
    const alert = get().alerts.find((item) => item.id === alertId);
    if (!alert) return;
    alert.linkedLabTestIds?.forEach((testId) => get().completeLabTest(testId));
    const state = get();
    set({
      alerts: state.alerts.filter((item) => item.id !== alertId),
      hospitalHealthScore: Math.min(100, state.hospitalHealthScore + 12),
    });
    syncApi(opsApi.deleteAlert(alertId));
  },

  completeLabTest: (testId: string) => {
    const state = get();
    const test = state.labTests.find((item) => item.id === testId);

    if (!test || test.status === 'completed') return;

    const updatedBeds = state.beds.map((bed) => {
      if (bed.blockedByTaskId === testId) {
        return {
          ...bed,
          dischargeReadiness: 100,
          blockedByTaskId: undefined,
        };
      }
      return bed;
    });
    const clearsDischargeBlocker = test.isDischargeBlocker;
    const removedAlertIds = clearsDischargeBlocker
      ? state.alerts.filter((alert) => alert.linkedLabTestIds?.includes(testId)).map((a) => a.id)
      : [];

    set({
      labTests: state.labTests.map((item) =>
        item.id === testId ? { ...item, status: 'completed' as const } : item,
      ),
      patients: state.patients.map((patient) => patient.id === test.patientId
        ? {
          ...patient,
          completedActions: [
            ...(patient.completedActions ?? []),
            { description: `Lab ${test.id} completed · ${test.testName}`, completedAt: new Date().toLocaleString() },
          ],
        }
        : patient),
      beds: updatedBeds,
      alerts: clearsDischargeBlocker
        ? state.alerts.filter((alert) => !alert.linkedLabTestIds?.includes(testId))
        : state.alerts,
      hospitalHealthScore: Math.min(
        100,
        state.hospitalHealthScore + (clearsDischargeBlocker ? 12 : 3),
      ),
    });

    syncApi(opsApi.updateLabTest(testId, { status: 'completed' }));
    const updatedPatient = get().patients.find((p) => p.id === test.patientId);
    if (updatedPatient) {
      syncApi(opsApi.updatePatient(test.patientId, { completedActions: updatedPatient.completedActions }));
    }
    state.beds
      .filter((bed) => bed.blockedByTaskId === testId)
      .forEach((bed) => syncApi(opsApi.updateBed(bed.id, { dischargeReadiness: 100, blockedByTaskId: null })));
    removedAlertIds.forEach((id) => syncApi(opsApi.deleteAlert(id)));
  },

  clearInsuranceClaim: (claimId: string) => {
    const state = get();
    const claim = state.insuranceClaims.find((item) => item.claimId === claimId);

    if (!claim || claim.approvalStatus === 'pre_approved') return;

    set({
      insuranceClaims: state.insuranceClaims.map((item) =>
        item.claimId === claimId
          ? { ...item, approvalStatus: 'pre_approved', requiresSuperintendentSignoff: false }
          : item,
      ),
      patients: state.patients.map((patient) =>
        patient.name === claim.patientName
          ? {
            ...patient,
            billingStatus: 'tpa_preauthorized',
            dischargeStages: patient.dischargeStages.map((stage) =>
              stage.id === 'insurance_preapproval' ? { ...stage, completed: true } : stage,
            ),
          }
          : patient,
      ),
      beds: state.beds.map((bed) =>
        bed.patientId && state.patients.find(
          (patient) => patient.id === bed.patientId && patient.name === claim.patientName,
        )
          ? { ...bed, billingStatus: 'tpa_preauthorized' }
          : bed,
      ),
    });

    syncApi(opsApi.updateClaim(claimId, { approvalStatus: 'pre_approved', requiresSuperintendentSignoff: false }));
    get().patients
      .filter((p) => p.name === claim.patientName)
      .forEach((p) => syncApi(opsApi.updatePatient(p.id, { billingStatus: 'tpa_preauthorized', dischargeStages: p.dischargeStages })));
    get().beds
      .filter((b) => b.billingStatus === 'tpa_preauthorized')
      .forEach((b) => syncApi(opsApi.updateBed(b.id, { billingStatus: 'tpa_preauthorized' })));
  },

  completeRoomSanitization: (roomId: string) => {
    const state = get();
    if (!state.isolationRooms.some((room) => room.roomId === roomId)) return;

    const updates = {
      sanitizationStatus: 'clean' as const,
      patientName: 'Unoccupied',
      patientId: undefined,
      attendingPhysician: undefined,
      vitalsSummary: undefined,
      clinicalRisk: undefined,
      diagnosis: 'No active case',
      admissionDate: '—',
    };

    set({
      isolationRooms: state.isolationRooms.map((room) =>
        room.roomId === roomId ? { ...room, ...updates } : room,
      ),
    });
    syncApi(opsApi.updateIsolationRoom(roomId, { ...updates, patientId: null }));
  },

  startRoomDecontamination: (roomId: string) => {
    const state = get();
    if (!state.isolationRooms.some((room) => room.roomId === roomId && room.sanitizationStatus === 'clean' && room.patientName === 'Unoccupied' && !room.patientId)) return;
    const updates = {
      sanitizationStatus: 'pending_decon' as const,
      patientName: 'Unoccupied',
      diagnosis: 'No active case',
      admissionDate: '—',
      airScrubbingMinutesRemaining: 14,
      checklist: {
        ppeEquipmentChecked: false,
        hepaFilterInspected: false,
        pressureTestPassed: false,
      },
    };
    set({
      isolationRooms: state.isolationRooms.map((room) =>
        room.roomId === roomId ? { ...room, ...updates } : room,
      ),
    });
    syncApi(opsApi.updateIsolationRoom(roomId, updates));
  },

  incrementBloodDrive: (campaignId: string, units = 1) => {
    const state = get();
    if (!Number.isInteger(units) || units <= 0) return;
    const targetCampaign = state.campaigns.find((campaign) => campaign.id === campaignId);
    if (!targetCampaign) return;

    set({
      campaigns: state.campaigns.map((campaign) =>
        campaign.id === campaignId
          ? { ...campaign, collectedUnits: Math.min(campaign.targetUnits, campaign.collectedUnits + units) }
          : campaign,
      ),
      bloodInventory: state.bloodInventory.map((inventory) => {
        return targetCampaign.bloodType === inventory.bloodType
          ? { ...inventory, currentUnits: Math.min(inventory.targetUnits, inventory.currentUnits + units) }
          : inventory;
      }),
    });

    const updatedCampaign = get().campaigns.find((c) => c.id === campaignId);
    if (updatedCampaign) {
      syncApi(opsApi.updateCampaign(campaignId, { collectedUnits: updatedCampaign.collectedUnits }));
    }
    if (targetCampaign.bloodType) {
      const updatedInv = get().bloodInventory.find((i) => i.bloodType === targetCampaign.bloodType);
      if (updatedInv) {
        syncApi(opsApi.updateBloodInventory(targetCampaign.bloodType, updatedInv));
      }
    }
  },

  clearBillingItem: (bedId: string, description: string) => {
    const state = get();
    const bed = state.beds.find((item) => item.id === bedId);
    if (!bed || !bed.itemizedBill.some((item) => item.description === description && !item.cleared)) return;

    const updatedLedger = bed.itemizedBill.map((item) =>
      item.description === description ? { ...item, cleared: true } : item,
    );
    const isFullyPaid = updatedLedger.every((item) => item.cleared);
    const linkedPatientId = bed.patientId;

    set({
      beds: state.beds.map((item) =>
        item.id === bedId
          ? { ...item, itemizedBill: updatedLedger, billingStatus: isFullyPaid ? 'fully_paid' : item.billingStatus }
          : item,
      ),
      patients: linkedPatientId
        ? state.patients.map((patient) =>
          patient.id === linkedPatientId
            ? {
              ...patient,
              itemizedBill: patient.itemizedBill.map((item) =>
                item.description === description ? { ...item, cleared: true } : item,
              ),
              billingStatus: isFullyPaid ? 'fully_paid' : patient.billingStatus,
            }
            : patient,
        )
        : state.patients,
    });

    const updatedBed = get().beds.find((b) => b.id === bedId);
    if (updatedBed) {
      syncApi(opsApi.updateBed(bedId, { itemizedBill: updatedBed.itemizedBill, billingStatus: updatedBed.billingStatus }));
    }
    if (linkedPatientId) {
      const updatedPatient = get().patients.find((p) => p.id === linkedPatientId);
      if (updatedPatient) {
        syncApi(opsApi.updatePatient(linkedPatientId, { itemizedBill: updatedPatient.itemizedBill, billingStatus: updatedPatient.billingStatus }));
      }
    }
  },

  completeDecontamination: (roomId: string) => {
    const state = get();
    const room = state.isolationRooms.find((item) => item.roomId === roomId);
    if (!room || room.sanitizationStatus !== 'pending_decon') return;
    if (!Object.values(room.checklist).every(Boolean)) return;
    if (room.airScrubbingMinutesRemaining > 0) return;

    const updates = {
      sanitizationStatus: 'clean' as const,
      patientName: 'Unoccupied',
      patientId: undefined,
      attendingPhysician: undefined,
      vitalsSummary: undefined,
      clinicalRisk: undefined,
      diagnosis: 'No active case',
      admissionDate: '—',
      airScrubbingMinutesRemaining: 0,
    };

    set({
      isolationRooms: state.isolationRooms.map((item) =>
        item.roomId === roomId ? { ...item, ...updates } : item,
      ),
      beds: room.linkedBedId
        ? state.beds.map((bed) => bed.id === room.linkedBedId
          ? { ...bed, occupancyStatus: 'available', dischargeReadiness: 100, blockedByTaskId: undefined }
          : bed)
        : state.beds,
    });

    syncApi(opsApi.updateIsolationRoom(roomId, { ...updates, patientId: null }));
    if (room.linkedBedId) {
      syncApi(opsApi.updateBed(room.linkedBedId, { occupancyStatus: 'available', dischargeReadiness: 100, blockedByTaskId: null }));
    }
  },

  checkInDonor: (appointmentId: string) => {
    const state = get();
    set({
      donorAppointments: state.donorAppointments.map((appointment) =>
        appointment.id === appointmentId ? { ...appointment, checkedIn: true } : appointment,
      ),
    });
    const updated = get().donorAppointments.find((d) => d.id === appointmentId);
    if (updated) syncApi(opsApi.updateDonor(appointmentId, updated));
  },

  broadcastEmergencySms: () => {
    const state = get();
    set({ emergencySmsDispatches: state.emergencySmsDispatches + 1 });
  },

  completeDischargeStage: (patientId, stageId) => {
    const state = get();
    const patient = state.patients.find((item) => item.id === patientId);
    if (!patient) return;
    const stageIndex = patient.dischargeStages.findIndex((stage) => stage.id === stageId);
    if (stageIndex < 0 || (stageIndex > 0 && !patient.dischargeStages[stageIndex - 1].completed)) return;
    if (stageId === 'payment_cleared' && !patient.itemizedBill.every((item) => item.cleared)) return;

    set({
      patients: state.patients.map((item) =>
        item.id === patientId
          ? {
            ...item,
            dischargeStages: item.dischargeStages.map((stage) =>
              stage.id === stageId ? { ...stage, completed: true } : stage,
            ),
          }
          : item,
      ),
    });

    const updated = get().patients.find((p) => p.id === patientId);
    if (updated) {
      syncApi(opsApi.updatePatient(patientId, { dischargeStages: updated.dischargeStages }));
    }
  },

  releaseBed: (bedId: string) => {
    const state = get();
    const bed = state.beds.find((item) => item.id === bedId);
    if (!bed?.patientId) return;
    const patient = state.patients.find((item) => item.id === bed.patientId);
    if (!patient?.dischargeStages.find((stage) => stage.id === 'payment_cleared')?.completed) return;

    set({
      beds: state.beds.map((item) =>
        item.id === bedId
          ? { ...item, occupancyStatus: 'available', dischargeReadiness: 100, patientId: undefined }
          : item,
      ),
      patients: state.patients.map((item) =>
        item.id === patient.id
          ? {
            ...item,
            status: 'discharged',
            completedActions: [
              ...(item.completedActions ?? []),
              { description: `Bed ${bed.bedNumber} released to housekeeping`, completedAt: new Date().toLocaleString() },
            ],
            dischargeStages: item.dischargeStages.map((stage) =>
              stage.id === 'going_home' ? { ...stage, completed: true } : stage,
            ),
          }
          : item,
      ),
    });

    syncApi(opsApi.updateBed(bedId, { occupancyStatus: 'available', dischargeReadiness: 100, patientId: null }));
    const updatedPatient = get().patients.find((p) => p.id === patient.id);
    if (updatedPatient) {
      syncApi(opsApi.updatePatient(patient.id, {
        status: 'discharged',
        completedActions: updatedPatient.completedActions,
        dischargeStages: updatedPatient.dischargeStages,
      }));
    }
  },

  fastTrackBedDischarge: (bedId: string) => {
    const bed = get().beds.find((item) => item.id === bedId);
    if (!bed || bed.occupancyStatus === 'available') return;
    if (bed.blockedByTaskId) {
      get().completeLabTest(bed.blockedByTaskId);
    }
    set({
      beds: get().beds.map((item) =>
        item.id === bedId
          ? { ...item, dischargeReadiness: 100, occupancyStatus: 'discharge_pending', blockedByTaskId: undefined }
          : item,
      ),
    });
    syncApi(opsApi.updateBed(bedId, { dischargeReadiness: 100, occupancyStatus: 'discharge_pending', blockedByTaskId: null }));
  },

  flagLamaWaiver: (patientId: string) => {
    set({
      patients: get().patients.map((patient) =>
        patient.id === patientId ? { ...patient, lamaWaiverFlagged: true } : patient,
      ),
    });
    syncApi(opsApi.updatePatient(patientId, { lamaWaiverFlagged: true }));
  },

  escalateExpiredClaims: () => {
    const state = get();
    if (!state.insuranceClaims.some((claim) => claim.approvalStatus === 'pending')) {
      return;
    }

    set({
      insuranceClaims: state.insuranceClaims.map((claim) =>
        claim.approvalStatus !== 'pending'
          ? claim
          : claim.deadlineMinutesLeft <= 1
            ? {
              ...claim,
              deadlineMinutesLeft: 0,
              approvalStatus: 'escalated',
              requiresSuperintendentSignoff: true,
            }
            : { ...claim, deadlineMinutesLeft: claim.deadlineMinutesLeft - 1 },
      ),
    });

    get().insuranceClaims
      .filter((claim) => claim.approvalStatus === 'escalated' && claim.deadlineMinutesLeft === 0)
      .forEach((claim) => syncApi(opsApi.updateClaim(claim.claimId, {
        deadlineMinutesLeft: 0,
        approvalStatus: 'escalated',
        requiresSuperintendentSignoff: true,
      })));
  },

  emergencyTpaOverride: (claimId: string) => {
    const state = get();
    const claim = state.insuranceClaims.find((item) => item.claimId === claimId);
    if (!claim || !claim.vitalsWorsening || claim.approvalStatus === 'pre_approved') return;

    set({
      insuranceClaims: state.insuranceClaims.map((item) =>
        item.claimId === claimId
          ? { ...item, approvalStatus: 'pre_approved', requiresSuperintendentSignoff: false }
          : item,
      ),
      beds: state.beds.map((bed) => {
        const linkedPatient = state.patients.find((patient) => patient.id === bed.patientId);
        return linkedPatient?.name === claim.patientName ? { ...bed, billingStatus: 'tpa_preauthorized' } : bed;
      }),
      patients: state.patients.map((patient) =>
        patient.name === claim.patientName
          ? {
            ...patient,
            billingStatus: 'tpa_preauthorized',
            dischargeStages: patient.dischargeStages.map((stage) =>
              stage.id === 'insurance_preapproval' ? { ...stage, completed: true } : stage,
            ),
          }
          : patient,
      ),
    });

    syncApi(opsApi.updateClaim(claimId, { approvalStatus: 'pre_approved', requiresSuperintendentSignoff: false }));
    get().patients
      .filter((p) => p.name === claim.patientName)
      .forEach((p) => syncApi(opsApi.updatePatient(p.id, { billingStatus: 'tpa_preauthorized', dischargeStages: p.dischargeStages })));
  },

  tickIsolationScrubbing: () => {
    const state = get();
    set({
      isolationRooms: state.isolationRooms.map((room) =>
        room.sanitizationStatus === 'pending_decon' && room.airScrubbingMinutesRemaining > 0
          ? { ...room, airScrubbingMinutesRemaining: room.airScrubbingMinutesRemaining - 1 }
          : room,
      ),
    });
  },

  updateIsolationChecklist: (roomId, item, checked) => {
    const state = get();
    set({
      isolationRooms: state.isolationRooms.map((room) =>
        room.roomId === roomId
          ? { ...room, checklist: { ...room.checklist, [item]: checked } }
          : room,
      ),
    });
    const updated = get().isolationRooms.find((r) => r.roomId === roomId);
    if (updated) {
      syncApi(opsApi.updateIsolationRoom(roomId, { checklist: updated.checklist }));
    }
  },

  clearPatientBillingItem: (patientId, description) => {
    const state = get();
    const patient = state.patients.find((item) => item.id === patientId);
    if (!patient || !patient.itemizedBill.some((item) => item.description === description && !item.cleared)) return;

    const ledger = patient.itemizedBill.map((item) =>
      item.description === description ? { ...item, cleared: true } : item,
    );
    const fullyPaid = ledger.every((item) => item.cleared);
    set({
      patients: state.patients.map((item) => item.id === patientId
        ? { ...item, itemizedBill: ledger, billingStatus: fullyPaid ? 'fully_paid' : item.billingStatus }
        : item),
      beds: state.beds.map((bed) => bed.patientId === patientId
        ? {
          ...bed,
          itemizedBill: bed.itemizedBill.map((item) =>
            item.description === description ? { ...item, cleared: true } : item,
          ),
          billingStatus: fullyPaid ? 'fully_paid' : bed.billingStatus,
        }
        : bed),
    });

    const updatedPatient = get().patients.find((p) => p.id === patientId);
    if (updatedPatient) {
      syncApi(opsApi.updatePatient(patientId, { itemizedBill: updatedPatient.itemizedBill, billingStatus: updatedPatient.billingStatus }));
    }
    get().beds
      .filter((b) => b.patientId === patientId)
      .forEach((b) => syncApi(opsApi.updateBed(b.id, { itemizedBill: b.itemizedBill, billingStatus: b.billingStatus })));
  },

  moveToTrash: (recordType, recordId, reason = 'Archived by administrator') => {
    const state = get();
    if (state.currentUser?.role !== 'hospital_admin') return;
    let record: TrashRecord | undefined;
    const deletedAt = new Date().toISOString();
    const trashId = `${recordType.toLowerCase().replace(/ /g, '-')}-${recordId}-${Date.now()}`;

    switch (recordType) {
      case 'Patient': {
        const patient = state.patients.find((item) => item.id === recordId);
        if (!patient) return;
        const relatedBeds = state.beds.filter((bed) => bed.patientId === patient.id);
        record = { id: trashId, recordType, itemName: patient.name, deletedAt, reason, record: patient, relatedBeds };
        set({
          patients: state.patients.filter((item) => item.id !== recordId),
          beds: state.beds.map((bed) => bed.patientId === recordId
            ? { ...bed, patientId: undefined, occupancyStatus: 'available', dischargeReadiness: 0 }
            : bed),
        });
        syncApi(opsApi.deletePatient(recordId));
        relatedBeds.forEach((b) => syncApi(opsApi.updateBed(b.id, { patientId: null, occupancyStatus: 'available', dischargeReadiness: 0 })));
        break;
      }
      case 'Ward': {
        const ward = state.wards.find((item) => item.id === recordId);
        if (!ward) return;
        if (state.beds.some((bed) => bed.ward === ward.name && bed.occupancyStatus !== 'available')) return;
        record = { id: trashId, recordType, itemName: ward.name, deletedAt, reason, record: ward };
        set({ wards: state.wards.filter((item) => item.id !== recordId) });
        syncApi(opsApi.deleteWard(recordId));
        break;
      }
      case 'Isolation Unit': {
        const room = state.isolationRooms.find((item) => item.roomId === recordId);
        if (!room) return;
        if (room.patientName !== 'Unoccupied' || room.sanitizationStatus === 'pending_decon') return;
        record = { id: trashId, recordType, itemName: room.roomNumber, deletedAt, reason, record: room };
        set({ isolationRooms: state.isolationRooms.filter((item) => item.roomId !== recordId) });
        syncApi(opsApi.deleteIsolationRoom(recordId));
        break;
      }
      case 'Blood Drive': {
        const campaign = state.campaigns.find((item) => item.id === recordId);
        if (!campaign) return;
        record = { id: trashId, recordType, itemName: campaign.title, deletedAt, reason, record: campaign };
        set({ campaigns: state.campaigns.filter((item) => item.id !== recordId) });
        syncApi(opsApi.deleteCampaign(recordId));
        break;
      }
      case 'Insurance Claim': {
        const claim = state.insuranceClaims.find((item) => item.claimId === recordId);
        if (!claim) return;
        record = { id: trashId, recordType, itemName: claim.claimId, deletedAt, reason, record: claim };
        set({ insuranceClaims: state.insuranceClaims.filter((item) => item.claimId !== recordId) });
        syncApi(opsApi.deleteClaim(recordId));
        break;
      }
    }

    if (record) {
      set({ trashRecords: [...get().trashRecords, record] });
      syncApi(opsApi.createTrash(record));
    }
  },

  restoreFromTrash: (trashId) => {
    const state = get();
    if (state.currentUser?.role !== 'hospital_admin') return;
    const archived = state.trashRecords.find((item) => item.id === trashId);
    if (!archived) return;
    const trashRecords = state.trashRecords.filter((item) => item.id !== trashId);
    switch (archived.recordType) {
      case 'Patient':
        set({
          patients: [...state.patients, archived.record],
          beds: archived.relatedBeds
            ? state.beds.map((bed) => archived.relatedBeds?.some((saved) => saved.id === bed.id) ? archived.relatedBeds.find((saved) => saved.id === bed.id)! : bed)
              .concat(archived.relatedBeds.filter((saved) => !state.beds.some((bed) => bed.id === saved.id)))
            : state.beds,
          trashRecords,
        });
        syncApi(opsApi.updatePatient(archived.record.id, archived.record));
        archived.relatedBeds?.forEach((b) => syncApi(opsApi.updateBed(b.id, b)));
        break;
      case 'Ward':
        set({ wards: [...state.wards, archived.record], trashRecords });
        syncApi(opsApi.createWard(archived.record));
        break;
      case 'Isolation Unit':
        set({ isolationRooms: [...state.isolationRooms, archived.record], trashRecords });
        syncApi(opsApi.createIsolationRoom(archived.record));
        break;
      case 'Blood Drive':
        set({ campaigns: [...state.campaigns, archived.record], trashRecords });
        syncApi(opsApi.createCampaign(archived.record));
        break;
      case 'Insurance Claim':
        set({ insuranceClaims: [...state.insuranceClaims, archived.record], trashRecords });
        syncApi(opsApi.createClaim(archived.record));
        break;
    }
    syncApi(opsApi.deleteTrash(trashId));
  },

  permanentlyDelete: (trashId) => {
    if (get().currentUser?.role !== 'hospital_admin') return;
    set({ trashRecords: get().trashRecords.filter((item) => item.id !== trashId) });
    syncApi(opsApi.deleteTrash(trashId));
  },

  addWard: (input) => {
    const state = get();
    if (!input.name.trim()
      || state.wards.some((ward) => ward.name.toLowerCase() === input.name.trim().toLowerCase())
      || state.trashRecords.some((record) => record.recordType === 'Ward' && record.record.name.toLowerCase() === input.name.trim().toLowerCase())) return;
    const newWard: Ward = { ...input, name: input.name.trim(), id: `WARD-${Date.now()}` };
    set({ wards: [...state.wards, newWard] });
    syncApi(opsApi.createWard(newWard));
  },

  addPatientToWard: (input) => {
    const state = get();
    if (!input.name.trim()
      || !input.id.trim()
      || state.patients.some((patient) => patient.id === input.id.trim())
      || state.trashRecords.some((record) => record.recordType === 'Patient' && record.record.id === input.id.trim())) return;
    if (!state.wards.some((ward) => ward.name === input.wardName)) return;
    const patient: Patient = {
      id: input.id.trim(),
      name: input.name.trim(),
      age: input.age,
      gender: input.gender,
      department: input.wardName,
      visitType: 'Ward admission',
      status: 'admitted',
      waitingTimeMinutes: 0,
      chiefComplaint: input.chiefComplaint,
      currentDiagnosis: input.chiefComplaint,
      medicalHistory: 'Not recorded',
      adminNotes: '',
      documents: [],
      operationalChecklist: [
        { id: 'vitals', label: 'Vitals Stable', completed: false },
        { id: 'doctor', label: 'Doctor Clearance Signoff', completed: false },
        { id: 'pharmacy', label: 'Pharmacy Verification', completed: false },
        { id: 'tpa', label: 'TPA Pre-Auth', completed: false },
      ],
      completedActions: [],
      itemizedBill: [],
      billingStatus: 'pending_clearance',
      dischargeStages: [
        { id: 'doctor_signoff', label: 'Doctor Signoff', completed: false },
        { id: 'pharmacy_check', label: 'Pharmacy Check', completed: false },
        { id: 'insurance_preapproval', label: 'Insurance Pre-Approval', completed: false },
        { id: 'payment_cleared', label: 'Payment Cleared', completed: false },
        { id: 'going_home', label: 'Going Home', completed: false },
      ],
      dischargeType: 'regular',
      billType: 'provisional',
      dischargeNote: '',
    };
    const bed: Bed = {
      id: `${input.wardName}-${input.bedNumber.trim()}`,
      ward: input.wardName,
      bedNumber: input.bedNumber.trim(),
      occupancyStatus: 'occupied',
      dischargeReadiness: 0,
      patientId: patient.id,
      itemizedBill: [],
      billingStatus: patient.billingStatus,
      wardType: 'general',
      attendingPhysician: input.attendingPhysician,
      wardIssue: input.chiefComplaint,
    };
    set({ patients: [...state.patients, patient], beds: [...state.beds, bed] });
    syncApi(opsApi.createPatient(patient));
    syncApi(opsApi.createBed(bed));
  },

  assignPatientToIsolationRoom: (roomId, patientId, attendingPhysician) => {
    const state = get();
    const room = state.isolationRooms.find((item) => item.roomId === roomId);
    const patient = state.patients.find((item) => item.id === patientId);
    const isPressureNormal = room && (
      (room.airPressure === 'negative' && room.pressurePa < 0)
      || (room.airPressure === 'positive' && room.pressurePa > 0)
      || (room.airPressure === 'normal' && room.pressurePa === 0)
    );
    if (!room || !patient || !isPressureNormal
      || room.patientName !== 'Unoccupied'
      || room.patientId
      || room.sanitizationStatus !== 'clean'
      || room.airScrubbingMinutesRemaining > 0
      || room.hepaFilterHealth < 75
      || state.beds.some((bed) => bed.patientId === patientId)
      || state.isolationRooms.some((item) => item.patientId === patientId)) return;

    const roomUpdates = {
      patientId,
      patientName: patient.name,
      diagnosis: patient.currentDiagnosis || patient.chiefComplaint || patient.visitType,
      admissionDate: new Date().toISOString().slice(0, 10),
      attendingPhysician: attendingPhysician.trim(),
      vitalsSummary: 'Vitals pending bedside review',
      clinicalRisk: patient.status === 'triage' ? ('elevated' as const) : ('stable' as const),
    };

    set({
      isolationRooms: state.isolationRooms.map((item) => item.roomId === roomId
        ? { ...item, ...roomUpdates }
        : item),
      patients: state.patients.map((item) => item.id === patientId
        ? { ...item, department: `Isolation ${room.roomNumber}`, status: 'admitted' }
        : item),
    });

    syncApi(opsApi.updateIsolationRoom(roomId, roomUpdates));
    syncApi(opsApi.updatePatient(patientId, { department: `Isolation ${room.roomNumber}`, status: 'admitted' }));
  },

  addIsolationRoom: (input) => {
    const newRoom: IsolationRoom = { ...input, roomId: `ISO-R${Date.now()}` };
    set({ isolationRooms: [...get().isolationRooms, newRoom] });
    syncApi(opsApi.createIsolationRoom(newRoom));
  },

  addCampaign: (input) => {
    const newCampaign: Campaign = { ...input, id: `CAMP-${Date.now()}` };
    set({ campaigns: [...get().campaigns, newCampaign] });
    syncApi(opsApi.createCampaign(newCampaign));
  },

  addInsuranceClaim: (input) => {
    const newClaim: InsuranceClaim = { ...input, claimId: `CLM-${Date.now()}` };
    set({ insuranceClaims: [...get().insuranceClaims, newClaim] });
    syncApi(opsApi.createClaim(newClaim));
  },

  openPatientRecord: (patientId) => set({ selectedPatientRecordId: patientId }),

  togglePatientChecklist: (patientId, itemId, completed) => {
    const defaults = [
      { id: 'vitals', label: 'Vitals Stable', completed: false },
      { id: 'doctor', label: 'Doctor Clearance Signoff', completed: false },
      { id: 'pharmacy', label: 'Pharmacy Verification', completed: false },
      { id: 'tpa', label: 'TPA Pre-Auth', completed: false },
    ];
    set({
      patients: get().patients.map((patient) => {
        if (patient.id !== patientId) return patient;
        const checklist = patient.operationalChecklist ?? defaults;
        const wasCompleted = checklist.find((item) => item.id === itemId)?.completed;
        return {
          ...patient,
          operationalChecklist: checklist.map((item) => item.id === itemId ? { ...item, completed } : item),
          completedActions: completed && !wasCompleted
            ? [...(patient.completedActions ?? []), { description: `${checklist.find((item) => item.id === itemId)?.label ?? itemId} marked complete`, completedAt: new Date().toLocaleString() }]
            : patient.completedActions,
        };
      }),
    });
    const updated = get().patients.find((p) => p.id === patientId);
    if (updated) {
      syncApi(opsApi.updatePatient(patientId, {
        operationalChecklist: updated.operationalChecklist,
        completedActions: updated.completedActions,
      }));
    }
  },

  addPatientDocument: (patientId, documentName) => {
    set({
      patients: get().patients.map((patient) => patient.id === patientId
        ? { ...patient, documents: [...(patient.documents ?? []), documentName] }
        : patient),
    });
    const updated = get().patients.find((p) => p.id === patientId);
    if (updated) syncApi(opsApi.updatePatient(patientId, { documents: updated.documents }));
  },

  addPatientCharge: (patientId, item) => {
    set({
      patients: get().patients.map((patient) => patient.id === patientId
        ? { ...patient, itemizedBill: [...patient.itemizedBill, item] }
        : patient),
      beds: get().beds.map((bed) => bed.patientId === patientId
        ? { ...bed, itemizedBill: [...bed.itemizedBill, item] }
        : bed),
    });
    const updatedPatient = get().patients.find((p) => p.id === patientId);
    if (updatedPatient) syncApi(opsApi.updatePatient(patientId, { itemizedBill: updatedPatient.itemizedBill }));
    get().beds
      .filter((b) => b.patientId === patientId)
      .forEach((b) => syncApi(opsApi.updateBed(b.id, { itemizedBill: b.itemizedBill })));
  },

  updatePatientNotes: (patientId, notes) => {
    set({
      patients: get().patients.map((patient) => patient.id === patientId ? { ...patient, adminNotes: notes } : patient),
    });
    syncApi(opsApi.updatePatient(patientId, { adminNotes: notes }));
  },

  addPatientFeedback: (feedback) => {
    if (!feedback.issueDescription.trim()) return;
    const newFeedback: PatientFeedback = {
      ...feedback,
      id: `FB-${Date.now()}`,
      issueDescription: feedback.issueDescription.trim(),
      timestamp: new Date().toISOString(),
      status: 'open',
    };
    set((state) => ({
      patientFeedback: [newFeedback, ...state.patientFeedback],
    }));
    syncApi(opsApi.createFeedback(newFeedback));
  },

  updatePatientFeedbackStatus: (feedbackId, status) => {
    set((state) => ({
      patientFeedback: state.patientFeedback.map((feedback) =>
        feedback.id === feedbackId ? { ...feedback, status } : feedback,
      ),
    }));
    syncApi(opsApi.updateFeedback(feedbackId, { status }));
  },

  reassignPatientDoctor: (patientId, doctorName) => {
    const state = get();
    if (!state.physicianWorkloads.some((doctor) => doctor.doctorName === doctorName)) return;
    const beds = state.beds.map((bed) => bed.patientId === patientId
      ? { ...bed, attendingPhysician: doctorName }
      : bed);
    const updatedWorkloads = state.physicianWorkloads.map((doctor) => {
      const assignedBeds = beds.filter((bed) => bed.attendingPhysician === doctor.doctorName && bed.occupancyStatus !== 'available');
      const activePatientsCount = assignedBeds.length;
      const blockedPatientsCount = assignedBeds.filter((bed) => Boolean(bed.blockedByTaskId) || bed.dischargeReadiness >= 80).length;
      return {
        ...doctor,
        activePatientsCount,
        blockedPatientsCount,
        capacityStatus: activePatientsCount >= 4 ? ('overloaded' as const) : activePatientsCount === 0 ? ('available' as const) : ('balanced' as const),
      };
    });

    set({ beds, physicianWorkloads: updatedWorkloads });
    beds
      .filter((b) => b.patientId === patientId)
      .forEach((b) => syncApi(opsApi.updateBed(b.id, { attendingPhysician: doctorName })));
    updatedWorkloads.forEach((w) => syncApi(opsApi.saveWorkload(w.doctorId, w)));
  },

  saveDepartment: (department) => {
    const state = get();
    const normalizedName = department.name.trim();
    if (!normalizedName
      || state.departments.some((item) => item.id !== department.id && item.name.toLowerCase() === normalizedName.toLowerCase())
      || department.patients.some((assignment) => !assignment.patientId.trim() || !assignment.patientName.trim() || !assignment.wardName.trim() || !assignment.bedNumber.trim())
      || new Set(department.patients.map((assignment) => assignment.patientId.trim().toLowerCase())).size !== department.patients.length
      || department.patients.some((assignment) => state.beds.some((bed) =>
        bed.ward.toLowerCase() === assignment.wardName.trim().toLowerCase()
        && bed.bedNumber.toLowerCase() === assignment.bedNumber.trim().toLowerCase()
        && bed.patientId !== assignment.patientId.trim(),
      ))) return;

    let wards = [...state.wards];
    let patients = [...state.patients];
    let beds = [...state.beds];
    let physicianWorkloads = [...state.physicianWorkloads];
    const departmentDoctor = department.doctors[0]?.name || 'Unassigned';

    for (const assignment of department.patients) {
      const patientId = assignment.patientId.trim();
      const patientName = assignment.patientName.trim();
      const wardName = assignment.wardName.trim();
      const bedNumber = assignment.bedNumber.trim();
      if (!patientId || !patientName || !wardName || !bedNumber) continue;

      if (!wards.some((ward) => ward.name.toLowerCase() === wardName.toLowerCase())) {
        const newWard: Ward = {
          id: `WARD-${Date.now()}-${wards.length}`,
          name: wardName,
          floor: 1,
          totalRooms: 20,
          emergencyCapacityThreshold: 85,
        };
        wards.push(newWard);
        syncApi(opsApi.createWard(newWard));
      }

      const currentPatient = patients.find((patient) => patient.id === patientId);
      if (currentPatient) {
        patients = patients.map((patient) => patient.id === patientId
          ? { ...patient, name: patientName, department: normalizedName }
          : patient);
        syncApi(opsApi.updatePatient(patientId, { name: patientName, department: normalizedName }));
      } else {
        const createdPatient: Patient = {
          id: patientId,
          name: patientName,
          age: 0,
          department: normalizedName,
          visitType: normalizedName,
          status: 'admitted',
          waitingTimeMinutes: 0,
          itemizedBill: [],
          billingStatus: 'pending_clearance',
          dischargeStages: [
            { id: 'doctor_signoff', label: 'Doctor Signoff', completed: false },
            { id: 'pharmacy_check', label: 'Pharmacy Check', completed: false },
            { id: 'insurance_preapproval', label: 'Insurance Pre-Approval', completed: false },
            { id: 'payment_cleared', label: 'Payment Cleared', completed: false },
            { id: 'going_home', label: 'Going Home', completed: false },
          ],
          dischargeType: 'regular',
          billType: 'provisional',
          dischargeNote: '',
        };
        patients.push(createdPatient);
        syncApi(opsApi.createPatient(createdPatient));
      }

      const currentBed = beds.find((bed) => bed.patientId === patientId);
      const ward = wards.find((item) => item.name.toLowerCase() === wardName.toLowerCase());
      if (currentBed) {
        beds = beds.map((bed) => bed.patientId === patientId
          ? { ...bed, ward: wardName, bedNumber, attendingPhysician: departmentDoctor }
          : bed);
        syncApi(opsApi.updateBed(currentBed.id, { ward: wardName, bedNumber, attendingPhysician: departmentDoctor }));
      } else if (!beds.some((bed) => bed.ward.toLowerCase() === wardName.toLowerCase() && bed.bedNumber.toLowerCase() === bedNumber.toLowerCase())) {
        const createdBed: Bed = {
          id: `${ward?.id ?? 'WARD'}-${bedNumber}`,
          ward: wardName,
          bedNumber,
          occupancyStatus: 'occupied',
          dischargeReadiness: 0,
          patientId,
          itemizedBill: [],
          billingStatus: 'pending_clearance',
          wardType: 'general',
          attendingPhysician: departmentDoctor,
          wardIssue: normalizedName,
        };
        beds.push(createdBed);
        syncApi(opsApi.createBed(createdBed));
      }

      if (departmentDoctor !== 'Unassigned' && !physicianWorkloads.some((doctor) => doctor.doctorName === departmentDoctor)) {
        physicianWorkloads.push({
          doctorId: `DOC-${Date.now()}-${physicianWorkloads.length}`,
          doctorName: departmentDoctor,
          department: normalizedName,
          activePatientsCount: 0,
          blockedPatientsCount: 0,
          capacityStatus: 'available',
        });
      }
    }

    const savedDept = { ...department, name: normalizedName };
    const departments = state.departments.some((item) => item.id === department.id)
      ? state.departments.map((item) => item.id === department.id ? savedDept : item)
      : [...state.departments, savedDept];

    physicianWorkloads = physicianWorkloads.map((doctor) => {
      const assigned = beds.filter((bed) => bed.attendingPhysician === doctor.doctorName && bed.occupancyStatus !== 'available');
      const activePatientsCount = assigned.length;
      const blockedPatientsCount = assigned.filter((bed) => Boolean(bed.blockedByTaskId) || bed.dischargeReadiness >= 80).length;
      return {
        ...doctor,
        activePatientsCount,
        blockedPatientsCount,
        capacityStatus: activePatientsCount >= 4 ? 'overloaded' : activePatientsCount === 0 ? 'available' : 'balanced',
      };
    });

    set({ departments, wards, patients, beds, physicianWorkloads });
    syncApi(opsApi.saveDepartment(savedDept.id, savedDept));
    physicianWorkloads.forEach((w) => syncApi(opsApi.saveWorkload(w.doctorId, w)));
  },

  deleteDepartment: (departmentId) => {
    set((state) => ({
      departments: state.departments.filter((department) => department.id !== departmentId),
    }));
    syncApi(opsApi.deleteDepartment(departmentId));
  },

  removeDepartmentPatient: (departmentId, assignmentId) => {
    set((state) => ({
      departments: state.departments.map((department) => department.id === departmentId
        ? { ...department, patients: department.patients.filter((assignment) => assignment.id !== assignmentId) }
        : department),
    }));
    const updatedDept = get().departments.find((d) => d.id === departmentId);
    if (updatedDept) syncApi(opsApi.saveDepartment(departmentId, updatedDept));
  },

  setTimeOffset: (offset: TimeOffset) => {
    set({ activeTimeOffset: offset });
  },
}));