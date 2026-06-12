# UniSmart LMS – API Documentation

**Base URL:** `http://localhost:5000/api`  
**Version:** 1.0.0  
**Authentication:** Bearer JWT Token

---

## Authentication

All protected routes require: `Authorization: Bearer <jwt_token>`

### Request OTP
```
POST /api/auth/request-otp
```
**Body:**
```json
{ "email": "admin@university.edu", "role": "super_admin" }
```
**Response:**
```json
{
  "success": true,
  "message": "OTP sent to admin@university.edu",
  "expiresIn": 10,
  "otp": "123456"  // DEV MODE ONLY
}
```
> Roles: `super_admin` | `faculty`

---

### Verify OTP
```
POST /api/auth/verify-otp
```
**Body:**
```json
{ "email": "admin@university.edu", "otp": "123456", "role": "super_admin" }
```
**Response:**
```json
{
  "success": true,
  "token": "eyJhbGci...",
  "user": { "_id": "...", "email": "...", "name": "...", "role": "super_admin" }
}
```
> OTP expires in 10 min. Max 5 attempts before lock.

---

### Get Current User
```
GET /api/auth/me
```
🔒 Protected

---

## Students

### List Students
```
GET /api/students?page=1&limit=10&batch=Batch%202024&year=Year%201&search=John
```
🔒 Protected | Roles: `super_admin`, `faculty`

**Response:**
```json
{ "success": true, "students": [...], "total": 1284, "page": 1, "pages": 129 }
```

---

### Get Student
```
GET /api/students/:id
```
🔒 Protected | Roles: `super_admin`, `faculty`

---

### Create Student
```
POST /api/students
```
🔒 Protected | Role: `super_admin`

**Body:**
```json
{
  "studentId": "STU-001",
  "name": "John Doe",
  "email": "john@university.edu",
  "batch": "Batch 2024",
  "year": "Year 1",
  "department": "Computer Science"
}
```

---

### Update Student
```
PUT /api/students/:id
```
🔒 Protected | Role: `super_admin`

---

### Delete Student
```
DELETE /api/students/:id
```
🔒 Protected | Role: `super_admin`

---

### Bulk Upload Students (Excel)
```
POST /api/students/bulk-upload
Content-Type: multipart/form-data
```
🔒 Protected | Role: `super_admin`

**Form Field:** `file` — `.xlsx`, `.xls`, or `.csv`

**Required Excel Columns:** `studentId`, `name`, `email`  
**Optional:** `batch`, `year`, `department`, `phone`

**Response:**
```json
{
  "success": true,
  "enrolled": 45,
  "upserted": 38,
  "updated": 7,
  "errors": ["Row 5: Missing required fields"]
}
```

---

### Download Excel Template
```
GET /api/students/template
```
🔒 Protected | Role: `super_admin`  
Downloads `UniSmart_Student_Template.xlsx`

---

## Faculty

### List Faculty
```
GET /api/faculty?department=Computer%20Science&search=Dr.%20Smith&limit=20
```
🔒 Protected | Role: `super_admin`

---

### Get Faculty
```
GET /api/faculty/:id
```
🔒 Protected | Role: `super_admin`

---

### Create Faculty
```
POST /api/faculty
```
🔒 Protected | Role: `super_admin`

**Body:**
```json
{
  "email": "faculty@university.edu",
  "name": "Dr. Smith",
  "department": "Computer Science",
  "designation": "Associate Professor",
  "courses": ["CS101", "CS202"]
}
```

---

### Update Faculty
```
PUT /api/faculty/:id
```
🔒 Protected | Role: `super_admin`

---

### Delete Faculty
```
DELETE /api/faculty/:id
```
🔒 Protected | Role: `super_admin`

---

## Attendance

### Mark Attendance (Bulk)
```
POST /api/attendance
```
🔒 Protected | Roles: `faculty`, `super_admin`

**Body:**
```json
{
  "records": [
    { "studentId": "...", "date": "2024-10-24", "course": "CS101", "status": "Present", "remarks": "" },
    { "studentId": "...", "date": "2024-10-24", "course": "CS101", "status": "Absent", "remarks": "Medical leave" }
  ]
}
```
> Status values: `Present` | `Absent` | `Late`  
> Automatically recalculates `attendancePercentage` for each student.

---

### Get All Attendance (Admin)
```
GET /api/attendance?date=2024-10-24&course=CS101&studentId=...
```
🔒 Protected | Role: `super_admin`

---

### Get Faculty Attendance
```
GET /api/attendance/faculty?date=2024-10-24&course=CS101
```
🔒 Protected | Roles: `faculty`, `super_admin`  
Returns records marked by the authenticated faculty.

---

### Edit Attendance Record
```
PUT /api/attendance/:id
```
🔒 Protected | Roles: `faculty` (own records only), `super_admin`

**Body:**
```json
{ "status": "Late", "remarks": "Arrived 10 minutes late" }
```

---

### Get Student Attendance History
```
GET /api/attendance/student/:studentId
```
🔒 Protected | Roles: `faculty`, `super_admin`

---

### Export Attendance to Excel
```
GET /api/attendance/export?course=CS101&date=2024-10-24
```
🔒 Protected | Roles: `faculty`, `super_admin`  
Downloads `UniSmart_Attendance_CS101_2024-10-24.xlsx` with color-coded status cells.

---

## AI Analytics

### Get All Student Insights
```
GET /api/ai/insights
```
🔒 Protected

**Response:**
```json
{
  "success": true,
  "summary": {
    "total": 1284,
    "lowRisk": 982,
    "mediumRisk": 224,
    "highRisk": 78,
    "avgAttendance": "92.4"
  },
  "students": [
    {
      "_id": "...",
      "name": "John Doe",
      "attendancePercentage": 95,
      "riskLevel": "Low",
      "recommendation": "Continue current engagement..."
    }
  ]
}
```

---

### Get Student Risk Analysis
```
GET /api/ai/insights/student/:studentId
```
🔒 Protected

**Response:**
```json
{
  "riskLevel": "Medium",
  "recommendation": "Schedule a one-on-one advising session...",
  "insights": [
    { "type": "warning", "title": "Declining Trend", "desc": "..." }
  ],
  "attendancePercentage": 72,
  "recentAttendancePercentage": 61
}
```

---

### Dashboard Stats
```
GET /api/ai/dashboard-stats
```
🔒 Protected

**Response:**
```json
{
  "totalStudents": 1284,
  "activeFaculty": 48,
  "atRisk": 302,
  "avgAttendance": "92.4",
  "lowRisk": 982,
  "mediumRisk": 224,
  "highRisk": 78
}
```

---

## Risk Classification

| Risk Level | Attendance | Color |
|---|---|---|
| **Low Risk** | ≥ 80% | 🟢 Green |
| **Medium Risk** | 60–79% | 🟣 Purple |
| **High Risk** | < 60% | 🔴 Red |

---

## Error Responses

All errors return:
```json
{ "success": false, "message": "Description of the error" }
```

| Status | Meaning |
|---|---|
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized (missing/invalid/expired token) |
| 403 | Forbidden (wrong role) |
| 404 | Resource not found |
| 429 | Too Many OTP Attempts |
| 500 | Internal Server Error |
