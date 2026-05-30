'use client'

import { User, Appointment, Doctor, Schedule } from './types'

// Mock Users
export const initialMockUsers: Record<string, any> = {
  patient1: {
    id: 'p1',
    email: 'patient@example.com',
    name: 'Jean Dupont',
    role: 'patient',
    phone: '06 12 34 56 78',
    dateOfBirth: '1990-05-15',
    address: '123 Rue de la Paix, Paris',
    token: 'mock-patient-token-123'
  },
  doctor1: {
    id: 'd1',
    email: 'doctor@example.com',
    name: 'Dr. Marie Laurent',
    role: 'doctor',
    phone: '06 98 76 54 32',
    specialization: 'Cardiologue',
    licenseNumber: 'FR-2023-001',
    token: 'mock-doctor-token-456'
  },
  admin1: {
    id: 'a1',
    email: 'admin@example.com',
    name: 'Admin System',
    role: 'admin',
    phone: '06 11 22 33 44',
    token: 'mock-admin-token-789'
  }
}

// Mock Doctors
export const initialMockDoctors: Doctor[] = [
  {
    id: 'd1',
    name: 'Dr. Marie Laurent',
    specialization: 'Cardiologue',
    phone: '06 98 76 54 32',
    email: 'doctor@example.com',
    licenseNumber: 'FR-2023-001',
    rating: 4.8,
    bio: 'Spécialiste en cardiologie avec 15 ans d\'expérience',
    officeLocation: 'Clinique Saint-Louis, Paris',
    availableDays: ['Lundi', 'Mardi', 'Mercredi', 'Vendredi']
  },
  {
    id: 'd2',
    name: 'Dr. Pierre Moreau',
    specialization: 'Dermatologue',
    phone: '06 55 44 33 22',
    email: 'pierre.moreau@example.com',
    licenseNumber: 'FR-2023-002',
    rating: 4.6,
    bio: 'Expert en dermatologie et traitement des allergies cutanées',
    officeLocation: 'Cabinet Médical Centre, Paris',
    availableDays: ['Lundi', 'Mercredi', 'Jeudi', 'Samedi']
  },
  {
    id: 'd3',
    name: 'Dr. Sophie Richard',
    specialization: 'Médecin Généraliste',
    phone: '06 77 88 99 00',
    email: 'sophie.richard@example.com',
    licenseNumber: 'FR-2023-003',
    rating: 4.9,
    bio: 'Généraliste bienveillante avec focus sur la prévention',
    officeLocation: 'Cabinet Médical Montmartre, Paris',
    availableDays: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi']
  }
]

// Mock Appointments
export const initialMockAppointments: Appointment[] = [
  {
    id: 'apt1',
    patientId: 'p1',
    doctorId: 'd1',
    doctorName: 'Dr. Marie Laurent',
    appointmentDate: '2026-05-15',
    appointmentTime: '10:30',
    reason: 'Consultation cardiaque',
    status: 'confirmed',
    notes: 'Apporter les derniers résultats d\'ECG',
    location: 'Clinique Saint-Louis, Paris',
    code: 'APT-1234'
  },
  {
    id: 'apt2',
    patientId: 'p1',
    doctorId: 'd2',
    doctorName: 'Dr. Pierre Moreau',
    appointmentDate: '2026-05-20',
    appointmentTime: '14:00',
    reason: 'Consultation dermatologique',
    status: 'pending',
    notes: 'Problème de peau depuis 2 semaines',
    location: 'Cabinet Médical Centre, Paris',
    code: 'APT-5678'
  },
  {
    id: 'apt3',
    patientId: 'p1',
    doctorId: 'd3',
    doctorName: 'Dr. Sophie Richard',
    appointmentDate: '2026-05-10',
    appointmentTime: '09:00',
    reason: 'Bilan de santé annuel',
    status: 'completed',
    notes: 'Tous les examens effectués',
    location: 'Cabinet Médical Montmartre, Paris',
    code: 'APT-9012'
  }
]

// Mock Schedules
export const initialMockSchedules: Schedule[] = [
  {
    id: 'sch1',
    doctorId: 'd1',
    dayOfWeek: 'Lundi',
    startTime: '08:00',
    endTime: '18:00',
    slotDuration: 30,
    maxPatientsPerDay: 12,
    breakStartTime: '12:00',
    breakEndTime: '13:00'
  },
  {
    id: 'sch2',
    doctorId: 'd1',
    dayOfWeek: 'Mardi',
    startTime: '08:00',
    endTime: '18:00',
    slotDuration: 30,
    maxPatientsPerDay: 12,
    breakStartTime: '12:00',
    breakEndTime: '13:00'
  },
  {
    id: 'sch3',
    doctorId: 'd2',
    dayOfWeek: 'Lundi',
    startTime: '10:00',
    endTime: '17:00',
    slotDuration: 45,
    maxPatientsPerDay: 8,
    breakStartTime: '12:30',
    breakEndTime: '13:30'
  },
  {
    id: 'sch4',
    doctorId: 'd3',
    dayOfWeek: 'Mercredi',
    startTime: '08:00',
    endTime: '19:00',
    slotDuration: 20,
    maxPatientsPerDay: 20,
    breakStartTime: '12:00',
    breakEndTime: '13:00'
  }
]

