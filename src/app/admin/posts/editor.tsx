'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createPost, updatePost, type BlogPost } from '../actions';
import { RichEditor } from './rich-editor';
import { uploadBlogImage } from '@/lib/supabase/upload';

export function PostEditor({ post }: { post?: BlogPost }) {
  const [published, setPublished] = useState(post?.published ?? false);
  const [cover, setCover] = useState(post?.cover_image ?? '');
  const [uploading, setUploading] = useState(false);
  const [slug, setSlug] = useState(post?.slug ?? '');
  const [error, setError] = useState('');
  const isEdit = !!post;

  const onCoverFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      setCover(await uploadBlogImage(file));
    } catch (err) {
      alert('Upload failed: ' + (err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const action = async (formData: FormData) => {
    setError('');
    formData.set('published', String(published));
    const result = isEdit ? await updatePost(post.id, formData) : await createPost(formData);
    if (result?.error) setError(result.error);
  };

  return (
    <div className="min-h-screen bg-[#04121f] text-white">
      <header className="border-b border-[#1a3a5c] bg-[#0a1e33]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/admin" className="text-sm text-[#7cc4f0] hover:text-white transition-colors">
            ← Back to Posts
          </Link>
          <span className="text-sm text-[#4a6a8a]">
            {isEdit ? 'Edit Post' : 'New Post'}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
        <form action={action} className="space-y-6">
          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-xs font-medium text-[#8ba4c0] mb-1.5">
              Title
            </label>
            <input
              id="title"
              name="title"
              defaultValue={post?.title}
              required
              className="w-full px-4 py-3 bg-[#0a1e33] border border-[#1a3a5c] rounded-lg text-white text-lg font-semibold placeholder:text-[#4a6a8a] focus:outline-none focus:border-[#0068b0] focus:ring-1 focus:ring-[#0068b0] transition-colors"
              placeholder="Post title"
            />
          </div>

          {/* URL */}
          <div>
            <label htmlFor="slug" className="block text-xs font-medium text-[#8ba4c0] mb-1.5">
              URL
            </label>
            <div className="flex items-center bg-[#0a1e33] border border-[#1a3a5c] rounded-lg focus-within:border-[#0068b0] focus-within:ring-1 focus-within:ring-[#0068b0] transition-colors">
              <span className="pl-4 text-sm text-[#4a6a8a] whitespace-nowrap select-none">1xbetgames.co/blog/</span>
              <input
                id="slug"
                name="slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-'))}
                className="flex-1 min-w-0 bg-transparent py-3 pr-4 text-sm text-white placeholder:text-[#4a6a8a] focus:outline-none"
                placeholder="leave blank to create it from the title"
              />
            </div>
            {post?.published && slug !== post.slug && (
              <p className="mt-1.5 text-xs text-amber-400">
                This post is live. Changing its URL breaks links to the old address.
              </p>
            )}
          </div>

          {/* Excerpt */}
          <div>
            <label htmlFor="excerpt" className="block text-xs font-medium text-[#8ba4c0] mb-1.5">
              Excerpt
            </label>
            <textarea
              id="excerpt"
              name="excerpt"
              defaultValue={post?.excerpt}
              required
              rows={2}
              className="w-full px-4 py-3 bg-[#0a1e33] border border-[#1a3a5c] rounded-lg text-white text-sm placeholder:text-[#4a6a8a] focus:outline-none focus:border-[#0068b0] focus:ring-1 focus:ring-[#0068b0] transition-colors resize-none"
              placeholder="Short summary shown on the blog listing"
            />
          </div>

          {/* Cover image */}
          <div>
            <label htmlFor="cover_image" className="block text-xs font-medium text-[#8ba4c0] mb-1.5">
              Cover Image <span className="text-[#4a6a8a]">(optional)</span>
            </label>
            <div className="flex gap-2">
              <input
                id="cover_image"
                name="cover_image"
                value={cover}
                onChange={(e) => setCover(e.target.value)}
                className="flex-1 min-w-0 px-4 py-3 bg-[#0a1e33] border border-[#1a3a5c] rounded-lg text-white text-sm placeholder:text-[#4a6a8a] focus:outline-none focus:border-[#0068b0] focus:ring-1 focus:ring-[#0068b0] transition-colors"
                placeholder="Paste an image URL or upload"
              />
              <label
                className={`shrink-0 inline-flex items-center px-4 rounded-lg border border-[#1a3a5c] bg-[#0a1e33] text-sm text-[#7cc4f0] hover:text-white hover:border-[#0068b0] focus-within:ring-1 focus-within:ring-[#0068b0] transition-colors ${
                  uploading ? 'opacity-60 pointer-events-none' : 'cursor-pointer'
                }`}
              >
                {uploading ? 'Uploading…' : 'Upload'}
                <input type="file" accept="image/*" className="sr-only" onChange={onCoverFile} disabled={uploading} />
              </label>
            </div>
            {cover && (
              <div className="mt-3 flex items-end gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover} alt="Cover preview" className="h-32 rounded-lg border border-[#1a3a5c] object-cover" />
                <button
                  type="button"
                  onClick={() => setCover('')}
                  className="text-xs text-[#8ba4c0] hover:text-red-400 transition-colors cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Content */}
          <div>
            <label className="block text-xs font-medium text-[#8ba4c0] mb-1.5">
              Content
            </label>
            <RichEditor name="content" defaultValue={post?.content} />
          </div>

          {/* SEO Settings */}
          <details className="border border-[#1a3a5c] rounded-lg overflow-hidden">
            <summary className="px-4 py-3 bg-[#0a1e33] text-xs font-medium text-[#8ba4c0] cursor-pointer hover:text-white transition-colors select-none">
              SEO Settings <span className="text-[#4a6a8a]">(optional — blank fields use the defaults)</span>
            </summary>
            <div className="px-4 py-4 space-y-4 bg-[#071826]">
              <div>
                <label htmlFor="meta_title" className="block text-xs font-medium text-[#8ba4c0] mb-1.5">
                  Meta Title
                </label>
                <input
                  id="meta_title"
                  name="meta_title"
                  defaultValue={post?.meta_title ?? ''}
                  maxLength={70}
                  className="w-full px-4 py-2.5 bg-[#0a1e33] border border-[#1a3a5c] rounded-lg text-white text-sm placeholder:text-[#4a6a8a] focus:outline-none focus:border-[#0068b0] focus:ring-1 focus:ring-[#0068b0] transition-colors"
                  placeholder="Custom title for search engines (defaults to post title)"
                />
              </div>
              <div>
                <label htmlFor="meta_description" className="block text-xs font-medium text-[#8ba4c0] mb-1.5">
                  Meta Description
                </label>
                <textarea
                  id="meta_description"
                  name="meta_description"
                  defaultValue={post?.meta_description ?? ''}
                  maxLength={160}
                  rows={2}
                  className="w-full px-4 py-2.5 bg-[#0a1e33] border border-[#1a3a5c] rounded-lg text-white text-sm placeholder:text-[#4a6a8a] focus:outline-none focus:border-[#0068b0] focus:ring-1 focus:ring-[#0068b0] transition-colors resize-none"
                  placeholder="Custom description for search engines (defaults to excerpt)"
                />
              </div>
              <div>
                <label htmlFor="canonical_url" className="block text-xs font-medium text-[#8ba4c0] mb-1.5">
                  Canonical URL
                </label>
                <input
                  id="canonical_url"
                  name="canonical_url"
                  type="url"
                  defaultValue={post?.canonical_url ?? ''}
                  className="w-full px-4 py-2.5 bg-[#0a1e33] border border-[#1a3a5c] rounded-lg text-white text-sm placeholder:text-[#4a6a8a] focus:outline-none focus:border-[#0068b0] focus:ring-1 focus:ring-[#0068b0] transition-colors"
                  placeholder={`https://www.1xbetgames.co/blog/${slug || 'your-post-url'}`}
                />
                <p className="mt-1.5 text-xs text-[#4a6a8a]">
                  Leave blank to use this post&apos;s own URL. Only set it if this article copies a page that should rank instead.
                </p>
              </div>
            </div>
          </details>

          {error && (
            <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </p>
          )}

          {/* Publish toggle + Submit */}
          <div className="flex items-center justify-between pt-4 border-t border-[#1a3a5c]">
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <button
                type="button"
                role="switch"
                aria-checked={published}
                onClick={() => setPublished(!published)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  published ? 'bg-emerald-500' : 'bg-[#1a3a5c]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                    published ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
              <span className="text-sm text-[#8ba4c0]">
                {published ? 'Published' : 'Draft'}
              </span>
            </label>

            <button
              type="submit"
              disabled={uploading}
              className="px-6 py-2.5 bg-[#0068b0] hover:bg-[#0b4478] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isEdit ? 'Update Post' : 'Create Post'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
