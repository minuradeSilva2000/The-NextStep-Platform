# CV API Documentation

## Overview

This document describes all CV related APIs exposed by the backend.

- Base URL: `/api/cv`
- Module mount: `app.use('/api/cv', cvRouter)`
- Auth: Required for all endpoints
- Role: `student` only (RBAC enforced)
- Content-Type: `application/json`

## Auth Header

Send this header for every request:

```http
Authorization: Bearer <access_token>
```

If missing or invalid:

```json
{
  "success": false,
  "message": "No token provided"
}
```

or

```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

If logged in as a non-student role:

```json
{
  "success": false,
  "message": "Forbidden: insufficient permissions"
}
```

## Response Envelope

Most successful responses follow this wrapper:

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

Validation errors can come in 2 formats:

1. Route-level Zod middleware (used in create/update CV root endpoints):

```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "title",
      "message": "String must contain at least 1 character(s)"
    }
  ]
}
```

2. Controller-level Zod parse (used in section create/update):

```json
{
  "success": false,
  "message": "At least one field is required"
}
```

## Enums and Route Params

### CV Template

Allowed values:

- `classic`
- `modern`
- `minimal`
- `executive`
- `creative`

### Section Param

`section` path param must be one of:

- `education`
- `experience`
- `skills`
- `projects`
- `certifications`

If invalid:

```json
{
  "success": false,
  "message": "Invalid CV section. Use education, experience, skills, projects, certifications."
}
```

---

## 1) Get My CVs

- Method: `GET`
- Endpoint: `/api/cv`
- Query params:
  - `page` (optional, default `1`)
  - `limit` (optional, default `20`, max `100`)

### Sample Request

```http
GET /api/cv?page=1&limit=10
Authorization: Bearer <access_token>
```

### Sample Response (200)

```json
{
  "success": true,
  "message": "CV list retrieved successfully",
  "data": {
    "data": [
      {
        "id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
        "student_id": "d2689f5e-c8df-4abb-a2d1-f5185a6e6407",
        "title": "Software Engineering CV",
        "template": "modern",
        "is_primary": true,
        "data": {
          "personal_info": {
            "full_name": "John Doe",
            "email": "john@student.com",
            "phone": "+94 77 123 4567",
            "location": "Colombo, Sri Lanka",
            "linkedin": "https://linkedin.com/in/johndoe"
          },
          "summary": "Final year software engineering student.",
          "education": [],
          "experience": [],
          "skills": [],
          "projects": [],
          "certifications": []
        },
        "pdf_url": "/uploads/cv-exports/software-engineering-cv-7dc8df31-1709999999999.pdf",
        "last_exported": "2026-03-10T08:45:00.000Z",
        "created_at": "2026-03-09T11:00:00.000Z",
        "updated_at": "2026-03-10T08:45:00.000Z"
      }
    ],
    "meta": {
      "total": 3,
      "page": 1,
      "limit": 10,
      "totalPages": 1,
      "hasNext": false,
      "hasPrev": false
    }
  }
}
```

---

## 2) Create CV

- Method: `POST`
- Endpoint: `/api/cv`
- Validation: `createCvSchema`

### Sample Request Body

```json
{
  "title": "Software Engineering CV",
  "template": "modern",
  "is_primary": true,
  "data": {
    "personal_info": {
      "full_name": "John Doe",
      "headline": "Undergraduate Software Engineer",
      "email": "john@student.com",
      "phone": "+94 77 123 4567",
      "location": "Colombo, Sri Lanka",
      "website": "https://johndoe.dev",
      "linkedin": "https://linkedin.com/in/johndoe",
      "github": "https://github.com/johndoe"
    },
    "summary": "Motivated software engineering student with internship experience.",
    "education": [
      {
        "institution": "University of Moratuwa",
        "degree": "BSc",
        "field_of_study": "Software Engineering",
        "start_date": "2022-01-01",
        "end_date": "2026-01-01",
        "gpa": 3.65,
        "description": "Dean list for 2 semesters",
        "order_index": 0
      }
    ],
    "experience": [
      {
        "company": "ABC Tech",
        "position": "Software Intern",
        "start_date": "2025-05-01",
        "end_date": "2025-10-01",
        "is_current": false,
        "description": "Built internal dashboard features",
        "order_index": 0
      }
    ],
    "skills": [
      {
        "name": "TypeScript",
        "level": "advanced",
        "category": "Programming"
      }
    ],
    "projects": [
      {
        "title": "Campus Job Portal",
        "description": "Job portal for students and employers",
        "technologies": ["Next.js", "Node.js", "PostgreSQL"],
        "url": "https://github.com/johndoe/campus-job-portal",
        "start_date": "2025-01-01",
        "end_date": "2025-03-30",
        "order_index": 0
      }
    ],
    "certifications": [
      {
        "name": "AWS Cloud Practitioner",
        "issuer": "Amazon",
        "issue_date": "2025-06-01",
        "expiry_date": "2028-06-01",
        "credential_id": "AWS-12345",
        "url": "https://example.com/cert/aws"
      }
    ]
  }
}
```

### Sample Response (201)

```json
{
  "success": true,
  "message": "CV created successfully",
  "data": {
    "id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
    "student_id": "d2689f5e-c8df-4abb-a2d1-f5185a6e6407",
    "title": "Software Engineering CV",
    "template": "modern",
    "is_primary": true,
    "pdf_url": null,
    "last_exported": null,
    "created_at": "2026-03-22T07:31:49.113Z",
    "updated_at": "2026-03-22T07:31:49.113Z",
    "data": {
      "personal_info": {
        "full_name": "John Doe",
        "headline": "Undergraduate Software Engineer",
        "email": "john@student.com",
        "phone": "+94 77 123 4567",
        "location": "Colombo, Sri Lanka",
        "website": "https://johndoe.dev",
        "linkedin": "https://linkedin.com/in/johndoe",
        "github": "https://github.com/johndoe"
      },
      "summary": "Motivated software engineering student with internship experience.",
      "education": [
        {
          "id": "041614b6-f042-4438-9bf8-e8f2ec5fce67",
          "cv_id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
          "institution": "University of Moratuwa",
          "degree": "BSc",
          "field_of_study": "Software Engineering",
          "start_date": "2022-01-01T00:00:00.000Z",
          "end_date": "2026-01-01T00:00:00.000Z",
          "gpa": "3.65",
          "description": "Dean list for 2 semesters",
          "order_index": 0
        }
      ],
      "experience": [
        {
          "id": "ea14166b-5418-47e2-a644-cc7716d43fb5",
          "cv_id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
          "company": "ABC Tech",
          "position": "Software Intern",
          "start_date": "2025-05-01T00:00:00.000Z",
          "end_date": "2025-10-01T00:00:00.000Z",
          "is_current": false,
          "description": "Built internal dashboard features",
          "order_index": 0
        }
      ],
      "skills": [
        {
          "id": "0fc71173-66c9-4ceb-9782-9f8d40d56b6c",
          "cv_id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
          "name": "TypeScript",
          "level": "advanced",
          "category": "Programming"
        }
      ],
      "projects": [
        {
          "id": "b75f9e54-67c9-4b62-9fca-cf59f6d32584",
          "cv_id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
          "title": "Campus Job Portal",
          "description": "Job portal for students and employers",
          "technologies": ["Next.js", "Node.js", "PostgreSQL"],
          "url": "https://github.com/johndoe/campus-job-portal",
          "start_date": "2025-01-01T00:00:00.000Z",
          "end_date": "2025-03-30T00:00:00.000Z",
          "order_index": 0
        }
      ],
      "certifications": [
        {
          "id": "ed4efbd8-b504-4cd5-9ce0-286f41a84f18",
          "cv_id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
          "name": "AWS Cloud Practitioner",
          "issuer": "Amazon",
          "issue_date": "2025-06-01T00:00:00.000Z",
          "expiry_date": "2028-06-01T00:00:00.000Z",
          "credential_id": "AWS-12345",
          "url": "https://example.com/cert/aws"
        }
      ]
    }
  }
}
```

---

## 3) Get CV by ID

- Method: `GET`
- Endpoint: `/api/cv/:id`

### Sample Request

```http
GET /api/cv/7dc8df31-9008-43cd-a0cc-a9314fb4cb29
Authorization: Bearer <access_token>
```

### Sample Response (200)

```json
{
  "success": true,
  "message": "CV retrieved successfully",
  "data": {
    "id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
    "student_id": "d2689f5e-c8df-4abb-a2d1-f5185a6e6407",
    "title": "Software Engineering CV",
    "template": "modern",
    "is_primary": true,
    "pdf_url": null,
    "last_exported": null,
    "created_at": "2026-03-22T07:31:49.113Z",
    "updated_at": "2026-03-22T07:31:49.113Z",
    "data": {
      "personal_info": {
        "full_name": "John Doe",
        "headline": "Undergraduate Software Engineer",
        "email": "john@student.com"
      },
      "summary": "Motivated software engineering student with internship experience.",
      "education": [
        {
          "id": "041614b6-f042-4438-9bf8-e8f2ec5fce67",
          "cv_id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
          "institution": "University of Moratuwa",
          "degree": "BSc",
          "field_of_study": "Software Engineering",
          "start_date": "2022-01-01T00:00:00.000Z",
          "end_date": "2026-01-01T00:00:00.000Z",
          "gpa": "3.65",
          "description": "Dean list for 2 semesters",
          "order_index": 0
        }
      ],
      "experience": [],
      "skills": [],
      "projects": [],
      "certifications": []
    }
  }
}
```

### Not Found (404)

```json
{
  "success": false,
  "message": "CV not found"
}
```

---

## 4) Update CV

- Method: `PUT`
- Endpoint: `/api/cv/:id`
- Validation: `updateCvSchema`
- Note: `data` object is required by schema.

### Sample Request Body

```json
{
  "title": "Software Engineer CV - Updated",
  "template": "executive",
  "data": {
    "personal_info": {
      "full_name": "John Doe",
      "headline": "Full Stack Developer"
    },
    "summary": "Focused on scalable web application development.",
    "education": [
      {
        "institution": "University of Moratuwa",
        "degree": "BSc",
        "field_of_study": "Software Engineering",
        "start_date": "2022-01-01",
        "end_date": "2026-01-01",
        "order_index": 0
      }
    ],
    "experience": [
      {
        "company": "ABC Tech",
        "position": "Associate Software Engineer",
        "start_date": "2026-01-15",
        "is_current": true,
        "description": "Building APIs and dashboards",
        "order_index": 0
      }
    ],
    "skills": [
      {
        "name": "Node.js",
        "level": "advanced",
        "category": "Backend"
      }
    ],
    "projects": [],
    "certifications": []
  }
}
```

### Sample Response (200)

```json
{
  "success": true,
  "message": "CV updated successfully",
  "data": {
    "id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
    "student_id": "d2689f5e-c8df-4abb-a2d1-f5185a6e6407",
    "title": "Software Engineer CV - Updated",
    "template": "executive",
    "is_primary": true,
    "data": {
      "personal_info": {
        "full_name": "John Doe",
        "headline": "Full Stack Developer"
      },
      "summary": "Focused on scalable web application development.",
      "education": [
        {
          "id": "8f87e836-6b87-4fe1-b2d4-a53e02dfcd2b",
          "cv_id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
          "institution": "University of Moratuwa",
          "degree": "BSc",
          "field_of_study": "Software Engineering",
          "start_date": "2022-01-01T00:00:00.000Z",
          "end_date": "2026-01-01T00:00:00.000Z",
          "gpa": null,
          "description": null,
          "order_index": 0
        }
      ],
      "experience": [
        {
          "id": "6fd9337d-8ad4-4894-b68d-74f6f9d7d9ce",
          "cv_id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
          "company": "ABC Tech",
          "position": "Associate Software Engineer",
          "start_date": "2026-01-15T00:00:00.000Z",
          "end_date": null,
          "is_current": true,
          "description": "Building APIs and dashboards",
          "order_index": 0
        }
      ],
      "skills": [
        {
          "id": "286f4b2a-c8eb-47dd-84c2-b29423e7f2e6",
          "cv_id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
          "name": "Node.js",
          "level": "advanced",
          "category": "Backend"
        }
      ],
      "projects": [],
      "certifications": []
    },
    "pdf_url": null,
    "last_exported": null,
    "created_at": "2026-03-22T07:31:49.113Z",
    "updated_at": "2026-03-22T08:12:20.017Z"
  }
}
```

---

## 5) Delete CV

- Method: `DELETE`
- Endpoint: `/api/cv/:id`

### Sample Request

```http
DELETE /api/cv/7dc8df31-9008-43cd-a0cc-a9314fb4cb29
Authorization: Bearer <access_token>
```

### Sample Response (200)

```json
{
  "success": true,
  "message": "CV deleted successfully",
  "data": {
    "id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29"
  }
}
```

---

## 6) Set Primary CV

- Method: `PATCH`
- Endpoint: `/api/cv/:id/primary`

### Sample Request

```http
PATCH /api/cv/7dc8df31-9008-43cd-a0cc-a9314fb4cb29/primary
Authorization: Bearer <access_token>
```

### Sample Response (200)

```json
{
  "success": true,
  "message": "Primary CV updated successfully",
  "data": {
    "id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
    "student_id": "d2689f5e-c8df-4abb-a2d1-f5185a6e6407",
    "title": "Software Engineer CV - Updated",
    "template": "executive",
    "is_primary": true,
    "data": {
      "personal_info": {},
      "summary": "",
      "education": [],
      "experience": [],
      "skills": [],
      "projects": [],
      "certifications": []
    },
    "created_at": "2026-03-22T07:31:49.113Z",
    "updated_at": "2026-03-22T08:15:00.000Z"
  }
}
```

---

## 7) Export CV as PDF

- Method: `POST`
- Endpoint: `/api/cv/:id/export`
- Effect: Generates a PDF file under server uploads folder and stores URL in `cvs.pdf_url`.

### Sample Request

```http
POST /api/cv/7dc8df31-9008-43cd-a0cc-a9314fb4cb29/export
Authorization: Bearer <access_token>
```

### Sample Response (200)

```json
{
  "success": true,
  "message": "CV exported successfully",
  "data": {
    "cv_id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
    "url": "/uploads/cv-exports/software-engineer-cv-updated-7dc8df31-9008-43cd-a0cc-a9314fb4cb29-1711095312451.pdf",
    "last_exported": "2026-03-22T08:16:01.000Z"
  }
}
```

---

## 8) Get CV Section Items

- Method: `GET`
- Endpoint: `/api/cv/:id/sections/:section`

### Sample Request

```http
GET /api/cv/7dc8df31-9008-43cd-a0cc-a9314fb4cb29/sections/education
Authorization: Bearer <access_token>
```

### Sample Response (200)

```json
{
  "success": true,
  "message": "education entries retrieved successfully",
  "data": [
    {
      "id": "8f87e836-6b87-4fe1-b2d4-a53e02dfcd2b",
      "cv_id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
      "institution": "University of Moratuwa",
      "degree": "BSc",
      "field_of_study": "Software Engineering",
      "start_date": "2022-01-01T00:00:00.000Z",
      "end_date": "2026-01-01T00:00:00.000Z",
      "gpa": "3.65",
      "description": "Dean list for 2 semesters",
      "order_index": 0
    }
  ]
}
```

---

## 9) Create CV Section Item

- Method: `POST`
- Endpoint: `/api/cv/:id/sections/:section`
- Validation: Section-specific Zod parsing in controller

### Section Request Body Examples

#### `education`

```json
{
  "institution": "University of Moratuwa",
  "degree": "BSc",
  "field_of_study": "Software Engineering",
  "start_date": "2022-01-01",
  "end_date": "2026-01-01",
  "gpa": 3.65,
  "description": "Dean list for 2 semesters",
  "order_index": 0
}
```

#### `experience`

```json
{
  "company": "ABC Tech",
  "position": "Software Intern",
  "start_date": "2025-05-01",
  "end_date": "2025-10-01",
  "is_current": false,
  "description": "Worked on APIs",
  "order_index": 0
}
```

#### `skills`

```json
{
  "name": "TypeScript",
  "level": "advanced",
  "category": "Programming"
}
```

#### `projects`

```json
{
  "title": "Campus Job Portal",
  "description": "Job portal project",
  "technologies": ["Next.js", "Node.js", "PostgreSQL"],
  "url": "https://github.com/johndoe/campus-job-portal",
  "start_date": "2025-01-01",
  "end_date": "2025-03-30",
  "order_index": 0
}
```

#### `certifications`

```json
{
  "name": "AWS Cloud Practitioner",
  "issuer": "Amazon",
  "issue_date": "2025-06-01",
  "expiry_date": "2028-06-01",
  "credential_id": "AWS-12345",
  "url": "https://example.com/cert/aws"
}
```

### Sample Request

```http
POST /api/cv/7dc8df31-9008-43cd-a0cc-a9314fb4cb29/sections/skills
Authorization: Bearer <access_token>
Content-Type: application/json
```

Body:

```json
{
  "name": "TypeScript",
  "level": "advanced",
  "category": "Programming"
}
```

### Sample Response (201)

```json
{
  "success": true,
  "message": "skills entry created successfully",
  "data": {
    "id": "286f4b2a-c8eb-47dd-84c2-b29423e7f2e6",
    "cv_id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
    "name": "TypeScript",
    "level": "advanced",
    "category": "Programming"
  }
}
```

---

## 10) Update CV Section Item

- Method: `PUT`
- Endpoint: `/api/cv/:id/sections/:section/:sectionId`
- Validation: At least one field required

### Sample Request

```http
PUT /api/cv/7dc8df31-9008-43cd-a0cc-a9314fb4cb29/sections/experience/6fd9337d-8ad4-4894-b68d-74f6f9d7d9ce
Authorization: Bearer <access_token>
Content-Type: application/json
```

Body:

```json
{
  "position": "Associate Software Engineer",
  "is_current": true,
  "end_date": ""
}
```

### Sample Response (200)

```json
{
  "success": true,
  "message": "experience entry updated successfully",
  "data": {
    "id": "6fd9337d-8ad4-4894-b68d-74f6f9d7d9ce",
    "cv_id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
    "company": "ABC Tech",
    "position": "Associate Software Engineer",
    "start_date": "2026-01-15T00:00:00.000Z",
    "end_date": null,
    "is_current": true,
    "description": "Building APIs and dashboards",
    "order_index": 0
  }
}
```

---

## 11) Delete CV Section Item

- Method: `DELETE`
- Endpoint: `/api/cv/:id/sections/:section/:sectionId`

### Sample Request

```http
DELETE /api/cv/7dc8df31-9008-43cd-a0cc-a9314fb4cb29/sections/skills/286f4b2a-c8eb-47dd-84c2-b29423e7f2e6
Authorization: Bearer <access_token>
```

### Sample Response (200)

```json
{
  "success": true,
  "message": "skills entry deleted successfully",
  "data": {
    "id": "286f4b2a-c8eb-47dd-84c2-b29423e7f2e6",
    "cv_id": "7dc8df31-9008-43cd-a0cc-a9314fb4cb29",
    "name": "TypeScript",
    "level": "advanced",
    "category": "Programming"
  }
}
```

---

## Common CV Errors

### 400 Bad Request

```json
{
  "success": false,
  "message": "Validation error"
}
```

```json
{
  "success": false,
  "message": "At least one field is required"
}
```

```json
{
  "success": false,
  "message": "Invalid CV section. Use education, experience, skills, projects, certifications."
}
```

### 401 Unauthorized

```json
{
  "success": false,
  "message": "No token provided"
}
```

### 403 Forbidden

```json
{
  "success": false,
  "message": "Forbidden: insufficient permissions"
}
```

### 404 Not Found

```json
{
  "success": false,
  "message": "CV not found"
}
```

```json
{
  "success": false,
  "message": "Section entry not found"
}
```

## Notes

- `PUT /api/cv/:id` replaces section tables from the supplied `data` object.
- Section create/update/delete endpoints also sync the `cvs.data` snapshot.
- Empty strings in section update payloads are normalized to `null`.
- PDF export files are served from `/uploads/cv-exports/*`.
