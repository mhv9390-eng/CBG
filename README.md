# CBG Browser Game Hub

A lightweight browser gaming site inspired by portals like CrazyGames, powered by the GameMonetize JSON feed.

## Features

- Server-side proxy endpoint for the GameMonetize feed (`/api/games`) to avoid CORS issues.
- Homepage with:
  - Search by game title
  - Category filtering
  - Paged browsing
  - In-page modal game player using iframe

## Run locally

```bash
npm install
npm start
```

Then open: <http://localhost:3000>

## Feed source

This project consumes:

- <https://gamemonetize.com/feed.php?format=0&num=50&page=1>
