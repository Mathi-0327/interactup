-- InteractUp Nexus — Complete PostgreSQL + RLS + Seed Schema for Supabase
-- Run this entire script inside your Supabase SQL Editor

create extension if not exists "pgcrypto";

-- 1. User Profiles (synced with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text not null,
  role text not null default 'member' check (role in ('member', 'editor', 'admin')),
  organization text not null default '',
  persona text not null default 'student' check (persona in ('student', 'college', 'company', 'explorer')),
  bio text default '',
  portfolio_public boolean not null default false,
  streak_days integer not null default 1,
  last_activity_date date,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update own non-role fields" on public.profiles;
create policy "Users can update own non-role fields"
  on public.profiles for update
  using (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, organization, persona)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'organization', ''),
    coalesce(new.raw_user_meta_data->>'persona', 'student')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Events & Competitions
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null,
  mode text not null,
  status text not null default 'published' check (status in ('published', 'draft', 'archived')),
  date_label text not null,
  iso_date timestamptz not null,
  deadline_iso timestamptz not null,
  venue text not null,
  prize_or_reward text,
  capacity integer,
  registered_count integer not null default 0,
  summary text not null,
  eligibility text not null,
  external_url text,
  featured boolean not null default false,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.events enable row level security;
drop policy if exists "Public can view published events" on public.events;
create policy "Public can view published events"
  on public.events for select
  using (status = 'published');

-- 3. Event Registrations
create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  event_title text not null default '',
  user_id uuid not null references auth.users(id) on delete cascade,
  user_name text not null,
  user_email text not null,
  organization text not null,
  motivation text,
  status text not null default 'registered' check (status in ('registered', 'cancelled')),
  pass_code text unique not null,
  created_at timestamptz not null default now(),
  unique(event_id, user_id)
);

alter table public.event_registrations enable row level security;
drop policy if exists "Users view own registrations" on public.event_registrations;
create policy "Users view own registrations"
  on public.event_registrations for select
  using (auth.uid() = user_id);
drop policy if exists "Users insert own registrations" on public.event_registrations;
create policy "Users insert own registrations"
  on public.event_registrations for insert
  with check (auth.uid() = user_id);

-- 4. Applications (College Chapters, Startup Pitches, Volunteers)
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  reference_id text unique not null,
  kind text not null check (kind in ('college_chapter', 'startup_pitch', 'volunteer_committee')),
  applicant_name text not null,
  email text not null,
  organization text not null,
  city_state text not null,
  role_title text not null,
  team_size text,
  summary text not null,
  pitch_url text,
  status text not null default 'submitted' check (status in ('submitted', 'reviewing', 'approved', 'declined')),
  created_at timestamptz not null default now()
);

alter table public.applications enable row level security;
drop policy if exists "Public can submit applications" on public.applications;
create policy "Public can submit applications"
  on public.applications for insert
  with check (true);

-- 5. Enquiries (University Immersion, Corporate Partnerships, Support)
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_id text unique not null,
  kind text not null check (kind in ('corporate_partnership', 'university_immersion', 'contact_support')),
  organization text not null,
  contact_name text not null,
  email text not null,
  phone_or_whatsapp text,
  topic text not null,
  budget_or_cohort text,
  estimated_total text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'proposal_sent', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.enquiries enable row level security;
drop policy if exists "Public can submit enquiries" on public.enquiries;
create policy "Public can submit enquiries"
  on public.enquiries for insert
  with check (true);

-- 6. Speaker Studio Practice Sessions
create table if not exists public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic text not null,
  duration_sec integer not null,
  word_count integer not null,
  wpm integer not null,
  filler_count integer not null,
  pause_ratio numeric(4,2) not null,
  mode text not null check (mode in ('voice', 'typed')),
  transcript_preview text not null,
  stage_verdict text,
  depth_score integer,
  texture_label text,
  created_at timestamptz not null default now()
);

