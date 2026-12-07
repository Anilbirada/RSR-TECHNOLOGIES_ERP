# RSR Technologies — Administrator Guide

## 1. User & Staff Management
- Navigate to **Staff & Roles** (`StaffManagementModule`) to invite staff, assign departments/designations, and manage RBAC roles (`Super Admin`, `Admin`, `Sales Manager`, `Sales Executive`, `HR Manager`, `CAD Designer`, `Assembly Technician`, `Customer`).
- Only `Super Admin` and `Admin` should hold administrative privileges.

## 2. Production Data Hygiene
- Never run `npm run seed:demo` against the production database.
- Use `npm run migrate --prefix server` for schema updates only.
- Ensure every staff user who uses HR Attendance Check-In has a corresponding record in `employees`, and every `Customer` portal user is linked to a `customer_id`.
