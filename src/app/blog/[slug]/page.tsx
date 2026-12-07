import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getPostBySlug } from '../../admin/actions';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { PageHero } from '@/components/PageHero';
import { withHeadingIds, type TocItem } from '@/lib/toc';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

function TocList({ toc }: { toc: TocItem[] }) {
  return (
    <ul className="space-y-1 text-sm border-l border-line">
      {toc.map((h) => (
        <li key={h.id}>
          <a
            href={`#${h.id}`}
            className={`block -ml-px border-l border-transparent py-1 leading-snug text-fg-muted hover:text-brand-600 hover:border-brand-500 transition-colors ${
              h.level === 3 ? 'pl-6' : 'pl-3'
            }`}
          >
            {h.text}
          </a>
        </li>
      ))}
    </ul>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  return {
    title: { absolute: post.meta_title || `${post.title} | 1xBet Blog` },
    description: post.meta_description || post.excerpt,
    alternates: { canonical: post.canonical_url || `/blog/${post.slug}` },
  };
}

export default async function BlogPost({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const   post = await getPostBySlug(slug);
  console.log(post)
  if (!post) notFound();

  // The page title is the only <h1>; any H1 typed into the editor becomes an H2.
  // Tables get a scroll wrapper so wide ones scroll instead of overflowing on phones.
  const { html, toc } = withHeadingIds(
    post.content
      .replace(/<(\/?)h1\b/g, '<$1h2')
      .replace(/<table/g, '<div class="overflow-x-auto"><table')
      .replace(/<\/table>/g, '</table></div>'),
  );
  const date = new Date(post.created_at).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted transition-colors hover:text-brand-600"
      >
        <ArrowLeft className="h-4 w-4" />
        All posts
      </Link>

      <div className="mt-4">
        <PageHero eyebrow={`Blog · ${date}`} title={post.title} description={post.excerpt} icon={BookOpen} />
      </div>

      <div className="mt-10 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12">
        {toc.length > 0 && (
          <aside className="hidden lg:block">
            <nav aria-label="Table of contents" className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pb-4">
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.13em] text-ink-500">
                On this page
              </p>
              <TocList toc={toc} />
            </nav>
          </aside>
        )}

        <article className="lg:col-start-2 min-w-0 max-w-3xl">
          {toc.length > 0 && (
            <details className="lg:hidden mb-8 rounded-2xl border border-ink-200 bg-surface-1">
              <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold text-fg">
                Table of contents
              </summary>
              <nav aria-label="Table of contents" className="px-4 pb-4">
                <TocList toc={toc} />
              </nav>
            </details>
          )}

          {post.cover_image && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={post.cover_image}
              alt=""
              className="mb-10 aspect-[2/1] w-full rounded-2xl border border-ink-200 object-cover"
            />
          )}

          <div
            className="prose prose-lg prose-blog max-w-none"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </article>
      </div>
    </main>
  );
}
