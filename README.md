# Gitignore Generator

A fast, open-source browser for finding, previewing, copying and downloading `.gitignore` templates by language, framework or development tool.

## Features

- Search the public GitHub gitignore template catalog.
- Filter templates by language, framework and tools.
- Preview raw template contents before using them.
- Copy contents or download a ready-to-use `.gitignore`.
- Responsive dark interface for desktop and mobile.
- Local fallback for the original Kohana, Objective-C and Rails templates when the GitHub API is unavailable.

## Run locally

This is a static site. Open `index.html` in a browser or serve the repository root with any static HTTP server. No package installation, build step, API key or environment variable is required.

## Data source

Templates are loaded from GitHub's public API:

- `https://api.github.com/gitignore/templates`
- `https://api.github.com/gitignore/templates/{template}`

The original repository templates remain in this repository.

## Deploy

Static hosting configuration:

- Build command: leave empty
- Build output directory: repository root (`/`)
- Install command: leave empty
- Production branch: `master`

For review, deploy `feat/gitignore-generator-preview` as a Preview deployment. Do not promote it to Production before review.

For GitHub Pages, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The workflow validates pull requests but deploys the public site only from `master`.

## Contributing

1. Fork the repository.
2. Create a feature branch.
3. Make focused changes and test on desktop and mobile.
4. Open a pull request with a concise description.

## License

See the repository history and existing template files for their original terms. Individual templates may have their own provenance and licensing.
