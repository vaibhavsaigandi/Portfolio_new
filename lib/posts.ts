import fs from 'node:fs'
import path from 'node:path'
import { marked } from 'marked'

// Each post is a Markdown file in /posts. The name of the file is its address.
export type Post = { slug: string; title: string; date: string; summary: string; tags: string[]; minutes: number; html: string }

const dir = path.join(process.cwd(), 'posts')

function parse(file: string): Post {
  const raw = fs.readFileSync(path.join(dir, file), 'utf8').replace(/\r\n/g, '\n')
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  const meta: Record<string, string> = {}
  for (const line of (match?.[1] ?? '').split('\n')) {
    const i = line.indexOf(':')
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '')
  }
  const body = match?.[2] ?? raw
  const slug = file.replace(/\.md$/, '')
  return {
    slug,
    title: meta.title ?? slug,
    date: meta.date ?? '1970-01-01',
    summary: meta.summary ?? '',
    tags: (meta.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean),
    minutes: Math.max(1, Math.round(body.split(/\s+/).length / 220)),
    html: marked.parse(body, { async: false }) as string,
  }
}

export function allPosts(): Post[] {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map(parse)
    .filter((p) => p.date <= new Date().toISOString().slice(0, 10))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

export const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
