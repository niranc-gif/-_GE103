/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AttendanceStatus = 'present' | 'late' | 'absent' | 'leave';

export interface Student {
  id: string;      // Student ID / รหัสนักศึกษา
  name: string;    // Name / ชื่อ-นามสกุล
  note?: string;   // Extra notes / หมายเหตุ
}

export interface Session {
  id: string;      // Unique identifier (UUID or timestamp as string)
  number: number;  // Session order (ครั้งที่)
  date: string;    // Date in YYYY-MM-DD
  topic?: string;  // Topic of the lecture (หัวข้อบรรยาย)
  attendance: Record<string, AttendanceStatus>; // Map of student ID -> AttendanceStatus
}

export interface SystemStats {
  present: number;
  late: number;
  absent: number;
  leave: number;
  total: number;
  presentRate: number; // percentage
}
