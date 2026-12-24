-- Pilihan "Mungkin / Masih ragu" sudah ada di form RSVP, tetapi belum dikenal database
ALTER TYPE "AttendanceStatus" ADD VALUE IF NOT EXISTS 'MAYBE';
