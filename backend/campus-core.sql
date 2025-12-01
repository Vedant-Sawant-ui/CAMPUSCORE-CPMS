-- This adds functions like uuid_generate_v4()
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'job_status') THEN
        CREATE TYPE public.job_status AS ENUM
        (
            'pending_approval',
            'open',
            'closed',
            'rejected'
        );
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE public.user_role AS ENUM
        (
            'student',
            'recruiter',
            'tpo_admin'
        );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'result_status') THEN
        CREATE TYPE public.result_status AS ENUM
        (
            'pending_approval',
            'approved',
            'rejected'
        );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'status') THEN
        CREATE TYPE public.status AS ENUM
        (
            'pending',
            'verified',
            'rejected'
        );
    END IF;
END$$;

BEGIN;

-- 1. Create all tables IF NOT EXISTS
CREATE TABLE IF NOT EXISTS public.job_applications
(
    id uuid NOT NULL DEFAULT uuid_generate_v4(), -- Changed from gen_random_uuid() for consistency
    job_id integer,
    student_id uuid,
    status character varying(50) COLLATE pg_catalog."default" DEFAULT 'applied'::character varying,
    applied_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.job_postings
(
    id serial NOT NULL,
    company_id integer NOT NULL,
    title character varying(255) COLLATE pg_catalog."default" NOT NULL,
    "package" character varying(100) COLLATE pg_catalog."default",
    description text COLLATE pg_catalog."default",
    deadline date,
    requirements text[] COLLATE pg_catalog."default",
    status job_status NOT NULL DEFAULT 'pending_approval'::job_status,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    approved_by_tpo_id uuid,
    approved_at timestamp with time zone,
    rejection_reason text COLLATE pg_catalog."default",
    is_concluded boolean DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.users
(
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    full_name character varying(255) COLLATE pg_catalog."default" NOT NULL,
    email character varying(255) COLLATE pg_catalog."default" NOT NULL,
    password_hash character varying(255) COLLATE pg_catalog."default" NOT NULL,
    "role" user_role NOT NULL,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    is_approved boolean DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.student_profiles
(
    user_id uuid NOT NULL,
    gr_no character varying(255) COLLATE pg_catalog."default" NOT NULL,
    course character varying(255) COLLATE pg_catalog."default",
    phone character varying(20) COLLATE pg_catalog."default",
    cgpa numeric(3, 2),
    skills text[] COLLATE pg_catalog."default",
    resume_url character varying(255) COLLATE pg_catalog."default",
    middle_name character varying(100) COLLATE pg_catalog."default",
    last_name character varying(100) COLLATE pg_catalog."default",
    father_name character varying(255) COLLATE pg_catalog."default",
    mother_name character varying(255) COLLATE pg_catalog."default",
    dob date,
    gender character varying(50) COLLATE pg_catalog."default",
    nationality character varying(100) COLLATE pg_catalog."default" DEFAULT 'Indian'::character varying,
    differently_abled character varying(10) COLLATE pg_catalog."default" DEFAULT 'NO'::character varying,
    category character varying(50) COLLATE pg_catalog."default" DEFAULT 'GENERAL'::character varying,
    about_yourself text COLLATE pg_catalog."default",
    profile_photo_url character varying(255) COLLATE pg_catalog."default"
);

CREATE TABLE IF NOT EXISTS public.student_round_results
(
    id serial NOT NULL,
    round_id integer,
    application_id uuid,
    student_id uuid,
    status character varying(50) COLLATE pg_catalog."default",
    remarks text COLLATE pg_catalog."default",
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.recruitment_rounds
(
    id serial NOT NULL,
    job_id integer,
    round_name character varying(100) COLLATE pg_catalog."default" NOT NULL,
    round_number integer NOT NULL,
    round_date timestamp with time zone,
    venue character varying(255) COLLATE pg_catalog."default",
    description text COLLATE pg_catalog."default",
    status character varying(20) COLLATE pg_catalog."default" DEFAULT 'pending'::character varying,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.round_results
(
    id serial NOT NULL,
    round_id integer,
    placement_result_id integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.placement_results
(
    id serial NOT NULL,
    job_id integer NOT NULL,
    recruiter_id uuid NOT NULL,
    submitted_at timestamp with time zone NOT NULL DEFAULT now(),
    results_file_url character varying(255) COLLATE pg_catalog."default",
    status result_status NOT NULL DEFAULT 'pending_approval'::result_status,
    reviewed_by_tpo_id uuid,
    reviewed_at timestamp with time zone,
    tpo_comments text COLLATE pg_catalog."default",
    file_type character varying(20) COLLATE pg_catalog."default",
    external_url text COLLATE pg_catalog."default"
);

CREATE TABLE IF NOT EXISTS public.student_internships
(
    id serial NOT NULL,
    student_id uuid NOT NULL,
    "role" character varying(255) COLLATE pg_catalog."default" NOT NULL,
    company character varying(255) COLLATE pg_catalog."default" NOT NULL,
    duration character varying(100) COLLATE pg_catalog."default",
    description text COLLATE pg_catalog."default"
);

CREATE TABLE IF NOT EXISTS public.student_qualifications
(
    id serial NOT NULL,
    student_id uuid NOT NULL,
    level character varying(50) COLLATE pg_catalog."default" NOT NULL,
    board_university character varying(255) COLLATE pg_catalog."default",
    score_type character varying(20) COLLATE pg_catalog."default" DEFAULT 'Percentage'::character varying,
    score numeric(5, 2),
    year_of_passing integer,
    school_college_name character varying(255) COLLATE pg_catalog."default",
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.student_work_experience
(
    id serial NOT NULL,
    student_id uuid NOT NULL,
    job_title character varying(255) COLLATE pg_catalog."default" NOT NULL,
    company_name character varying(255) COLLATE pg_catalog."default" NOT NULL,
    duration character varying(100) COLLATE pg_catalog."default",
    location character varying(100) COLLATE pg_catalog."default",
    description text COLLATE pg_catalog."default",
    start_date date,
    end_date date,
    is_internship boolean DEFAULT false,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.student_links
(
    id serial NOT NULL,
    student_id uuid NOT NULL,
    portfolio_url character varying(255) COLLATE pg_catalog."default",
    linkedin_url character varying(255) COLLATE pg_catalog."default",
    github_url character varying(255) COLLATE pg_catalog."default",
    other_url character varying(255) COLLATE pg_catalog."default",
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.companies
(
    id serial NOT NULL,
    name character varying(255) COLLATE pg_catalog."default" NOT NULL,
    description text COLLATE pg_catalog."default",
    website_url character varying(255) COLLATE pg_catalog."default",
    recruiter_id uuid,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    verification_status status NOT NULL DEFAULT 'pending'::status
);

CREATE TABLE IF NOT EXISTS public.announcements
(
    id serial NOT NULL,
    title character varying(255) COLLATE pg_catalog."default" NOT NULL,
    description text COLLATE pg_catalog."default",
    icon character varying(50) COLLATE pg_catalog."default",
    announcement_date date DEFAULT CURRENT_DATE,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    created_by uuid,
    is_pinned boolean DEFAULT false,
    announcement_type character varying(50) COLLATE pg_catalog."default" DEFAULT 'general'::character varying,
    target_audience character varying(50) COLLATE pg_catalog."default" DEFAULT 'all'::character varying
);

CREATE TABLE IF NOT EXISTS public.notifications
(
    id serial NOT NULL,
    user_id uuid,
    title character varying(255) COLLATE pg_catalog."default" NOT NULL,
    message text COLLATE pg_catalog."default" NOT NULL,
    notification_type character varying(50) COLLATE pg_catalog."default",
    related_id integer,
    is_read boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);

-- 2. Add Primary Key and Unique constraints using DROP IF EXISTS / ADD
ALTER TABLE IF EXISTS public.job_applications
    DROP CONSTRAINT IF EXISTS applications_pkey,
    DROP CONSTRAINT IF EXISTS applications_job_id_student_id_key;
ALTER TABLE IF EXISTS public.job_applications
    ADD CONSTRAINT applications_pkey PRIMARY KEY (id),
    ADD CONSTRAINT applications_job_id_student_id_key UNIQUE (job_id, student_id);

ALTER TABLE IF EXISTS public.job_postings
    DROP CONSTRAINT IF EXISTS job_postings_pkey;
ALTER TABLE IF EXISTS public.job_postings
    ADD CONSTRAINT job_postings_pkey PRIMARY KEY (id);

ALTER TABLE IF EXISTS public.users
    DROP CONSTRAINT IF EXISTS users_pkey,
    DROP CONSTRAINT IF EXISTS users_email_key;
ALTER TABLE IF EXISTS public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id),
    ADD CONSTRAINT users_email_key UNIQUE (email);

ALTER TABLE IF EXISTS public.student_profiles
    DROP CONSTRAINT IF EXISTS student_profiles_pkey,
    DROP CONSTRAINT IF EXISTS student_profiles_gr_no_key;
ALTER TABLE IF EXISTS public.student_profiles
    ADD CONSTRAINT student_profiles_pkey PRIMARY KEY (user_id),
    ADD CONSTRAINT student_profiles_gr_no_key UNIQUE (gr_no);

ALTER TABLE IF EXISTS public.student_round_results
    DROP CONSTRAINT IF EXISTS student_round_results_pkey,
    DROP CONSTRAINT IF EXISTS student_round_results_round_id_student_id_key;
ALTER TABLE IF EXISTS public.student_round_results
    ADD CONSTRAINT student_round_results_pkey PRIMARY KEY (id),
    ADD CONSTRAINT student_round_results_round_id_student_id_key UNIQUE (round_id, student_id);

ALTER TABLE IF EXISTS public.recruitment_rounds
    DROP CONSTRAINT IF EXISTS recruitment_rounds_pkey,
    DROP CONSTRAINT IF EXISTS recruitment_rounds_job_id_round_number_key;
ALTER TABLE IF EXISTS public.recruitment_rounds
    ADD CONSTRAINT recruitment_rounds_pkey PRIMARY KEY (id),
    ADD CONSTRAINT recruitment_rounds_job_id_round_number_key UNIQUE (job_id, round_number);

ALTER TABLE IF EXISTS public.round_results
    DROP CONSTRAINT IF EXISTS round_results_pkey,
    DROP CONSTRAINT IF EXISTS round_results_round_id_placement_result_id_key;
ALTER TABLE IF EXISTS public.round_results
    ADD CONSTRAINT round_results_pkey PRIMARY KEY (id),
    ADD CONSTRAINT round_results_round_id_placement_result_id_key UNIQUE (round_id, placement_result_id);

ALTER TABLE IF EXISTS public.placement_results
    DROP CONSTRAINT IF EXISTS placement_results_pkey;
ALTER TABLE IF EXISTS public.placement_results
    ADD CONSTRAINT placement_results_pkey PRIMARY KEY (id);

ALTER TABLE IF EXISTS public.student_internships
    DROP CONSTRAINT IF EXISTS student_internships_pkey;
ALTER TABLE IF EXISTS public.student_internships
    ADD CONSTRAINT student_internships_pkey PRIMARY KEY (id);

ALTER TABLE IF EXISTS public.student_qualifications
    DROP CONSTRAINT IF EXISTS student_qualifications_pkey;
ALTER TABLE IF EXISTS public.student_qualifications
    ADD CONSTRAINT student_qualifications_pkey PRIMARY KEY (id);

ALTER TABLE IF EXISTS public.student_work_experience
    DROP CONSTRAINT IF EXISTS student_work_experience_pkey;
ALTER TABLE IF EXISTS public.student_work_experience
    ADD CONSTRAINT student_work_experience_pkey PRIMARY KEY (id);

ALTER TABLE IF EXISTS public.student_links
    DROP CONSTRAINT IF EXISTS student_links_pkey,
    DROP CONSTRAINT IF EXISTS student_links_student_id_key;
ALTER TABLE IF EXISTS public.student_links
    ADD CONSTRAINT student_links_pkey PRIMARY KEY (id),
    ADD CONSTRAINT student_links_student_id_key UNIQUE (student_id);

ALTER TABLE IF EXISTS public.companies
    DROP CONSTRAINT IF EXISTS companies_pkey,
    DROP CONSTRAINT IF EXISTS companies_name_key;
ALTER TABLE IF EXISTS public.companies
    ADD CONSTRAINT companies_pkey PRIMARY KEY (id),
    ADD CONSTRAINT companies_name_key UNIQUE (name);

ALTER TABLE IF EXISTS public.announcements
    DROP CONSTRAINT IF EXISTS announcements_pkey;
ALTER TABLE IF EXISTS public.announcements
    ADD CONSTRAINT announcements_pkey PRIMARY KEY (id);

ALTER TABLE IF EXISTS public.notifications
    DROP CONSTRAINT IF EXISTS notifications_pkey;
ALTER TABLE IF EXISTS public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


-- 3. Add all Foreign Key constraints using DROP IF EXISTS / ADD
ALTER TABLE IF EXISTS public.job_applications
    DROP CONSTRAINT IF EXISTS applications_job_id_fkey;
ALTER TABLE IF EXISTS public.job_applications
    ADD CONSTRAINT applications_job_id_fkey FOREIGN KEY (job_id)
    REFERENCES public.job_postings (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.job_applications
    DROP CONSTRAINT IF EXISTS applications_student_id_fkey;
ALTER TABLE IF EXISTS public.job_applications
    ADD CONSTRAINT applications_student_id_fkey FOREIGN KEY (student_id)
    REFERENCES public.student_profiles (user_id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.job_postings
    DROP CONSTRAINT IF EXISTS job_postings_approved_by_tpo_id_fkey;
ALTER TABLE IF EXISTS public.job_postings
    ADD CONSTRAINT job_postings_approved_by_tpo_id_fkey FOREIGN KEY (approved_by_tpo_id)
    REFERENCES public.users (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE NO ACTION;

ALTER TABLE IF EXISTS public.job_postings
    DROP CONSTRAINT IF EXISTS job_postings_company_id_fkey;
ALTER TABLE IF EXISTS public.job_postings
    ADD CONSTRAINT job_postings_company_id_fkey FOREIGN KEY (company_id)
    REFERENCES public.companies (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.student_profiles
    DROP CONSTRAINT IF EXISTS student_profiles_user_id_fkey;
ALTER TABLE IF EXISTS public.student_profiles
    ADD CONSTRAINT student_profiles_user_id_fkey FOREIGN KEY (user_id)
    REFERENCES public.users (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.student_round_results
    DROP CONSTRAINT IF EXISTS student_round_results_application_id_fkey;
ALTER TABLE IF EXISTS public.student_round_results
    ADD CONSTRAINT student_round_results_application_id_fkey FOREIGN KEY (application_id)
    REFERENCES public.job_applications (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.student_round_results
    DROP CONSTRAINT IF EXISTS student_round_results_round_id_fkey;
ALTER TABLE IF EXISTS public.student_round_results
    ADD CONSTRAINT student_round_results_round_id_fkey FOREIGN KEY (round_id)
    REFERENCES public.recruitment_rounds (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.student_round_results
    DROP CONSTRAINT IF EXISTS student_round_results_student_id_fkey;
ALTER TABLE IF EXISTS public.student_round_results
    ADD CONSTRAINT student_round_results_student_id_fkey FOREIGN KEY (student_id)
    REFERENCES public.student_profiles (user_id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.recruitment_rounds
    DROP CONSTRAINT IF EXISTS recruitment_rounds_job_id_fkey;
ALTER TABLE IF EXISTS public.recruitment_rounds
    ADD CONSTRAINT recruitment_rounds_job_id_fkey FOREIGN KEY (job_id)
    REFERENCES public.job_postings (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.round_results
    DROP CONSTRAINT IF EXISTS round_results_placement_result_id_fkey;
ALTER TABLE IF EXISTS public.round_results
    ADD CONSTRAINT round_results_placement_result_id_fkey FOREIGN KEY (placement_result_id)
    REFERENCES public.placement_results (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.round_results
    DROP CONSTRAINT IF EXISTS round_results_round_id_fkey;
ALTER TABLE IF EXISTS public.round_results
    ADD CONSTRAINT round_results_round_id_fkey FOREIGN KEY (round_id)
    REFERENCES public.recruitment_rounds (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.placement_results
    DROP CONSTRAINT IF EXISTS placement_results_job_id_fkey;
ALTER TABLE IF EXISTS public.placement_results
    ADD CONSTRAINT placement_results_job_id_fkey FOREIGN KEY (job_id)
    REFERENCES public.job_postings (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.placement_results
    DROP CONSTRAINT IF EXISTS placement_results_recruiter_id_fkey;
ALTER TABLE IF EXISTS public.placement_results
    ADD CONSTRAINT placement_results_recruiter_id_fkey FOREIGN KEY (recruiter_id)
    REFERENCES public.users (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.placement_results
    DROP CONSTRAINT IF EXISTS placement_results_reviewed_by_tpo_id_fkey;
ALTER TABLE IF EXISTS public.placement_results
    ADD CONSTRAINT placement_results_reviewed_by_tpo_id_fkey FOREIGN KEY (reviewed_by_tpo_id)
    REFERENCES public.users (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE SET NULL;

ALTER TABLE IF EXISTS public.student_internships
    DROP CONSTRAINT IF EXISTS student_internships_student_id_fkey;
ALTER TABLE IF EXISTS public.student_internships
    ADD CONSTRAINT student_internships_student_id_fkey FOREIGN KEY (student_id)
    REFERENCES public.users (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.student_qualifications
    DROP CONSTRAINT IF EXISTS student_qualifications_student_id_fkey;
ALTER TABLE IF EXISTS public.student_qualifications
    ADD CONSTRAINT student_qualifications_student_id_fkey FOREIGN KEY (student_id)
    REFERENCES public.users (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.student_work_experience
    DROP CONSTRAINT IF EXISTS student_work_experience_student_id_fkey;
ALTER TABLE IF EXISTS public.student_work_experience
    ADD CONSTRAINT student_work_experience_student_id_fkey FOREIGN KEY (student_id)
    REFERENCES public.users (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.student_links
    DROP CONSTRAINT IF EXISTS student_links_student_id_fkey;
ALTER TABLE IF EXISTS public.student_links
    ADD CONSTRAINT student_links_student_id_fkey FOREIGN KEY (student_id)
    REFERENCES public.users (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;

ALTER TABLE IF EXISTS public.companies
    DROP CONSTRAINT IF EXISTS companies_recruiter_id_fkey;
ALTER TABLE IF EXISTS public.companies
    ADD CONSTRAINT companies_recruiter_id_fkey FOREIGN KEY (recruiter_id)
    REFERENCES public.users (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE SET NULL;

ALTER TABLE IF EXISTS public.announcements
    DROP CONSTRAINT IF EXISTS announcements_created_by_fkey;
ALTER TABLE IF EXISTS public.announcements
    ADD CONSTRAINT announcements_created_by_fkey FOREIGN KEY (created_by)
    REFERENCES public.users (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE NO ACTION;

ALTER TABLE IF EXISTS public.notifications
    DROP CONSTRAINT IF EXISTS notifications_user_id_fkey;
ALTER TABLE IF EXISTS public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id)
    REFERENCES public.users (id) MATCH SIMPLE
    ON UPDATE NO ACTION
    ON DELETE CASCADE;


-- 4. Create all indexes IF NOT EXISTS
CREATE INDEX IF NOT EXISTS idx_applications_job
    ON public.job_applications(job_id);

CREATE INDEX IF NOT EXISTS idx_applications_student
    ON public.job_applications(student_id);

CREATE INDEX IF NOT EXISTS idx_job_postings_company_id
    ON public.job_postings(company_id);

CREATE INDEX IF NOT EXISTS student_profiles_pkey
    ON public.student_profiles(user_id);

CREATE INDEX IF NOT EXISTS idx_student_round_results_round
    ON public.student_round_results(round_id);

CREATE INDEX IF NOT EXISTS idx_student_round_results_student
    ON public.student_round_results(student_id);

CREATE INDEX IF NOT EXISTS idx_recruitment_rounds_job
    ON public.recruitment_rounds(job_id);

CREATE INDEX IF NOT EXISTS idx_placement_results_job_id
    ON public.placement_results(job_id);

CREATE INDEX IF NOT EXISTS idx_student_qualifications_student_id
    ON public.student_qualifications(student_id);

CREATE INDEX IF NOT EXISTS idx_student_work_experience_student_id
    ON public.student_work_experience(student_id);

CREATE INDEX IF NOT EXISTS student_links_student_id_key
    ON public.student_links(student_id);

CREATE INDEX IF NOT EXISTS idx_companies_recruiter_id
    ON public.companies(recruiter_id);

CREATE INDEX IF NOT EXISTS idx_notifications_user
    ON public.notifications(user_id);

END;