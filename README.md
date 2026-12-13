# Registry

An App Block that lists other App Blocks. Most listings start as **regular websites**. Owners claim them, then connect Renaissance protocols (auth, events, people, collab) when they are ready.

## Idea

1. **Website** — anyone can add a URL. It shows up in the catalog immediately.
2. **Claimed** — the owner signs in and takes the listing.
3. **Connected** — the owner marks protocols live as they wire their site into the rest of the city.

The registry is the on-ramp. Deeper integration is a conversation with the site owner, not a prerequisite.

## Run locally

```bash
cd renaissance/app-blocks/renaissance-registry
cp env.example .env
yarn
yarn db:push
yarn dev
```

Open [http://localhost:3000](http://localhost:3000).

## Routes

| Path | What it is |
| --- | --- |
| `/` | Public catalog |
| `/russell-industrial-center` | Russell Industrial Center block members |
| `/add` | Submit a website (sign-in required) |
| `/b/[slug]` | Listing + integration ladder |
| `/dashboard` | Listings you own or submitted |
| `/app` | Renaissance City entry (auth splash) |

## Public API

Other surfaces (including the Renaissance City app) can read the catalog:

```
GET /api/registry
GET /api/registry?q=yoga&category=fitness&integrationLevel=website
GET /api/registry/{slug}
GET /api/registry/blocks
GET /api/registry/blocks/{slug}

The same members are on the site at `/russell-industrial-center`. Seeded members include Black Heart Gallery ([black-heart-gallery.vercel.app](https://black-heart-gallery.vercel.app/)), Detroit Urban Artifacts ([detroit-urban-artifacts.vercel.app](https://detroit-urban-artifacts.vercel.app/)), What Up Doe Certified ([what-up-doe-certified.vercel.app](https://what-up-doe-certified.vercel.app/)), BJ Stern ([bj-stern.vercel.app](https://bj-stern.vercel.app/)), Detroit Pot Shop ([pot-shop-dusky.vercel.app](https://pot-shop-dusky.vercel.app/)), Ape's Clubhouse ([apes-clubhouse.vercel.app](https://apes-clubhouse.vercel.app/)), and Go Take Media ([go-take-media.vercel.app](https://go-take-media.vercel.app/)), each pointing at that deployed site with its logo.
```

App listings include `websiteUrl`, `integrationLevel`, and `connectedProtocols`.

A **city block** is a place apps can join. Russell Industrial Center is the first one. `GET /api/registry/blocks/russell-industrial-center` returns:

```json
{
  "block": {
    "slug": "russell-industrial-center",
    "name": "Russell Industrial Center",
    "members": [
      {
        "slug": "zenith-studio-wellness",
        "name": "Zenith Studio Wellness",
        "websiteUrl": "https://zenith-studio-wellness.vercel.app/",
        "logoUrl": "https://registry.builddetroit.xyz/block-logos/zenith-studio-wellness.jpg"
      }
    ]
  }
}
```

Each member has a `name`, `websiteUrl`, and `logoUrl` (a real logo image). Signed-in users can register another app with `POST /api/registry/blocks/{slug}/members` and `{ "name", "websiteUrl", "logoUrl" }`.

## Seed

The first catalog request seeds a handful of known Detroit sites (Events, DJQ, Co.Lab, galleries, gyms, …) if the table is empty.

```bash
yarn db:seed
```
