# Users API Documentation

This document covers all user-related endpoints defined in `apps/api/src/modules/users/users.routes.ts`.

## Base URL

- Local: `http://localhost:<PORT>`
- API prefix for these routes: `/api`

## Authentication and Authorization

Most endpoints require:

- Header: `Authorization: Bearer <access_token>`

Role-based restrictions are enforced by `rbacMiddleware`:

- Student profile endpoints: `student`
- Company profile endpoints: `company`
- Consultant profile endpoints: `consultant`
- Admin profile and user-management endpoints: `admin`

## Standard Response Format

### Success response

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

### Error response (common)

```json
{
  "success": false,
  "message": "..."
}
```

### Validation error response

```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "field_name",
      "message": "validation message"
    }
  ]
}
```

## Endpoints

## 1. Student Profile

### 1.1 Get student profile

- Method: `GET`
- Path: `/api/student/profile`
- Auth: `Bearer token`
- Role: `student`

Request body:

```json
{}
```

Sample success response:

```json
{
  "success": true,
  "message": "Student profile retrieved successfully",
  "data": {
    "id": "sp_001",
    "user_id": "user_student_001",
    "first_name": "Aisha",
    "last_name": "Rahman",
    "phone": "+8801700000000",
    "gender": "female",
    "date_of_birth": "2002-05-14",
    "avatar_url": "https://cdn.example.com/avatars/aisha.png",
    "bio": "Final year CSE student",
    "address": "House 10, Road 5",
    "city": "Dhaka",
    "country": "Bangladesh",
    "university": "University of Dhaka",
    "faculty": "Engineering",
    "degree": "BSc",
    "graduation_year": 2026,
    "gpa": 3.8,
    "skills": ["TypeScript", "Node.js"],
    "linkedin_url": "https://linkedin.com/in/aisha",
    "github_url": "https://github.com/aisha",
    "portfolio_url": "https://aisha.dev",
    "created_at": "2026-03-20T09:10:00.000Z",
    "updated_at": "2026-03-22T11:40:00.000Z"
  }
}
```

### 1.2 Update student profile

- Method: `PUT`
- Path: `/api/student/profile`
- Auth: `Bearer token`
- Role: `student`
- Content-Type: `application/json`

Sample request body:

```json
{
  "first_name": "Aisha",
  "last_name": "Rahman",
  "phone": "+8801700000000",
  "gender": "female",
  "date_of_birth": "2002-05-14",
  "avatar_url": "https://cdn.example.com/avatars/aisha-new.png",
  "bio": "Full-stack enthusiast",
  "address": "House 11, Road 8",
  "city": "Dhaka",
  "country": "Bangladesh",
  "university": "University of Dhaka",
  "faculty": "Engineering",
  "degree": "BSc",
  "graduation_year": 2026,
  "gpa": 3.9,
  "skills": ["TypeScript", "React", "PostgreSQL"],
  "linkedin_url": "https://linkedin.com/in/aisha",
  "github_url": "https://github.com/aisha",
  "portfolio_url": "https://aisha.dev"
}
```

Sample success response:

```json
{
  "success": true,
  "message": "Student profile updated successfully",
  "data": {
    "id": "sp_001",
    "user_id": "user_student_001",
    "first_name": "Aisha",
    "last_name": "Rahman",
    "phone": "+8801700000000",
    "gender": "female",
    "date_of_birth": "2002-05-14",
    "avatar_url": "https://cdn.example.com/avatars/aisha-new.png",
    "bio": "Full-stack enthusiast",
    "address": "House 11, Road 8",
    "city": "Dhaka",
    "country": "Bangladesh",
    "university": "University of Dhaka",
    "faculty": "Engineering",
    "degree": "BSc",
    "graduation_year": 2026,
    "gpa": 3.9,
    "skills": ["TypeScript", "React", "PostgreSQL"],
    "linkedin_url": "https://linkedin.com/in/aisha",
    "github_url": "https://github.com/aisha",
    "portfolio_url": "https://aisha.dev",
    "created_at": "2026-03-20T09:10:00.000Z",
    "updated_at": "2026-03-22T12:05:00.000Z"
  }
}
```

