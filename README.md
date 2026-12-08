# Portfolio

Next.js (App Router, static export) with React and TypeScript.

    npm install
    npm run dev      # http://localhost:3000
    npm run build    # static site in out/

Most text is in `lib/content.ts`. The "What I do" table and FAQs are in `app/page.tsx`;
the two work projects are in `components/Projects.tsx`.

The 3D character is `components/Scene.tsx` (movement) and `components/index3d.ts` (shapes),
built with Three.js. Without WebGL the flat drawing shows instead.

The black-and-white night theme is the default: `components/NightSky.tsx` draws the backdrop, and the
colours are at the end of `app/globals.css`. The button at the top switches to the day look.

The contact form has no server. It opens a draft in the visitor's email app.

Layout inspired by Easlo's "Personal Portfolio" Notion template. Code and art are original.
