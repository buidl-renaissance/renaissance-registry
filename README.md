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
```

Responses include `websiteUrl`, `integrationLevel`, and `connectedProtocols`.

## Seed

The first catalog request seeds a handful of known Detroit sites (Events, DJQ, Co.Lab, galleries, gyms, …) if the table is empty.

```bash
yarn db:seed
```