## 2. Company Profile

### 2.1 Get company profile

- Method: `GET`
- Path: `/api/company/profile`
- Auth: `Bearer token`
- Role: `company`

Request body:

```json
{}
```

Sample success response:

```json
{
  "success": true,
  "message": "Company profile retrieved successfully",
  "data": {
    "id": "cp_001",
    "user_id": "user_company_001",
    "company_name": "NextStep Labs",
    "logo_url": "https://cdn.example.com/logo.png",
    "website_url": "https://nextsteplabs.com",
    "industry": "Software",
    "company_size": "51-200",
    "founded_year": 2018,
    "description": "Career platform company",
    "address": "Road 2, Gulshan",
    "city": "Dhaka",
    "country": "Bangladesh",
    "phone": "+8801900000000",
    "registration_number": "REG-12345",
    "is_verified": false,
    "verified_at": null,
    "verified_by": null,
    "created_at": "2026-03-18T07:00:00.000Z",
    "updated_at": "2026-03-21T06:30:00.000Z"
  }
}
```

### 2.2 Update company profile

- Method: `PUT`
- Path: `/api/company/profile`
- Auth: `Bearer token`
- Role: `company`
- Content-Type: `application/json`

Sample request body:

```json
{
  "company_name": "NextStep Labs Ltd.",
  "logo_url": "https://cdn.example.com/logo-new.png",
  "website_url": "https://nextsteplabs.com",
  "industry": "Technology",
  "company_size": "201-500",
  "founded_year": 2017,
  "description": "Building career and hiring tools",
  "address": "Gulshan Avenue",
  "city": "Dhaka",
  "country": "Bangladesh",
  "phone": "+8801900000001",
  "registration_number": "REG-98765"
}
```

Sample success response:

```json
{
  "success": true,
  "message": "Company profile updated successfully",
  "data": {
    "id": "cp_001",
    "user_id": "user_company_001",
    "company_name": "NextStep Labs Ltd.",
    "logo_url": "https://cdn.example.com/logo-new.png",
    "website_url": "https://nextsteplabs.com",
    "industry": "Technology",
    "company_size": "201-500",
    "founded_year": 2017,
    "description": "Building career and hiring tools",
    "address": "Gulshan Avenue",
    "city": "Dhaka",
    "country": "Bangladesh",
    "phone": "+8801900000001",
    "registration_number": "REG-98765",
    "is_verified": false,
    "verified_at": null,
    "verified_by": null,
    "created_at": "2026-03-18T07:00:00.000Z",
    "updated_at": "2026-03-22T12:10:00.000Z"
  }
}
```

## 3. Consultant Profile

### 3.1 Get consultant profile

- Method: `GET`
- Path: `/api/consultant/profile`
- Auth: `Bearer token`
- Role: `consultant`

Request body:

```json
{}
```

Sample success response:

```json
{
  "success": true,
  "message": "Consultant profile retrieved successfully",
  "data": {
    "id": "conp_001",
    "user_id": "user_consultant_001",
    "first_name": "Nabila",
    "last_name": "Khan",
    "phone": "+8801800000000",
    "avatar_url": "https://cdn.example.com/consultants/nabila.png",
    "bio": "Career consultant",
    "specializations": ["CV Review", "Interview Coaching"],
    "qualifications": ["MSc HRM", "Career Coach Cert"],
    "years_experience": 7,
    "hourly_rate": 2500,
    "is_available": true,
    "avg_rating": 4.8,
    "total_sessions": 312,
    "linkedin_url": "https://linkedin.com/in/nabila",
    "created_at": "2026-03-10T06:00:00.000Z",
    "updated_at": "2026-03-22T10:00:00.000Z"
  }
}
```

### 3.2 Update consultant profile