// Mock Admin Statistics
export const initialMockAdminStats = {
  totalPatients: 342,
  totalDoctors: 18,
  totalAppointments: 1205,
  completedAppointments: 1087,
  pendingAppointments: 89,
  cancelledAppointments: 29,
  totalRevenue: 125400,
  monthlyGrowth: 12.5,
  appointmentsByStatus: {
    completed: 1087,
    pending: 89,
    cancelled: 29
  },
  appointmentsByDoctorSpecialty: {
    'Cardiologue': 250,
    'Dermatologue': 180,
    'Médecin Généraliste': 320,
    'Orthopédiste': 200,
    'Pédiatre': 255
  },
  topDoctors: [
    { name: 'Dr. Sophie Richard', appointments: 142, rating: 4.9 },
    { name: 'Dr. Marie Laurent', appointments: 138, rating: 4.8 },
    { name: 'Dr. Pierre Moreau', appointments: 125, rating: 4.6 }
  ]
}

// Local Storage Helper
const getStorageData = <T>(key: string, initialData: T): T => {
  if (typeof window === 'undefined') return initialData;
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : initialData;
};

const setStorageData = (key: string, data: any) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
  }
};

// State accessors
export const getMockUsers = () => getStorageData('mockUsers', initialMockUsers);
export const getMockDoctors = () => getStorageData('mockDoctors', initialMockDoctors);
export const getMockAppointments = () => getStorageData('mockAppointments', initialMockAppointments);
export const getMockSchedules = () => getStorageData('mockSchedules', initialMockSchedules);
export const getMockAdminStats = () => getStorageData('mockAdminStats', initialMockAdminStats);

const setMockAppointments = (data: Appointment[]) => setStorageData('mockAppointments', data);

// Fonction pour simuler une latence réseau
export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Mock login
export const mockLogin = async (email: string, password: string) => {
  await delay(500) // Simule la latence réseau
  
  const users = getMockUsers();
  const user = Object.values(users).find(u => u.email === email)
  
  if (!user) {
    throw new Error('Email ou mot de passe incorrect')
  }
  
  const expectedPassword = user.password || 'password';
  if (password !== expectedPassword) {
    throw new Error('Email ou mot de passe incorrect')
  }
  
  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    token: user.token
  }
}

// Mock register
export const mockRegister = async (data: { email: string; name: string; password?: string; phone?: string; dateOfBirth?: string; address?: string }) => {
  await delay(600) // Simule la latence réseau
  
  const users = getMockUsers();
  const existingUser = Object.values(users).find(u => u.email === data.email)
  
  if (existingUser) {
    throw new Error('Cet email est déjà associé à un compte')
  }
  
  const id = `p-${Date.now()}`
  const token = `mock-patient-token-${Date.now()}`
  
  const newUser = {
    id,
    email: data.email,
    name: data.name,
    role: 'patient',
    phone: data.phone || '',
    dateOfBirth: data.dateOfBirth || '',
    address: data.address || '',
    password: data.password || 'password',
    token
  }
  
  users[id] = newUser
  setStorageData('mockUsers', users)
  
  return {
    user: {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role
    },
    token: newUser.token
  }
}

// Mock get current user
export const mockGetCurrentUser = async (token: string) => {
  await delay(300)
  
  const users = getMockUsers();
  const user = Object.values(users).find(u => u.token === token)
  
  if (!user) {
    throw new Error('Invalid token')
  }
  
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    phone: user.phone
  }
}

// Mock get appointments for patient
export const mockGetAppointments = async (userId: string) => {
  await delay(600)
  const appointments = getMockAppointments();
  return appointments.filter(apt => apt.patientId === userId)
}

// Mock get appointments for doctor (for availability check)
export const mockGetDoctorAppointments = async (doctorId: string) => {
  await delay(400)
  const appointments = getMockAppointments();
  return appointments.filter(apt => apt.doctorId === doctorId && apt.status !== 'cancelled')
}

// Mock get all doctors
export const mockGetDoctors = async () => {
  await delay(400)
  return getMockDoctors();
}

// Mock get doctor by ID
export const mockGetDoctor = async (doctorId: string) => {
  await delay(300)
  const doctors = getMockDoctors();
  const doctor = doctors.find(d => d.id === doctorId)
  if (!doctor) {
    throw new Error('Doctor not found')
  }
  return doctor
}

