-- =============================================================================
-- NextStep Job Portal Management System
-- Full PostgreSQL Database Schema
-- Version: 1.0 | Date: 2026
-- =============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- ENUMS
-- =============================================================================

CREATE TYPE user_role AS ENUM ('student', 'company', 'consultant', 'admin');
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'locked', 'archived', 'pending_verification');
CREATE TYPE job_status AS ENUM ('draft', 'pending_approval', 'active', 'closed', 'rejected');
CREATE TYPE application_status AS ENUM ('submitted', 'quiz_pending', 'quiz_completed', 'shortlisted', 'interview', 'hired', 'rejected');
CREATE TYPE freelance_status AS ENUM ('open', 'in_progress', 'completed', 'cancelled', 'disputed');
CREATE TYPE milestone_status AS ENUM ('pending', 'in_progress', 'submitted', 'approved', 'rejected');
CREATE TYPE payment_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'refunded');
CREATE TYPE appointment_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled', 'no_show');
CREATE TYPE complaint_status AS ENUM ('open', 'assigned', 'in_progress', 'resolved', 'closed', 'escalated');
CREATE TYPE complaint_priority AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE notice_status AS ENUM ('draft', 'scheduled', 'published', 'archived');
CREATE TYPE notice_priority AS ENUM ('normal', 'important', 'urgent');
CREATE TYPE campaign_status AS ENUM ('draft', 'active', 'completed', 'cancelled');
CREATE TYPE question_type AS ENUM ('mcq', 'true_false', 'short_answer');
CREATE TYPE cv_template AS ENUM ('classic', 'modern', 'minimal', 'executive', 'creative');
CREATE TYPE gender AS ENUM ('male', 'female', 'other', 'prefer_not_to_say');

-- =============================================================================
-- MODULE 1: AUTHENTICATION & USER MANAGEMENT
-- =============================================================================

CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email           VARCHAR(255) UNIQUE NOT NULL,
    password_hash   TEXT NOT NULL,
    role            user_role NOT NULL,
    status          user_status NOT NULL DEFAULT 'pending_verification',
    email_verified  BOOLEAN DEFAULT FALSE,
    otp_code        VARCHAR(10),
    otp_expires_at  TIMESTAMPTZ,
    last_login_at   TIMESTAMPTZ,
    login_attempts  INT DEFAULT 0,
    locked_until    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE refresh_tokens (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token       TEXT UNIQUE NOT NULL,
    expires_at  TIMESTAMPTZ NOT NULL,
    revoked     BOOLEAN DEFAULT FALSE,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE audit_logs (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
    action      VARCHAR(100) NOT NULL,
    entity      VARCHAR(100),
    entity_id   UUID,
    old_value   JSONB,
    new_value   JSONB,
    ip_address  INET,
    user_agent  TEXT,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- MODULE 2: USER PROFILES
-- =============================================================================

CREATE TABLE student_profiles (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    first_name          VARCHAR(100) NOT NULL,
    last_name           VARCHAR(100) NOT NULL,
    phone               VARCHAR(20),
    gender              gender,
    date_of_birth       DATE,
    avatar_url          TEXT,
    bio                 TEXT,
    address             TEXT,
    city                VARCHAR(100),
    country             VARCHAR(100),
    university          VARCHAR(200),
    faculty             VARCHAR(200),
    degree              VARCHAR(100),
    graduation_year     INT,
    gpa                 DECIMAL(3,2),
    skills              TEXT[],
    linkedin_url        TEXT,
    github_url          TEXT,
    portfolio_url       TEXT,
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE company_profiles (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_name        VARCHAR(200) NOT NULL,
    logo_url            TEXT,
    website_url         TEXT,
    industry            VARCHAR(100),
    company_size        VARCHAR(50),
    founded_year        INT,
    description         TEXT,
    address             TEXT,
    city                VARCHAR(100),
    country             VARCHAR(100),
    phone               VARCHAR(20),
    registration_number VARCHAR(100),
    is_verified         BOOLEAN DEFAULT FALSE,
    verified_at         TIMESTAMPTZ,
    verified_by         UUID REFERENCES users(id),
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE consultant_profiles (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    first_name          VARCHAR(100) NOT NULL,
    last_name           VARCHAR(100) NOT NULL,
    phone               VARCHAR(20),
    avatar_url          TEXT,
    bio                 TEXT,
    specializations     TEXT[],
    qualifications      TEXT[],
    years_experience    INT,
    hourly_rate         DECIMAL(10,2),
    is_available        BOOLEAN DEFAULT TRUE,
    avg_rating          DECIMAL(3,2) DEFAULT 0,
    total_sessions      INT DEFAULT 0,
    linkedin_url        TEXT,
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE admin_profiles (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    first_name      VARCHAR(100) NOT NULL,
    last_name       VARCHAR(100) NOT NULL,
    department      VARCHAR(100),
    phone           VARCHAR(20),
    avatar_url      TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- MODULE 3: JOB VACANCY MANAGEMENT
-- =============================================================================

CREATE TABLE jobs (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id          UUID NOT NULL REFERENCES company_profiles(id) ON DELETE CASCADE,
    title               VARCHAR(200) NOT NULL,
    description         TEXT NOT NULL,
    requirements        TEXT,
    responsibilities    TEXT,
    job_type            VARCHAR(50),           -- full-time, part-time, internship, remote
    location            VARCHAR(200),
    salary_min          DECIMAL(12,2),
    salary_max          DECIMAL(12,2),
    currency            VARCHAR(10) DEFAULT 'USD',
    experience_level    VARCHAR(50),           -- entry, mid, senior
    skills_required     TEXT[],
    application_deadline DATE,
    positions_available INT DEFAULT 1,
    status              job_status DEFAULT 'draft',
    has_quiz            BOOLEAN DEFAULT FALSE,
    has_mock_exam       BOOLEAN DEFAULT FALSE,
    poster_url          TEXT,
    approved_by         UUID REFERENCES users(id),
    approved_at         TIMESTAMPTZ,
    rejection_reason    TEXT,
    views_count         INT DEFAULT 0,
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE job_categories (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name        VARCHAR(100) UNIQUE NOT NULL,
    slug        VARCHAR(100) UNIQUE NOT NULL,
    icon        VARCHAR(50),
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE job_category_mappings (
    job_id      UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES job_categories(id) ON DELETE CASCADE,
    PRIMARY KEY (job_id, category_id)
);

-- =============================================================================
-- MODULE 4: JOB APPLICATIONS
-- =============================================================================

CREATE TABLE applications (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id          UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    student_id      UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    cv_id           UUID,                                   -- FK added after cv table
    cover_letter    TEXT,
    status          application_status DEFAULT 'submitted',
    quiz_score      DECIMAL(5,2),
    exam_score      DECIMAL(5,2),
    exam_rank       INT,
    notes           TEXT,                                   -- company internal notes
    applied_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (job_id, student_id)
);

CREATE TABLE application_status_history (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id  UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    old_status      application_status,
    new_status      application_status NOT NULL,
    changed_by      UUID REFERENCES users(id),
    notes           TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- MODULE 5: QUIZ SYSTEM
-- =============================================================================

CREATE TABLE quizzes (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id              UUID UNIQUE NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    title               VARCHAR(200) NOT NULL,
    description         TEXT,
    time_limit_minutes  INT,
    passing_score       DECIMAL(5,2) DEFAULT 60.00,
    max_attempts        INT DEFAULT 1,
    is_active           BOOLEAN DEFAULT TRUE,
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE quiz_questions (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id         UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    question_text   TEXT NOT NULL,
    question_type   question_type NOT NULL,
    options         JSONB,                  -- [{text, is_correct}] for MCQ/TF
    correct_answer  TEXT,                   -- for short_answer
    points          DECIMAL(5,2) DEFAULT 1,
    order_index     INT NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE quiz_attempts (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id         UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    student_id      UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    application_id  UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    started_at      TIMESTAMPTZ DEFAULT NOW(),
    submitted_at    TIMESTAMPTZ,
    score           DECIMAL(5,2),
    total_points    DECIMAL(5,2),
    is_passed       BOOLEAN,
    answers         JSONB,                  -- [{question_id, answer, is_correct, points}]
    attempt_number  INT NOT NULL DEFAULT 1
);

-- =============================================================================
-- MODULE 6: MOCK EXAMINATIONS
-- =============================================================================

CREATE TABLE mock_exams (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id                  UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    title                   VARCHAR(200) NOT NULL,
    description             TEXT,
    instructions            TEXT,
    duration_minutes        INT NOT NULL,
    total_marks             INT NOT NULL,
    passing_marks           INT,
    shortlist_top_n         INT,            -- shortlist top N candidates
    shortlist_percentage    DECIMAL(5,2),   -- or top X%
    anti_cheat_enabled      BOOLEAN DEFAULT TRUE,
    full_screen_required    BOOLEAN DEFAULT TRUE,
    tab_switch_limit        INT DEFAULT 3,
    scheduled_at            TIMESTAMPTZ,
    starts_at               TIMESTAMPTZ,
    ends_at                 TIMESTAMPTZ,
    is_active               BOOLEAN DEFAULT FALSE,
    created_at              TIMESTAMPTZ DEFAULT NOW(),
    updated_at              TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE exam_questions (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id         UUID NOT NULL REFERENCES mock_exams(id) ON DELETE CASCADE,
    question_text   TEXT NOT NULL,
    question_type   question_type NOT NULL,
    options         JSONB,
    correct_answer  TEXT,
    marks           INT NOT NULL DEFAULT 1,
    order_index     INT NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE exam_attempts (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id             UUID NOT NULL REFERENCES mock_exams(id) ON DELETE CASCADE,
    student_id          UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    application_id      UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    started_at          TIMESTAMPTZ DEFAULT NOW(),
    submitted_at        TIMESTAMPTZ,
    score               DECIMAL(7,2),
    rank                INT,
    is_shortlisted      BOOLEAN DEFAULT FALSE,
    tab_switches        INT DEFAULT 0,
    is_disqualified     BOOLEAN DEFAULT FALSE,
    disqualify_reason   TEXT,
    answers             JSONB,
    created_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE exam_violations (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    attempt_id  UUID NOT NULL REFERENCES exam_attempts(id) ON DELETE CASCADE,
    type        VARCHAR(50) NOT NULL,   -- tab_switch, copy_paste, focus_loss
    occurred_at TIMESTAMPTZ DEFAULT NOW(),
    details     JSONB
);

-- =============================================================================
-- MODULE 7: FREELANCE HIRING & PAYMENTS
-- =============================================================================

CREATE TABLE freelance_projects (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id          UUID NOT NULL REFERENCES company_profiles(id) ON DELETE CASCADE,
    title               VARCHAR(200) NOT NULL,
    description         TEXT NOT NULL,
    skills_required     TEXT[],
    budget_min          DECIMAL(12,2),
    budget_max          DECIMAL(12,2),
    currency            VARCHAR(10) DEFAULT 'USD',
    deadline            DATE,
    status              freelance_status DEFAULT 'open',
    assigned_student_id UUID REFERENCES student_profiles(id),
    agreed_amount       DECIMAL(12,2),
    contract_signed_at  TIMESTAMPTZ,
    completed_at        TIMESTAMPTZ,
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE freelance_bids (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id      UUID NOT NULL REFERENCES freelance_projects(id) ON DELETE CASCADE,
    student_id      UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    bid_amount      DECIMAL(12,2) NOT NULL,
    proposal        TEXT NOT NULL,
    timeline_days   INT,
    status          VARCHAR(20) DEFAULT 'pending',  -- pending, accepted, rejected
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (project_id, student_id)
);

CREATE TABLE work_agreements (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id          UUID UNIQUE NOT NULL REFERENCES freelance_projects(id) ON DELETE CASCADE,
    company_id          UUID NOT NULL REFERENCES company_profiles(id),
    student_id          UUID NOT NULL REFERENCES student_profiles(id),
    agreed_amount       DECIMAL(12,2) NOT NULL,
    currency            VARCHAR(10) DEFAULT 'USD',
    terms               TEXT NOT NULL,
    company_signed      BOOLEAN DEFAULT FALSE,
    student_signed      BOOLEAN DEFAULT FALSE,
    company_signed_at   TIMESTAMPTZ,
    student_signed_at   TIMESTAMPTZ,
    agreement_hash      TEXT,               -- SHA hash for integrity
    created_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE milestones (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id          UUID NOT NULL REFERENCES freelance_projects(id) ON DELETE CASCADE,
    title               VARCHAR(200) NOT NULL,
    description         TEXT,
    amount              DECIMAL(12,2) NOT NULL,
    due_date            DATE,
    status              milestone_status DEFAULT 'pending',
    submission_notes    TEXT,
    submitted_at        TIMESTAMPTZ,
    reviewed_at         TIMESTAMPTZ,
    order_index         INT NOT NULL,
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE payments (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    milestone_id        UUID REFERENCES milestones(id),
    project_id          UUID NOT NULL REFERENCES freelance_projects(id),
    payer_id            UUID NOT NULL REFERENCES users(id),
    payee_id            UUID NOT NULL REFERENCES users(id),
    amount              DECIMAL(12,2) NOT NULL,
    currency            VARCHAR(10) DEFAULT 'USD',
    status              payment_status DEFAULT 'pending',
    gateway             VARCHAR(50),        -- stripe, paypal, payhere
    gateway_txn_id      TEXT,
    gateway_response    JSONB,
    initiated_at        TIMESTAMPTZ DEFAULT NOW(),
    completed_at        TIMESTAMPTZ,
    notes               TEXT
);

-- =============================================================================
-- MODULE 8: CAREER GUIDANCE & APPOINTMENTS
-- =============================================================================

CREATE TABLE consultant_availability (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    consultant_id   UUID NOT NULL REFERENCES consultant_profiles(id) ON DELETE CASCADE,
    day_of_week     INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),  -- 0=Sun
    start_time      TIME NOT NULL,
    end_time        TIME NOT NULL,
    slot_duration   INT DEFAULT 60,         -- minutes
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE consultant_blocked_dates (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    consultant_id   UUID NOT NULL REFERENCES consultant_profiles(id) ON DELETE CASCADE,
    blocked_date    DATE NOT NULL,
    reason          TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE appointments (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id      UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    consultant_id   UUID NOT NULL REFERENCES consultant_profiles(id) ON DELETE CASCADE,
    scheduled_date  DATE NOT NULL,
    start_time      TIME NOT NULL,
    end_time        TIME NOT NULL,
    type            VARCHAR(50) DEFAULT 'career_guidance',  -- career_guidance, cv_review, interview_prep
    notes           TEXT,                   -- student's pre-session notes
    meeting_link    TEXT,
    status          appointment_status DEFAULT 'pending',
    cancelled_by    UUID REFERENCES users(id),
    cancel_reason   TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE appointment_feedback (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    appointment_id  UUID UNIQUE NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
    student_id      UUID NOT NULL REFERENCES student_profiles(id),
    rating          INT CHECK (rating BETWEEN 1 AND 5),
    comment         TEXT,
    is_anonymous    BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- MODULE 9: CV / RESUME BUILDER
-- =============================================================================

CREATE TABLE cvs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id      UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    title           VARCHAR(200) NOT NULL DEFAULT 'My CV',
    template        cv_template DEFAULT 'modern',
    is_primary      BOOLEAN DEFAULT FALSE,
    data            JSONB NOT NULL,         -- full structured CV data
    pdf_url         TEXT,
    last_exported   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE cv_education (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cv_id           UUID NOT NULL REFERENCES cvs(id) ON DELETE CASCADE,
    institution     VARCHAR(200) NOT NULL,
    degree          VARCHAR(200),
    field_of_study  VARCHAR(200),
    start_date      DATE,
    end_date        DATE,
    gpa             DECIMAL(3,2),
    description     TEXT,
    order_index     INT DEFAULT 0
);

CREATE TABLE cv_experience (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cv_id           UUID NOT NULL REFERENCES cvs(id) ON DELETE CASCADE,
    company         VARCHAR(200) NOT NULL,
    position        VARCHAR(200) NOT NULL,
    start_date      DATE,
    end_date        DATE,
    is_current      BOOLEAN DEFAULT FALSE,
    description     TEXT,
    order_index     INT DEFAULT 0
);

CREATE TABLE cv_skills (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cv_id       UUID NOT NULL REFERENCES cvs(id) ON DELETE CASCADE,
    name        VARCHAR(100) NOT NULL,
    level       VARCHAR(20),                -- beginner, intermediate, advanced, expert
    category    VARCHAR(100)
);

CREATE TABLE cv_projects (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cv_id           UUID NOT NULL REFERENCES cvs(id) ON DELETE CASCADE,
    title           VARCHAR(200) NOT NULL,
    description     TEXT,
    technologies    TEXT[],
    url             TEXT,
    start_date      DATE,
    end_date        DATE,
    order_index     INT DEFAULT 0
);

CREATE TABLE cv_certifications (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cv_id           UUID NOT NULL REFERENCES cvs(id) ON DELETE CASCADE,
    name            VARCHAR(200) NOT NULL,
    issuer          VARCHAR(200),
    issue_date      DATE,
    expiry_date     DATE,
    credential_id   VARCHAR(200),
    url             TEXT
);

-- Add FK from applications to cvs (deferred because cvs table was defined later)
ALTER TABLE applications ADD CONSTRAINT fk_application_cv
    FOREIGN KEY (cv_id) REFERENCES cvs(id) ON DELETE SET NULL;

-- =============================================================================
-- MODULE 10: EVENT FUND COLLECTION
-- =============================================================================

CREATE TABLE campaigns (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_by      UUID NOT NULL REFERENCES users(id),
    title           VARCHAR(200) NOT NULL,
    description     TEXT NOT NULL,
    target_amount   DECIMAL(12,2) NOT NULL,
    collected_amount DECIMAL(12,2) DEFAULT 0,
    deadline        DATE,
    status          campaign_status DEFAULT 'draft',
    cover_image_url TEXT,
    bank_details    JSONB,                  -- {bank, account_name, account_no}
    published_at    TIMESTAMPTZ,
    completed_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE campaign_items (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    name        VARCHAR(200) NOT NULL,
    description TEXT,
    unit_price  DECIMAL(10,2) NOT NULL,
    quantity    INT DEFAULT 1,
    image_url   TEXT,
    order_index INT DEFAULT 0
);

CREATE TABLE contributions (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id         UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    contributor_id      UUID NOT NULL REFERENCES users(id),
    amount              DECIMAL(12,2) NOT NULL,
    selected_items      JSONB,              -- [{item_id, quantity, subtotal}]
    transaction_ref     VARCHAR(200) UNIQUE,
    payment_status      payment_status DEFAULT 'pending',
    payment_proof_url   TEXT,
    notes               TEXT,
    contributed_at      TIMESTAMPTZ DEFAULT NOW(),
    verified_at         TIMESTAMPTZ,
    verified_by         UUID REFERENCES users(id)
);

-- =============================================================================
-- MODULE 11: NOTICE MANAGEMENT
-- =============================================================================

CREATE TABLE notices (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    author_id       UUID NOT NULL REFERENCES users(id),
    title           VARCHAR(300) NOT NULL,
    content         TEXT NOT NULL,
    priority        notice_priority DEFAULT 'normal',
    status          notice_status DEFAULT 'draft',
    target_roles    user_role[],            -- null means all roles
    target_users    UUID[],                 -- specific user IDs (optional)
    scheduled_at    TIMESTAMPTZ,
    published_at    TIMESTAMPTZ,
    expires_at      TIMESTAMPTZ,
    attachment_url  TEXT,
    views_count     INT DEFAULT 0,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE notice_reads (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    notice_id   UUID NOT NULL REFERENCES notices(id) ON DELETE CASCADE,
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    read_at     TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (notice_id, user_id)
);

-- =============================================================================
-- MODULE 12: COMPLAINT TRACKING
-- =============================================================================

CREATE TABLE complaints (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tracking_id         VARCHAR(20) UNIQUE NOT NULL,    -- e.g. CMP-2026-00001
    submitted_by        UUID NOT NULL REFERENCES users(id),
    category            VARCHAR(100) NOT NULL,
    subject             VARCHAR(300) NOT NULL,
    description         TEXT NOT NULL,
    priority            complaint_priority DEFAULT 'medium',
    status              complaint_status DEFAULT 'open',
    assigned_to         UUID REFERENCES users(id),      -- admin
    related_entity      VARCHAR(100),                   -- job, freelance_project, etc.
    related_entity_id   UUID,
    attachment_urls     TEXT[],
    resolved_at         TIMESTAMPTZ,
    resolution_notes    TEXT,
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE complaint_timeline (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id    UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    action          VARCHAR(100) NOT NULL,
    actor_id        UUID REFERENCES users(id),
    notes           TEXT,
    old_status      complaint_status,
    new_status      complaint_status,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE complaint_messages (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id    UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    sender_id       UUID NOT NULL REFERENCES users(id),
    message         TEXT NOT NULL,
    is_internal     BOOLEAN DEFAULT FALSE,  -- admin-only internal notes
    attachment_url  TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- NOTIFICATIONS (Global)
-- =============================================================================

CREATE TABLE notifications (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title       VARCHAR(200) NOT NULL,
    message     TEXT NOT NULL,
    type        VARCHAR(50) NOT NULL,       -- job_update, application, payment, etc.
    entity      VARCHAR(100),
    entity_id   UUID,
    is_read     BOOLEAN DEFAULT FALSE,
    read_at     TIMESTAMPTZ,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- FILE UPLOADS (Global)
-- =============================================================================

CREATE TABLE file_uploads (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    uploaded_by UUID NOT NULL REFERENCES users(id),
    file_name   VARCHAR(255) NOT NULL,
    file_type   VARCHAR(100),
    file_size   BIGINT,
    file_url    TEXT NOT NULL,
    bucket      VARCHAR(100),
    is_public   BOOLEAN DEFAULT FALSE,
    created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- INDEXES FOR PERFORMANCE
-- =============================================================================

-- Users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);

-- Jobs
CREATE INDEX idx_jobs_company ON jobs(company_id);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_created ON jobs(created_at DESC);
CREATE INDEX idx_jobs_skills ON jobs USING GIN(skills_required);
CREATE INDEX idx_jobs_deadline ON jobs(application_deadline);

-- Applications
CREATE INDEX idx_applications_job ON applications(job_id);
CREATE INDEX idx_applications_student ON applications(student_id);
CREATE INDEX idx_applications_status ON applications(status);

-- Quiz / Exam
CREATE INDEX idx_quiz_job ON quizzes(job_id);
CREATE INDEX idx_quiz_attempts_student ON quiz_attempts(student_id);
CREATE INDEX idx_exam_attempts_student ON exam_attempts(student_id);
CREATE INDEX idx_exam_attempts_exam ON exam_attempts(exam_id);

-- Freelance
CREATE INDEX idx_freelance_status ON freelance_projects(status);
CREATE INDEX idx_milestones_project ON milestones(project_id);
CREATE INDEX idx_payments_project ON payments(project_id);

-- Appointments
CREATE INDEX idx_appointments_student ON appointments(student_id);
CREATE INDEX idx_appointments_consultant ON appointments(consultant_id);
CREATE INDEX idx_appointments_date ON appointments(scheduled_date);

-- Complaints
CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_complaints_tracking ON complaints(tracking_id);

-- Notices
CREATE INDEX idx_notices_status ON notices(status);
CREATE INDEX idx_notices_published ON notices(published_at DESC);

-- Campaigns
CREATE INDEX idx_campaigns_status ON campaigns(status);

-- CVs
CREATE INDEX idx_cvs_student ON cvs(student_id);

-- Notifications
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read) WHERE is_read = FALSE;

-- Audit logs
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_entity ON audit_logs(entity, entity_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);

-- =============================================================================
-- FUNCTIONS & TRIGGERS
-- =============================================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables with updated_at
DO $$
DECLARE
    t TEXT;
BEGIN
    FOREACH t IN ARRAY ARRAY[
        'users', 'student_profiles', 'company_profiles', 'consultant_profiles',
        'admin_profiles', 'jobs', 'applications', 'freelance_projects', 'milestones',
        'appointments', 'cvs', 'campaigns', 'notices', 'complaints', 'mock_exams', 'quizzes'
    ] LOOP
        EXECUTE format('
            CREATE TRIGGER trg_%s_updated_at
            BEFORE UPDATE ON %s
            FOR EACH ROW EXECUTE FUNCTION update_updated_at();
        ', t, t);
    END LOOP;
END;
$$;

-- Auto-generate complaint tracking ID
CREATE OR REPLACE FUNCTION generate_tracking_id()
RETURNS TRIGGER AS $$
DECLARE
    seq_num INT;
BEGIN
    SELECT COUNT(*) + 1 INTO seq_num FROM complaints;
    NEW.tracking_id := 'CMP-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(seq_num::TEXT, 5, '0');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_complaint_tracking_id
BEFORE INSERT ON complaints
FOR EACH ROW EXECUTE FUNCTION generate_tracking_id();

-- Update campaign collected amount on contribution
CREATE OR REPLACE FUNCTION update_campaign_amount()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.payment_status = 'completed' AND (OLD.payment_status IS NULL OR OLD.payment_status != 'completed') THEN
        UPDATE campaigns SET collected_amount = collected_amount + NEW.amount
        WHERE id = NEW.campaign_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_contribution_amount
AFTER INSERT OR UPDATE ON contributions
FOR EACH ROW EXECUTE FUNCTION update_campaign_amount();

-- =============================================================================
-- SEED: INITIAL ADMIN USER
-- =============================================================================

INSERT INTO users (id, email, password_hash, role, status, email_verified)
VALUES (
    uuid_generate_v4(),
    'admin@nextstep.lk',
    crypt('Admin@123!', gen_salt('bf')),
    'admin',
    'active',
    TRUE
);

INSERT INTO admin_profiles (user_id, first_name, last_name, department)
SELECT id, 'System', 'Admin', 'IT'
FROM users WHERE email = 'admin@nextstep.lk';

-- Seed job categories
INSERT INTO job_categories (name, slug, icon) VALUES
('Software Engineering', 'software-engineering', '💻'),
('Data Science & AI', 'data-science-ai', '🤖'),
('Design & UX', 'design-ux', '🎨'),
('Marketing', 'marketing', '📣'),
('Finance & Accounting', 'finance-accounting', '💰'),
('Human Resources', 'human-resources', '👥'),
('Sales', 'sales', '📊'),
('Customer Support', 'customer-support', '🎧'),
('Operations', 'operations', '⚙️'),
('Healthcare', 'healthcare', '🏥');

-- =============================================================================
-- END OF SCHEMA
-- =============================================================================
