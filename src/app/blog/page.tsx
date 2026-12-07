import Link from 'next/link';
import { BookOpen, ArrowRight } from 'lucide-react';
import { PageHero } from '@/components/PageHero';
import { getPublishedPosts } from '../admin/actions';

export const dynamic = 'force-dynamic';

export default async function BlogListing() {
  const posts = await getPublishedPosts();

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto p-4 sm:p-8 space-y-8">
      <PageHero
        eyebrow="Guides & updates"
        title="1xBet Blog"
        description="Latest articles about sports betting, casino games and platform updates."
        icon={BookOpen}
      />

      {posts.length === 0 ? (
        <p className="py-16 text-center text-fg-muted">
          No blog posts published yet. Check back soon.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-xl"
            >
              {post.cover_image ? (
                <div className="aspect-[16/9] overflow-hidden border-b border-ink-200 bg-surface-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.cover_image}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              ) : (
                <div className="panel-navy flex aspect-[16/9] items-center justify-center">
                  <BookOpen className="h-8 w-8 text-brand-300" strokeWidth={1.5} />
                </div>
              )}

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <time dateTime={post.created_at} className="text-xs font-medium text-fg-dim">
                  {new Date(post.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </time>
                <h2 className="mt-2 text-lg font-semibold leading-snug tracking-[-0.01em] text-fg line-clamp-2 transition-colors group-hover:text-brand-600">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted line-clamp-3">
                  {post.excerpt}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-brand-600">
                  Read article
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
