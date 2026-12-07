-- Run this in your Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- Creates the posts table and enables Row Level Security.

create table if not exists public.posts (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content text not null default '',
  cover_image text,
  meta_title text,
  meta_description text,
  canonical_url text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index for the public blog listing (published posts by date)
create index if not exists idx_posts_published on public.posts (published, created_at desc);

-- Index for single-post lookup by slug
create index if not exists idx_posts_slug on public.posts (slug) where published = true;

-- Enable RLS
alter table public.posts enable row level security;

-- Public read: anyone can read published posts (the blog pages)
create policy "Public can read published posts"
  on public.posts for select
  using (published = true);

-- Authenticated full access: admin users can do anything
create policy "Authenticated users have full access"
  on public.posts for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
