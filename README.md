# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## GitHub Pages

The included GitHub Action publishes the frontend-only game at
`https://YOUR-USERNAME.github.io/reward-designer/`. No server, database,
or API keys are needed.

1. In Lovable, open **Project settings → Git** and connect GitHub. Lovable creates
   a new repository; it cannot connect an existing repository.
2. On GitHub, rename that repository to **reward-designer** if needed
   (**Settings → General → Repository name**). Renaming on GitHub preserves Lovable sync.
3. For free GitHub Pages hosting, make the repository **public**. Private-repository
   Pages requires an eligible paid GitHub plan.
4. In the repository, select **Settings → Pages → Source → GitHub Actions**.
5. Open **Actions → Deploy Reward Designer to GitHub Pages → Run workflow**.
   Subsequent pushes to `main` deploy automatically. If your synced branch has
   another name, update the workflow's `branches` entry to match it.
6. When the workflow succeeds, open the URL shown in the deployment.

The workflow sets `GITHUB_PAGES=true`, builds static HTML and assets in
`dist/client`, and uploads only those files. It verifies that the HTML exists
before deploying. Lovable preview and publishing retain their usual setup.

Connecting Git sync and enabling Pages must be done by the repository owner in
the respective settings; adding this workflow alone does not publish the site.
