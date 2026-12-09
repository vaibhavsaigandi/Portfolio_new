import '@fontsource/patrick-hand'
import Link from 'next/link'
import type { Metadata } from 'next'
import BlogHeader from '../../components/BlogHeader'
import { allPosts, formatDate } from '../../lib/posts'
import { blog } from '../../lib/blog'

export const metadata: Metadata = {
  title: `${blog.name}`,
  description: blog.tagline,
  alternates: { types: { 'application/rss+xml': '/blog/rss' } },
}

export default function BlogIndex() {
  const posts = allPosts()
  return (
    <>
      <BlogHeader />
      <main className="blog">
        <h1>{blog.name}</h1>
        <p className="lead">{blog.tagline}</p>
        {posts.length === 0 ? (
          <p className="empty">No posts yet.</p>
        ) : (
          <ul className="posts">
            {posts.map((p) => (
              <li key={p.slug} className="card">
                <h2><Link href={`/blog/${p.slug}`}>{p.title}</Link></h2>
                <p className="meta">{formatDate(p.date)} · {p.minutes} min read</p>
                {p.summary && <p>{p.summary}</p>}
                {p.tags.length > 0 && <p className="tags">{p.tags.map((t) => <span key={t}>{t}</span>)}</p>}
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  )
}