- Method: `PUT`
- Path: `/api/consultant/profile`
- Auth: `Bearer token`
- Role: `consultant`
- Content-Type: `application/json`

Sample request body:

```json
{
  "first_name": "Nabila",
  "last_name": "Khan",
  "phone": "+8801800000001",
  "avatar_url": "https://cdn.example.com/consultants/nabila-new.png",
  "bio": "Senior career consultant",
  "specializations": ["CV Review", "LinkedIn Optimization"],
  "qualifications": ["MSc HRM", "ICF Coaching"],
  "years_experience": 8,
  "hourly_rate": 3000,
  "is_available": true,
  "linkedin_url": "https://linkedin.com/in/nabila"
}
```

Sample success response:

```json
{
  "success": true,
  "message": "Consultant profile updated successfully",
  "data": {
    "id": "conp_001",
    "user_id": "user_consultant_001",
    "first_name": "Nabila",
    "last_name": "Khan",
    "phone": "+8801800000001",
    "avatar_url": "https://cdn.example.com/consultants/nabila-new.png",
    "bio": "Senior career consultant",
    "specializations": ["CV Review", "LinkedIn Optimization"],
    "qualifications": ["MSc HRM", "ICF Coaching"],
    "years_experience": 8,
    "hourly_rate": 3000,
    "is_available": true,
    "avg_rating": 4.8,
    "total_sessions": 312,
    "linkedin_url": "https://linkedin.com/in/nabila",
    "created_at": "2026-03-10T06:00:00.000Z",
    "updated_at": "2026-03-22T12:20:00.000Z"
  }
}
```

## 4. Admin Profile

### 4.1 Get admin profile

- Method: `GET`
- Path: `/api/admin/profile`
- Auth: `Bearer token`
- Role: `admin`

Request body:

```json
{}
```

Sample success response:

```json
{
  "success": true,
  "message": "Admin profile retrieved successfully",
  "data": {
    "id": "ap_001",
    "user_id": "user_admin_001",
    "first_name": "Farhan",
    "last_name": "Islam",
    "department": "Operations",
    "phone": "+8801500000000",
    "avatar_url": "https://cdn.example.com/admins/farhan.png",
    "created_at": "2026-02-01T05:00:00.000Z",
    "updated_at": "2026-03-22T08:45:00.000Z"
  }
}
```

### 4.2 Update admin profile

- Method: `PUT`
- Path: `/api/admin/profile`
- Auth: `Bearer token`
- Role: `admin`
- Content-Type: `application/json`

Sample request body:

```json
{
  "first_name": "Farhan",
  "last_name": "Islam",
  "department": "Platform Operations",
  "phone": "+8801500000001",
  "avatar_url": "https://cdn.example.com/admins/farhan-new.png"
}
```

Sample success response:

```json
{
  "success": true,
  "message": "Admin profile updated successfully",
  "data": {
    "id": "ap_001",
    "user_id": "user_admin_001",
    "first_name": "Farhan",
    "last_name": "Islam",
    "department": "Platform Operations",
    "phone": "+8801500000001",
    "avatar_url": "https://cdn.example.com/admins/farhan-new.png",
    "created_at": "2026-02-01T05:00:00.000Z",
    "updated_at": "2026-03-22T12:25:00.000Z"
  }
}
```

## 5. Avatar Upload

### 5.1 Upload avatar file

- Method: `POST`
- Path: `/api/upload/avatar`
- Auth: `Bearer token`
- Role: Any authenticated user
- Content-Type: `multipart/form-data`
- Form field name: `avatar`
- Max file size: `10MB`
- Allowed MIME/extensions by middleware: `jpeg`, `jpg`, `png`, `gif`, `pdf`, `doc`, `docx`

Sample request body (multipart):

```text
avatar: <binary-file>
```

Sample success response:

```json
{
  "success": true,
  "message": "Avatar uploaded successfully",
  "data": {
    "url": "/uploads/1711111111111-123456789.png",
    "filename": "1711111111111-123456789.png"
  }
}
```

