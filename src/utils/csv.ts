/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student, Session, AttendanceStatus } from '../types';

/**
 * Parses raw text input containing student records to extract list of Students.
 * Supports:
 * - CSV format (id,name)
 * - TSV format (id\tname)
 * - Space-separated (id name)
 * - Format with spaces or prefixes
 */
export function parseStudentInput(inputText: string): Student[] {
  if (!inputText || !inputText.trim()) return [];

  const lines = inputText.split(/\r?\n/);
  const students: Student[] = [];
  const seenIds = new Set<string>();

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Skip header lines if present
    if (
      trimmed.toLowerCase().startsWith('id,') ||
      trimmed.startsWith('รหัส') ||
      trimmed.toLowerCase().startsWith('studentid')
    ) {
      continue;
    }

    // Try splitting by comma, tab, or double+ spaces first
    let parts = trimmed.split(/,|\t| {2,}/);
    
    // If we only got 1 part, try splitting by first space
    if (parts.length < 2) {
      const firstSpaceIndex = trimmed.indexOf(' ');
      if (firstSpaceIndex !== -1) {
        parts = [
          trimmed.substring(0, firstSpaceIndex).trim(),
          trimmed.substring(firstSpaceIndex + 1).trim()
        ];
      }
    }

    if (parts.length >= 2) {
      let id = parts[0].trim().replace(/['"“”]/g, '');
      let name = parts[1].trim().replace(/['"“”]/g, '');
      
      // If there are more parts, join them as part of the name
      if (parts.length > 2 && parts[0].match(/^\d+$/)) {
        name = parts.slice(1).map(p => p.trim()).join(' ');
      }

      // Check if id looks like a number/รหัส (or let it pass but clean up)
      if (id && name) {
        if (!seenIds.has(id)) {
          seenIds.add(id);
          students.push({ id, name });
        }
      }
    } else {
      // If there is no clear separator, check if we can extract digit sequences for ID
      const match = trimmed.match(/^(\d+)\s+(.+)$/);
      if (match) {
        const id = match[1].trim();
        const name = match[2].trim();
        if (!seenIds.has(id)) {
          seenIds.add(id);
          students.push({ id, name });
        }
      }
    }
  }

  return students;
}

/**
 * Helper to translate english status to Thai value for final reports
 */
export function getStatusLabelThai(status: AttendanceStatus | undefined): string {
  switch (status) {
    case 'present': return 'มา';
    case 'late': return 'สาย';
    case 'absent': return 'ขาด';
    case 'leave': return 'ลา';
    default: return '-';
  }
}

/**
 * Generates CSV content from student roster and session records.
 * Uses UTF-8 is with BOM prefix so Thai layout opens perfectly in Excel.
 */
export function exportToCSV(students: Student[], sessions: Session[]): { fileName: string; content: Blob } {
  // Sorting sessions by session number to make columns ordered
  const sortedSessions = [...sessions].sort((a, b) => a.number - b.number);

  // Headers
  const headers = ['รหัสนักศึกษา', 'ชื่อ-นามสกุล'];
  
  // Add columns for each session
  for (const s of sortedSessions) {
    headers.push(`ครั้งที่ ${s.number} (${s.date})`);
  }
  
  // Add summary columns
  headers.push('มา (ครั้ง)', 'สาย (ครั้ง)', 'ขาด (ครั้ง)', 'ลา (ครั้ง)', 'คะแนนสะสม (คะแนน)', 'ร้อยละเข้าเรียน (%)');

  const rows: string[][] = [headers];

  for (const student of students) {
    const row: string[] = [student.id, student.name];
    let presentCount = 0;
    let lateCount = 0;
    let absentCount = 0;
    let leaveCount = 0;
    let checkedCount = 0;

    for (const session of sortedSessions) {
      const status = session.attendance[student.id];
      row.push(getStatusLabelThai(status));

      if (status) {
        checkedCount++;
        if (status === 'present') presentCount++;
        else if (status === 'late') lateCount++;
        else if (status === 'absent') absentCount++;
        else if (status === 'leave') leaveCount++;
      }
    }

    // Attendance rate formula: (Present + 0.5 * Late) / (Checked sessions - Leave) * 100
    // If Checked sessions is 0, then 0%
    // Let's count Late as 0.5 or 1 or simple percentage. Let's make a standard one:
    // (Present + Late) of total non-leave checked, or strictly present/total.
    // Let's do a reliable standard formula: (Come + Late) / Total checked sessions,
    // or (Present + 0.5 * Late) / (Total - Leave) * 100.
    // Let's do (Present + Late) / (Checked sessions - Leave) or simply Present/Total if no leaves.
    // Let's use: (Present + (Late * 0.5)) / (Checked count - Leave count) or simple counts
    const activeSessions = checkedCount - leaveCount;
    let rate = 0;
    if (activeSessions > 0) {
      // 100% for present, 50% for late, 0% for absent
      rate = Math.round(((presentCount + lateCount * 0.5) / activeSessions) * 100);
    } else if (checkedCount > 0 && leaveCount === checkedCount) {
      // All leaves
      rate = 100;
    }

    row.push(
      presentCount.toString(),
      lateCount.toString(),
      absentCount.toString(),
      leaveCount.toString(),
      presentCount.toString(), // คะแนนสะสม (คะแนน) - มาเรียน 1 ครั้ง = 1 คะแนน
      `${rate}%`
    );

    rows.push(row);
  }

  // Format array to CSV string, handling double quotes and escaping commas
  const csvString = rows
    .map(row => 
      row
        .map(val => {
          let cleaned = val || '';
          if (cleaned.includes(',') || cleaned.includes('"') || cleaned.includes('\n') || cleaned.includes('\r')) {
            cleaned = `"${cleaned.replace(/"/g, '""')}"`;
          }
          return cleaned;
        })
        .join(',')
    )
    .join('\r\n');

  // Excel BOM UTF-8 prefix is required for Thai language
  const BOM = new Uint8Array([0xEF, 0xBB, 0xBF]);
  const blob = new Blob([BOM, csvString], { type: 'text/csv;charset=utf-8;' });
  
  // Format current date readable
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const fileName = `ge103_attendance_report_${today}.csv`;

  return { fileName, content: blob };
}
