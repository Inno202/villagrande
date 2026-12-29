# Villa Grande Luxury Accommodation

The website for Villa Grande in Welkom, Free State. Built with [Astro](https://astro.build); it produces plain static files that any web host can serve.

## Work on it

```
npm install
npm run dev      # local preview
npm run check    # type checks
npm test         # booking message and date tests
npm run build    # finished site in dist/
```

Node 22.18 or newer is needed.

## Where things are

| To change | Open |
| --- | --- |
| Phone, email, address, check-in times, Facebook link | `src/data/site.ts` |
| Room names, descriptions, features and photos | `src/data/rooms.ts` |
| Photo descriptions | `src/data/photos.ts` |
| Facilities, gallery selection, home page wording | `src/pages/index.astro` |
| Colours and type | `src/styles/site.css` |

## Photos

Photos live in Cloudinary (cloud `dpvkfc93p`, folder `villamedia`). To add one:

```
npm run upload -- path/to/photo.jpg new-room-bed
```

Then list it in `src/data/photos.ts` and use it in a room or the gallery.

## Going live

Set `SITE_URL` to the real address when building, so canonical links and the sitemap are created. Set `BASE_PATH` as well if the site sits in a sub-folder. `public/_headers` holds the security headers for Netlify and Cloudflare Pages; other hosts need the same values in their own settings.
