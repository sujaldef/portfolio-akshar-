# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)

# portfolio-akshar-

## Vercel deployment notes (important)

This project stores large video assets using Git LFS. The Vercel build must fetch LFS objects, otherwise deployed videos become pointer text files and will not play.

The repository includes this in [vercel.json](vercel.json):

```json
"buildCommand": "git lfs pull && npm run build"
```

If your Vercel build logs show Git LFS errors, switch to one of these options:

1. Host videos on a media CDN (Cloudinary, Mux, Bunny, Cloudflare R2 + Stream).
2. Keep only lightweight poster images in this repo and serve videos by URL.

## Media performance notes

Some source files are very large (for example one video is over 500 MB). Instant loading is not possible for files of that size over typical mobile or 4G networks.

The frontend now reduces initial load by:

1. Lazy-loading video sources only when cards come near viewport.
2. Rendering gallery items in batches with a Load More button.
3. Applying immutable cache headers for built assets on Vercel.

For truly fast playback without visible quality loss, use adaptive streaming (HLS/DASH) from a media CDN and keep per-rendition bitrates optimized.