// Mock get schedules
export const mockGetSchedules = async (doctorId?: string) => {
  await delay(400)
  const schedules = getMockSchedules();
  if (doctorId) {
    return schedules.filter(s => s.doctorId === doctorId)
  }
  return schedules
}

// Mock create appointment
export const mockCreateAppointment = async (data: any) => {
  await delay(700)
  
  const doctors = getMockDoctors();
  const newAppointment: Appointment = {
    id: `apt-${Date.now()}`,
    patientId: data.patientId,
    doctorId: data.doctorId,
    doctorName: doctors.find(d => d.id === data.doctorId)?.name || 'Unknown Doctor',
    appointmentDate: data.appointmentDate,
    appointmentTime: data.appointmentTime,
    reason: data.reason,
    status: 'confirmed', // Assuming auto-confirm for demo
    notes: data.notes || '',
    location: data.isVirtual ? 'Téléconsultation Vidéo Sécurisée' : (doctors.find(d => d.id === data.doctorId)?.officeLocation || ''),
    code: 'APT-' + Math.random().toString().substring(2, 6).toUpperCase(),
    isVirtual: !!data.isVirtual
  }
  
  const appointments = getMockAppointments();
  appointments.push(newAppointment);
  setMockAppointments(appointments);
  
  return newAppointment
}

// Mock update appointment
export const mockUpdateAppointment = async (id: string, data: any) => {
  await delay(500)
  
  const appointments = getMockAppointments();
  const appointmentIndex = appointments.findIndex(apt => apt.id === id)
  
  if (appointmentIndex === -1) {
    throw new Error('Appointment not found')
  }
  
  appointments[appointmentIndex] = { ...appointments[appointmentIndex], ...data }
  setMockAppointments(appointments);
  
  return appointments[appointmentIndex]
}

// Mock cancel appointment
export const mockCancelAppointment = async (id: string) => {
  await delay(500)
  
  const appointments = getMockAppointments();
  const appointment = appointments.find(apt => apt.id === id)
  
  if (!appointment) {
    throw new Error('Appointment not found')
  }
  
  appointment.status = 'cancelled'
  setMockAppointments(appointments);
  
  return appointment
}

// Mock get admin stats
export const mockGetAdminStats = async () => {
  await delay(800)
  return getMockAdminStats();
}

// Mock verify appointment code
export const mockVerifyAppointmentCode = async (code: string) => {
  await delay(600)
  const appointments = getMockAppointments();
  const appointment = appointments.find(apt => apt.code === code)
  
  if (!appointment) {
    throw new Error('Invalid appointment code')
  }
  
  if (appointment.status === 'completed' || appointment.status === 'cancelled') {
    throw new Error('This appointment code has expired or is invalid')
  }
  
  return appointment
}

// Mock save (create or update) a schedule slot
export const mockSaveSchedule = async (data: Partial<Schedule> & { doctorId: string }) => {
  await delay(400)
  const schedules = getMockSchedules()

  if (data.id) {
    const idx = schedules.findIndex(s => s.id === data.id)
    if (idx !== -1) schedules[idx] = { ...schedules[idx], ...data } as Schedule
  } else {
    const newSchedule: Schedule = {
      id: `sch-${Date.now()}`,
      doctorId: data.doctorId,
      dayOfWeek: data.dayOfWeek || 'Lundi',
      startTime: data.startTime || '08:00',
      endTime: data.endTime || '18:00',
      slotDuration: data.slotDuration || 30,
      maxPatientsPerDay: data.maxPatientsPerDay || 12,
      breakStartTime: data.breakStartTime || '12:00',
      breakEndTime: data.breakEndTime || '13:00',
    }
    schedules.push(newSchedule)
  }
  setStorageData('mockSchedules', schedules)

  // Sync doctor availableDays
  const doctors = getMockDoctors()
  const docIdx = doctors.findIndex(d => d.id === data.doctorId)
  if (docIdx !== -1) {
    doctors[docIdx].availableDays = [...new Set(
      schedules.filter(s => s.doctorId === data.doctorId).map(s => s.dayOfWeek)
    )]
    setStorageData('mockDoctors', doctors)
  }
  return schedules
}

// Mock delete a schedule slot
export const mockDeleteSchedule = async (scheduleId: string, doctorId: string) => {
  await delay(300)
  let schedules = getMockSchedules()
  schedules = schedules.filter(s => s.id !== scheduleId)
  setStorageData('mockSchedules', schedules)

  const doctors = getMockDoctors()
  const docIdx = doctors.findIndex(d => d.id === doctorId)
  if (docIdx !== -1) {
    doctors[docIdx].availableDays = [...new Set(
      schedules.filter(s => s.doctorId === doctorId).map(s => s.dayOfWeek)
    )]
    setStorageData('mockDoctors', doctors)
  }
  return schedules
}
