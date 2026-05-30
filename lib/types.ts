export type UserRole = 'patient' | 'doctor' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  doctorName: string;
  specialization?: string;
  appointmentDate?: string;
  appointmentTime?: string;
  dateTime?: string;
  duration?: number;
  status: 'scheduled' | 'pending' | 'confirmed' | 'completed' | 'cancelled';
  reason?: string;
  notes?: string;
  location?: string;
  code?: string; // New field for appointment verification
  isVirtual?: boolean; // New field for virtual consultations / telehealth
  createdAt?: string;
  updatedAt?: string;
}

export interface Doctor {
  id: string;
  name: string;
  email: string;
  specialization: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  available?: boolean;
  licenseNumber?: string;
  rating?: number;
  officeLocation?: string;
  availableDays?: string[];
}

export interface ApiError {
  message: string;
  code?: string;
}

export interface Schedule {
  id: string;
  doctorId: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotDuration: number;
  maxPatientsPerDay: number;
  breakStartTime?: string;
  breakEndTime?: string;
}