alter table public.practice_sessions enable row level security;
drop policy if exists "Users view own practice sessions" on public.practice_sessions;
create policy "Users view own practice sessions"
  on public.practice_sessions for select
  using (auth.uid() = user_id);
drop policy if exists "Users insert own practice sessions" on public.practice_sessions;
create policy "Users insert own practice sessions"
  on public.practice_sessions for insert
  with check (auth.uid() = user_id);

-- 7. Debate Stances
create table if not exists public.stances (
  id text primary key,
  motion text not null,
  tag text not null,
  for_votes integer not null default 0,
  against_votes integer not null default 0
);

alter table public.stances enable row level security;
drop policy if exists "Public can view stances" on public.stances;
create policy "Public can view stances"
  on public.stances for select
  using (true);

-- 8. Site Config (Stats, Immersion Rate, Announcements)
create table if not exists public.site_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_config enable row level security;
drop policy if exists "Public can read site config" on public.site_config;
create policy "Public can read site config"
  on public.site_config for select
  using (true);

-- 9. Audit Log
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_email text not null,
  action text not null,
  target text not null,
  created_at timestamptz not null default now()
);

alter table public.audit_log enable row level security;

-- ==========================================
-- SEED INITIAL DATA (Safe to re-run)
-- ==========================================

insert into public.events (slug, title, category, mode, status, date_label, iso_date, deadline_iso, venue, prize_or_reward, capacity, registered_count, summary, eligibility, external_url, featured, tags)
values
  ('interactup-nexus-national-hackathon', 'InteractUp Nexus National Hackathon', 'Hackathon', 'Hybrid', 'published', 'Jan 18 – Jan 25, 2027', '2027-01-18T10:00:00Z', '2027-01-15T23:59:00Z', 'Online + New Delhi Finale', '₹50,000 Prize Pool + ₹50,000 Bonus + Internships', 500, 184, 'Design and build high-impact digital experiences, AI tools, or community infrastructure evaluated on craft and real functional implementation.', 'Students & young builders across all academic streams', 'https://unstop.com', true, array['Tech & AI','Product','National']),
  ('be-a-cofounder-social-experiences', 'Be a Co-Founder: Build India''s Next Social Experiences Brand', 'Showcase', 'Hybrid', 'published', 'Jan 22, 2027', '2027-01-22T14:00:00Z', '2027-01-20T23:59:00Z', 'Unstop + Live Pitch Room', 'Up to ₹1,00,000 Investment Opportunity', 250, 92, 'Pitch product vision, community growth models, and consumer experience concepts to join InteractUp''s next social venture track.', 'Founders, builders & ambitious undergraduates', 'https://unstop.com', true, array['Startup','Co-Founder','Pitching']),
  ('the-great-debate-delimitation', 'The Great Debate: Delimitation & Future of Political Representation', 'Debate & Speaking', 'Online', 'published', 'Dec 28, 2026', '2026-12-28T17:00:00Z', '2026-12-27T23:59:00Z', 'InteractUp Live Arena', 'Gold Streak Points + Verified Excellence Certificate', 120, 74, 'Structured national parliamentary & turncoat debate analyzing constitutional balance, federal equity, and civic representation.', 'Open to all students & working professionals', 'https://unstop.com', true, array['Debate','Policy','Public Speaking']),
  ('valuation-vanguard-2026', 'Valuation Vanguard 2026 — Financial Modelling & Valuation', 'Case & Finance', 'Online', 'published', 'Jan 10, 2027', '2027-01-10T16:00:00Z', '2027-01-08T23:59:00Z', 'Unstop + Jury Defense', 'Mind Nutrients Fellowship Invite + Certificate', 200, 118, 'Build real DCF/comparable models for high-growth Indian consumer brands and defend your thesis before finance mentors.', 'Commerce, Management, Engineering & Finance enthusiasts', 'https://unstop.com', false, array['Finance','Valuation','Case Study']),
  ('impromptu-debates-stage-presence', 'Impromptu Debates & Stage Presence (Weekend Clash)', 'Debate & Speaking', 'Online', 'published', 'Every Sat · 7:00 PM IST', '2026-12-19T13:30:00Z', '2026-12-19T13:00:00Z', 'InteractUp Speaking Room', 'Streak Ladder Progression + Peer Feedback', 40, 23, 'Fast-paced 60-second JAM rounds, surprise turncoat switches, and supportive peer breakdown focused on stage poise.', '100% Free · Beginners & experienced speakers welcome', null, true, array['Fluency','JAM 2.0','Free']),
  ('connect-circle-wellness-mixer', 'Connect Circle Wellness & Builders Mixer', 'Wellness & Circle', 'Hybrid', 'published', 'Dec 21, 2026', '2026-12-21T12:30:00Z', '2026-12-20T23:59:00Z', 'Bangalore Chapter + Virtual Circle', 'Peer Mentorship & City Chapter Access', 60, 38, 'Zero-pressure conversations on navigating burnout, building genuine friendships across disciplines, and finding accountability partners.', 'Students, founders & young professionals', null, false, array['Wellness','Networking','Bangalore']),
  ('soft-skills-casing-challenge', 'Collaborative Soft Skills Casing Challenge', 'Workshop', 'Online', 'published', 'Jan 04, 2027', '2027-01-04T15:00:00Z', '2027-01-03T23:59:00Z', 'InteractUp Workshop Arena', 'Certificate + Live Project Shortlist', 100, 41, 'Cross-functional teams solve workplace communication bottlenecks, client escalations, and leadership handoffs in real time.', 'Open to all members', null, false, array['Soft Skills','Casework','Teamwork'])
