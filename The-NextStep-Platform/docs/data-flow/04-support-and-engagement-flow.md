# Support and Engagement Flow

This document covers the supporting feature flows outside the core hiring pipeline.

## Covered Areas

- appointments
- notifications
- notices
- complaints
- campaigns
- freelance
- CV
- payments

## Appointments Flow

### Frontend

- Service: [apps/web/src/services/appointments.service.ts](e:/3rd%20Year/The-NextStep-Platform/apps/web/src/services/appointments.service.ts)

### Backend

- Routes: [apps/api/src/modules/appointments/appointments.routes.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/modules/appointments/appointments.routes.ts)

### Flow

```mermaid
flowchart TD
    A[Student browses consultants] --> B[GET /api/consultants]
    B --> C[Consultant detail and availability]
    C --> D[POST /api/appointments]
    D --> E[Appointment created]
    E --> F[Consultant confirms or cancels]
    F --> G[PATCH /api/appointments/:id/confirm or cancel]
    G --> H[Student submits feedback]
```

## Notifications and Notices Flow

### Notifications

- Frontend service: [apps/web/src/services/notifications.service.ts](e:/3rd%20Year/The-NextStep-Platform/apps/web/src/services/notifications.service.ts)
- Backend routes: `GET /api/notifications`, `PATCH /api/notifications/read-all`, `PATCH /api/notifications/:id/read`, `GET /api/notifications/stream`

### Notices

- Backend routes live in `apps/api/src/modules/notices/notices.routes.ts`
- Notices are admin-authored announcements
- Notifications are user-level event messages

### Flow

```mermaid
sequenceDiagram
    participant UI as Dashboard Header
    participant FE as notifications.service.ts
    participant API as Notifications API

    UI->>FE: fetch unread and latest items
    FE->>API: GET /api/notifications
    API-->>FE: 200 OK
    FE-->>UI: render feed and badge count
    UI->>FE: mark item read
    FE->>API: PATCH /api/notifications/:id/read
    API-->>FE: 200 OK
```

## Complaints Flow

### Backend

- Routes: [apps/api/src/modules/complaints/routes.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/modules/complaints/routes.ts)

### Flow

```mermaid
flowchart TD
    A[User submits complaint] --> B[POST /api/complaints]
    B --> C[Complaint ID and tracking ID created]
    C --> D[User adds messages]
    D --> E[Admin views admin list]
    E --> F[Admin updates status or resolves]
    F --> G[User checks complaint by tracking ID]
```

## Campaigns Flow

### Backend

- Routes: [apps/api/src/modules/campaigns/campaigns.routes.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/modules/campaigns/campaigns.routes.ts)

### Flow

1. Admin creates a campaign.
2. Admin may add campaign items.
3. Users contribute against selected items.
4. Admin verifies contributions and reviews reports.

## Freelance Flow

### Backend

- Routes: [apps/api/src/modules/freelance/freelance.module.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/modules/freelance/freelance.module.ts)

### Flow

1. Company creates freelance project.
2. Student submits bid.
3. Company accepts or rejects bid.
4. Company creates agreement and milestones.
5. Student submits milestone work.
6. Company approves milestone.

## CV Flow

### Backend

- Routes: [apps/api/src/modules/cv/cv.routes.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/modules/cv/cv.routes.ts)

### Flow

1. Student creates CV.
2. Student updates sections such as education, experience, and skills.
3. Student marks one CV as primary.
4. Student exports CV for applications.

## Payments Flow

### Backend

- Routes: [apps/api/src/modules/payments/payments.module.ts](e:/3rd%20Year/The-NextStep-Platform/apps/api/src/modules/payments/payments.module.ts)

### Flow

1. Frontend initiates payment using a `paymentId` plus `gateway`.
2. Backend starts the payment flow with the payment provider.
3. Provider callback hits `/api/payments/webhook`.
4. Backend updates payment state.
5. Frontend lists payment records from `/api/payments`.

## Typical Status Codes by Feature

| Feature       | Read Success | Create Success | Update Success |              Common Errors |
| ------------- | -----------: | -------------: | -------------: | -------------------------: |
| Appointments  |        `200` |          `201` |          `200` | `400`, `401`, `403`, `404` |
| Notifications |        `200` |              - |          `200` |               `401`, `403` |
| Notices       |        `200` |          `201` |          `200` | `400`, `401`, `403`, `404` |
| Complaints    |        `200` |          `201` |          `200` | `400`, `401`, `403`, `404` |
| Campaigns     |        `200` |          `201` |          `200` | `400`, `401`, `403`, `404` |
| Freelance     |        `200` |          `201` |          `200` | `400`, `401`, `403`, `404` |
| CV            |        `200` |          `201` |          `200` | `400`, `401`, `403`, `404` |
| Payments      |        `200` |          `200` |          `200` | `400`, `401`, `403`, `500` |
