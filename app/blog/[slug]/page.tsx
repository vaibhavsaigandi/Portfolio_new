import '@fontsource/patrick-hand'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import BlogHeader from '../../../components/BlogHeader'
import { allPosts, formatDate } from '../../../lib/posts'
import { profile } from '../../../lib/content'

export const dynamicParams = false
export const generateStaticParams = () => allPosts().map((p) => ({ slug: p.slug }))

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = allPosts().find((p) => p.slug === slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.summary,
    openGraph: { type: 'article', title: post.title, description: post.summary, publishedTime: post.date, url: `/blog/${post.slug}` },
    alternates: { canonical: `/blog/${post.slug}` },
  }
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = allPosts().find((p) => p.slug === slug)
  if (!post) notFound()
  const ld = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title, datePublished: post.date,
    description: post.summary, author: { '@type': 'Person', name: profile.name, url: profile.site },
  }
  return (
    <>
      <BlogHeader />
      <main className="blog">
        <article>
          <p><Link href="/blog">All posts</Link></p>
          <h1>{post.title}</h1>
          <p className="meta">{formatDate(post.date)} · {post.minutes} min read</p>
          <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        </article>
      </main>
    </>
  )
}