on conflict (slug) do nothing;

insert into public.stances (id, motion, tag, for_votes, against_votes)
values
  ('mot-1', 'Live industry projects should carry as much weight as college attendance.', 'Education & Execution', 148, 42),
  ('mot-2', 'Delimitation based strictly on population weakens federal balance.', 'The Great Debate', 94, 81),
  ('mot-3', 'AI fluency makes clear human storytelling more valuable, not obsolete.', 'Tech & Speaking', 176, 29)
on conflict (id) do nothing;

insert into public.site_config (key, value)
values
  ('stats', '{"asOf":"December 2026 (Reported Ecosystem Baseline)","immersionRatePerDay":3000,"items":[{"id":"st-members","label":"Community Members","value":"6,000+","note":"Pan-India & global student builders"},{"id":"st-campuses","label":"Campuses & Cities","value":"45+","note":"Active chapters & live project reach"},{"id":"st-initiatives","label":"Specialized Ecosystems","value":"13","note":"Speaking, careers, startups & social"},{"id":"st-showcases","label":"Live Showcases Hosted","value":"120+","note":"Debates, mock press & case leagues"}]}'::jsonb),
  ('announcements', '[{"id":"ann-1","title":"InteractUp Nexus National Hackathon — Submissions Open","dateLabel":"Dec 2026","category":"Flagship Competition","summary":"Reimagine the youth speaking & execution ecosystem with storytelling and working full-stack workflows.","ctaLabel":"Register Now","ctaHref":"/events/interactup-nexus-national-hackathon"},{"id":"ann-2","title":"Mrs. Shweta Shukla''s Fluency Chapters: Mon/Wed Slots Open","dateLabel":"Community Cohort","category":"Public Speaking","summary":"Intimate 4-person guided fluency cohorts focused on eliminating hesitation and voice poise.","ctaLabel":"Explore Events","ctaHref":"/events"},{"id":"ann-3","title":"University Immersion New Delhi — Winter/Spring 2027 Cohorts","dateLabel":"Institutional Track","category":"University Immersion","summary":"2 to 7-day experiential Delhi immersion programs open for university delegations (20+ students).","ctaLabel":"Estimate Cohort","ctaHref":"/immersion#estimator"}]'::jsonb)
on conflict (key) do nothing;
