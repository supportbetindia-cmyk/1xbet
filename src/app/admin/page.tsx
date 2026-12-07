import Link from 'next/link';
import { getPosts, deletePost, signOut, type BlogPost } from './actions';
import { DeleteButton, SignOutButton } from './client-buttons';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const posts = await getPosts();

  const published = posts.filter((p) => p.published).length;
  const drafts = posts.filter((p) => !p.published).length;

  return (
    <div className="min-h-screen bg-[#04121f] text-white">
      {/* Top bar */}
      <header className="border-b border-[#1a3a5c] bg-[#0a1e33]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold">📝 Blog Admin</span>
            <span className="text-xs text-[#4a6a8a]">1xBetGames.co</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/posts/new"
              className="px-3 py-1.5 bg-[#0068b0] hover:bg-[#0b4478] text-white text-sm font-medium rounded-lg transition-colors"
            >
              + New Post
            </Link>
            <SignOutButton action={signOut} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Posts', value: posts.length, color: '#0068b0' },
            { label: 'Published', value: published, color: '#059669' },
            { label: 'Drafts', value: drafts, color: '#d97706' },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-[#0a1e33] border border-[#1a3a5c] rounded-xl p-5"
            >
              <p className="text-xs text-[#8ba4c0] mb-1">{s.label}</p>
              <p className="text-3xl font-bold font-mono" style={{ color: s.color }}>
                {s.value}
              </p>
            </div>
          ))}
        </div>

        {/* Posts table */}
        {posts.length === 0 ? (
          <div className="text-center py-16 text-[#4a6a8a]">
            <p className="text-lg mb-2">No blog posts yet</p>
            <Link
              href="/admin/posts/new"
              className="text-[#0068b0] hover:underline text-sm"
            >
              Create your first post →
            </Link>
          </div>
        ) : (
          <div className="bg-[#0a1e33] border border-[#1a3a5c] rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#1a3a5c] text-[#8ba4c0] text-xs uppercase tracking-wider">
                  <th className="text-left px-5 py-3 font-medium">Title</th>
                  <th className="text-left px-5 py-3 font-medium hidden sm:table-cell">Slug</th>
                  <th className="text-center px-5 py-3 font-medium">Status</th>
                  <th className="text-left px-5 py-3 font-medium hidden sm:table-cell">Date</th>
                  <th className="text-right px-5 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr
                    key={post.id}
                    className="border-b border-[#1a3a5c]/50 hover:bg-[#0d2440] transition-colors"
                  >
                    <td className="px-5 py-3 font-medium text-white">
                      {post.title}
                    </td>
                    <td className="px-5 py-3 text-[#4a6a8a] hidden sm:table-cell font-mono text-xs">
                      /{post.slug}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                          post.published
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {post.published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[#4a6a8a] hidden sm:table-cell text-xs">
                      {new Date(post.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/posts/${post.id}`}
                          className="px-2 py-1 text-xs text-[#7cc4f0] hover:text-white transition-colors"
                        >
                          Edit
                        </Link>
                        <DeleteButton id={post.id} action={deletePost} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
