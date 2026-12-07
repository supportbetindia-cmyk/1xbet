'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string | null;
  meta_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export async function getPosts(): Promise<BlogPost[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getPost(id: string): Promise<BlogPost | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return null;
  return data;
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .single();

  if (error) return null;
  return data;
}

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

type SaveResult = { error: string } | void;

const text = (formData: FormData, key: string) => ((formData.get(key) as string | null) ?? '').trim();

function readPost(formData: FormData) {
  const title = text(formData, 'title');
  return {
    title,
    slug: slugify(text(formData, 'slug') || title),
    content: formData.get('content') as string,
    excerpt: text(formData, 'excerpt'),
    cover_image: text(formData, 'cover_image') || null,
    meta_title: text(formData, 'meta_title') || null,
    meta_description: text(formData, 'meta_description') || null,
    canonical_url: text(formData, 'canonical_url') || null,
    published: formData.get('published') === 'true',
  };
}

function invalid(post: ReturnType<typeof readPost>): string | null {
  if (!post.slug) return 'Enter a URL using English letters or numbers.';
  if (post.canonical_url && !/^https?:\/\/[^\s/]+\.[^\s]+$/.test(post.canonical_url)) {
    return 'Canonical URL must be a full address, e.g. https://www.1xbetgames.co/blog/my-post';
  }
  return null;
}

function saveError(error: { code?: string; message: string }) {
  return { error: error.code === '23505' ? 'Another post already uses this URL. Choose a different one.' : error.message };
}

export async function createPost(formData: FormData): Promise<SaveResult> {
  const post = readPost(formData);
  const problem = invalid(post);
  if (problem) return { error: problem };

  const supabase = await createClient();
  const { error } = await supabase.from('posts').insert(post);

  if (error) return saveError(error);
  revalidatePath('/admin');
  revalidatePath('/blog');
  redirect('/admin');
}

export async function updatePost(id: string, formData: FormData): Promise<SaveResult> {
  const post = readPost(formData);
  const problem = invalid(post);
  if (problem) return { error: problem };

  const supabase = await createClient();
  const { error } = await supabase
    .from('posts')
    .update({ ...post, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) return saveError(error);
  revalidatePath('/admin');
  revalidatePath('/blog');
  revalidatePath(`/blog/${post.slug}`);
  redirect('/admin');
}

export async function deletePost(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from('posts').delete().eq('id', id);
  if (error) throw error;
  revalidatePath('/admin');
  revalidatePath('/blog');
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/admin/login');
}
