# Contributing to StratosAI

Thank you for your interest in contributing! This document covers the development workflow.

## Development Setup

```bash
git clone https://github.com/your-org/stratos-ai.git
cd stratos-ai
cp .env.example .env  # Fill in your keys
npm run docker:up     # Start ChromaDB
npm install && npm run dev
```

## Project Conventions

- **Backend**: ES modules (`import`/`export`). Express routes in `/backend/routes/`, business logic in `/backend/services/`.
- **Frontend**: React functional components with hooks. TailwindCSS utility classes only — no inline styles.
- **Formatting**: No Prettier/ESLint config enforced — match the surrounding code style.

## Pull Request Guidelines

1. Fork the repo and create a branch: `git checkout -b feat/your-feature`
2. Keep PRs focused — one feature or fix per PR
3. Test the full 5-step flow before submitting
4. Update `.env.example` if you add new environment variables
5. No breaking changes to the existing API surface without discussion

## Adding a New Industry Vertical

Edit `frontend/src/constants/industry.js` — add the industry key with departments and sub-departments.

Then update `backend/services/analysisService.js` — add the compliance flags array to `COMPLIANCE_MAP`.

## Adding a New Export Format

Add a function to `frontend/src/utils/export.js` and a new `ExportCard` in `Step5Export.jsx`.

## Reporting Issues

Please include:
- OS and Node version
- Steps to reproduce
- Expected vs actual behavior
- Relevant error logs from the backend terminal

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
