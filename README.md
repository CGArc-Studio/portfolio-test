# CGArc Studio website

A static site (HTML, CSS, JavaScript). Every text, image and link comes from `data/portfolio.json`.

## Editing content

- `site.hero` — headline, text, buttons, background video (`public/video/hero.mp4`) and the poster image shown while it loads.
- `site.divisions` — the studios shown on the home page (Courses, Game Assets, ArchViz). To add a new one, copy a block, give it a new `id`, `accent` color and `categories`, and give projects that `category`.
- `site.stores`, `site.contact`, `site.nav` — marketplace links, email and social links, menu.
- `projects` — every course, asset pack, ArchViz collection and model. `category` decides where it appears.

## Pages

- `index.html` — home
- `division.html?id=courses` — one studio (courses, gameassets, archviz, or any new id)
- `category.html?id=lighting` — one ArchViz collection
- `product.html?id=8` — one course or asset pack
- `game.html` and `arch.html` forward to the new pages so old links keep working.
