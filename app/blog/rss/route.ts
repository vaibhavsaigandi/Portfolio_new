import { allPosts } from '../../../lib/posts'
import { profile } from '../../../lib/content'
import { blog } from '../../../lib/blog'

export const dynamic = 'force-static'
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function GET() {
  const items = allPosts().map((p) =>
    `<item><title>${esc(p.title)}</title><link>${profile.site}/blog/${p.slug}</link><guid>${profile.site}/blog/${p.slug}</guid><pubDate>${new Date(p.date + 'T12:00:00Z').toUTCString()}</pubDate><description>${esc(p.summary)}</description></item>`).join('')
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(blog.name)}</title><link>${profile.site}/blog</link><description>${esc(blog.tagline)}</description>${items}</channel></rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