## 6. Admin User Management

### 6.1 Export users CSV

- Method: `GET`
- Path: `/api/admin/users/export`
- Auth: `Bearer token`
- Role: `admin`

Request body:

```json
{}
```

Sample response:

- Content-Type: `text/csv`
- Content-Disposition: `attachment; filename="users-export.csv"`

Sample CSV body:

```csv
id,email,role,status,email_verified,created_at,display_name
user_001,student1@example.com,student,active,true,2026-03-01T10:00:00.000Z,Aisha Rahman
user_002,company1@example.com,company,pending_verification,false,2026-03-05T11:00:00.000Z,NextStep Labs
```

### 6.2 List users

- Method: `GET`
- Path: `/api/admin/users`
- Auth: `Bearer token`
- Role: `admin`

Query params:

- `role` (optional): `student | company | consultant | admin`
- `status` (optional): `active | inactive | locked | archived | pending_verification`
- `search` (optional): text search on email/names/company
- `page` (optional, default `1`)
- `limit` (optional, default `20`, max `100`)

Request body:

```json
{}
```

Sample success response:

```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": {
    "data": [
      {
        "id": "user_001",
        "email": "student1@example.com",
        "role": "student",
        "status": "active",
        "email_verified": true,
        "last_login_at": "2026-03-22T09:20:00.000Z",
        "created_at": "2026-03-01T10:00:00.000Z",
        "display_name": "Aisha Rahman",
        "avatar_url": "https://cdn.example.com/avatars/aisha.png",
        "campus": "University of Dhaka",
        "is_verified": null
      },
      {
        "id": "user_002",
        "email": "company1@example.com",
        "role": "company",
        "status": "pending_verification",
        "email_verified": false,
        "last_login_at": null,
        "created_at": "2026-03-05T11:00:00.000Z",
        "display_name": "NextStep Labs",
        "avatar_url": "https://cdn.example.com/logo.png",
        "campus": null,
        "is_verified": false
      }
    ],
    "meta": {
      "total": 58,
      "page": 1,
      "limit": 20,
      "totalPages": 3,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

### 6.3 Get user detail

- Method: `GET`
- Path: `/api/admin/users/:id`
- Auth: `Bearer token`
- Role: `admin`

Request body:

```json
{}
```

Sample success response:

```json
{
  "success": true,
  "message": "User detail retrieved successfully",
  "data": {
    "id": "user_001",
    "email": "student1@example.com",
    "role": "student",
    "status": "active",
    "email_verified": true,
    "last_login_at": "2026-03-22T09:20:00.000Z",
    "created_at": "2026-03-01T10:00:00.000Z",
    "updated_at": "2026-03-22T09:25:00.000Z",
    "display_name": "Aisha Rahman",
    "avatar_url": "https://cdn.example.com/avatars/aisha.png",
    "campus": "University of Dhaka",
    "is_verified": null
  }
}
```

### 6.4 Activate user

- Method: `PATCH`
- Path: `/api/admin/users/:id/activate`
- Auth: `Bearer token`
- Role: `admin`

Sample request body:

```json
{}
```

Sample success response:

```json
{
  "success": true,
  "message": "User activated successfully",
  "data": {
    "id": "user_002",
    "email": "company1@example.com",
    "role": "company",
    "status": "active",
    "updated_at": "2026-03-22T12:40:00.000Z"
  }
}
```

### 6.5 Lock user

- Method: `PATCH`
- Path: `/api/admin/users/:id/lock`
- Auth: `Bearer token`
- Role: `admin`
- Content-Type: `application/json`

Sample request body:

```json
{
  "reason": "Multiple policy violations"
}
```

Sample success response:

```json
{
  "success": true,
  "message": "User locked successfully",
  "data": {
    "id": "user_003",
    "email": "user3@example.com",
    "role": "student",
    "status": "locked",
    "updated_at": "2026-03-22T12:45:00.000Z"
  }
}
```

### 6.6 Archive user

- Method: `PATCH`
- Path: `/api/admin/users/:id/archive`
- Auth: `Bearer token`
- Role: `admin`

Sample request body:

```json
{}
```

Sample success response:

```json
{
  "success": true,
  "message": "User archived successfully",
  "data": {
    "id": "user_004",
    "email": "user4@example.com",
    "role": "consultant",
    "status": "archived",
    "updated_at": "2026-03-22T12:50:00.000Z"
  }
}
```

## 7. Company Verification (Admin)

### 7.1 Get pending companies

- Method: `GET`
- Path: `/api/admin/companies/pending`
- Auth: `Bearer token`
- Role: `admin`

Query params:

- `page` (optional, default `1`)
- `limit` (optional, default `20`, max `100`)

Request body:

```json
{}
```

Sample success response:

```json
{
  "success": true,
  "message": "Pending companies retrieved successfully",
  "data": {
    "data": [
      {
        "id": "cp_010",
        "user_id": "user_company_010",
        "company_name": "Career Spark Ltd",
        "logo_url": "https://cdn.example.com/logos/career-spark.png",
        "website_url": "https://careerspark.com",
        "industry": "HR Tech",
        "company_size": "11-50",
        "registration_number": "REG-4444",
        "created_at": "2026-03-21T08:00:00.000Z",
        "updated_at": "2026-03-21T08:00:00.000Z",
        "is_verified": false,
        "email": "admin@careerspark.com",
        "status": "pending_verification"
      }
    ],
    "meta": {
      "total": 9,
      "page": 1,
      "limit": 20,
      "totalPages": 1,
      "hasNext": false,
      "hasPrev": false
    }
  }
}
```

### 7.2 Verify company

- Method: `PATCH`
- Path: `/api/admin/companies/:id/verify`
- Auth: `Bearer token`
- Role: `admin`

Sample request body:

```json
{}
```

Sample success response:

```json
{
  "success": true,
  "message": "Company verified successfully",
  "data": {
    "id": "cp_010",
    "user_id": "user_company_010",
    "company_name": "Career Spark Ltd",
    "logo_url": "https://cdn.example.com/logos/career-spark.png",
    "website_url": "https://careerspark.com",
    "industry": "HR Tech",
    "company_size": "11-50",
    "founded_year": 2020,
    "description": "Talent platform",
    "address": "Banani",
    "city": "Dhaka",
    "country": "Bangladesh",
    "phone": "+8801911111111",
    "registration_number": "REG-4444",
    "is_verified": true,
    "verified_at": "2026-03-22T12:55:00.000Z",
    "verified_by": "user_admin_001",
    "created_at": "2026-03-21T08:00:00.000Z",
    "updated_at": "2026-03-22T12:55:00.000Z"
  }
}
```

### 7.3 Reject company

- Method: `PATCH`
- Path: `/api/admin/companies/:id/reject`
- Auth: `Bearer token`
- Role: `admin`
- Content-Type: `application/json`

Sample request body:

```json
{
  "reason": "Registration documents are incomplete"
}
```

Sample success response:

```json
{
  "success": true,
  "message": "Company rejected successfully",
  "data": {
    "id": "cp_010",
    "rejected": true,
    "reason": "Registration documents are incomplete"
  }
}
```

## Common Error Examples

### Unauthorized (missing token)

```json
{
  "success": false,
  "message": "No token provided"
}
```

### Unauthorized (invalid token)

```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

### Forbidden (wrong role)

```json
{
  "success": false,
  "message": "Forbidden: insufficient permissions"
}
```

### Not found

```json
{
  "success": false,
  "message": "User not found"
}
```

### Upload validation error

```json
{
  "success": false,
  "message": "File too large. Maximum size is 10MB."
}
```

## Notes

- Empty string URL fields (`""`) are accepted by profile update validators and are stored as `null`.
- `GET /api/admin/users` and `GET /api/admin/companies/pending` return paginated data with a `meta` object.
- `GET /api/admin/users/export` returns CSV, not JSON.
