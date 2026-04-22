# Security Policy

## Sensitive Files

The following files contain secrets and are **gitignored** — never commit them:

| File | Contains |
|------|----------|
| `backend/.env` | `ANTHROPIC_API_KEY`, `OPENAI_API_KEY` |
| `.env` | Any local overrides |

## If You Accidentally Expose an API Key

1. **Immediately revoke the key** in the provider's dashboard:
   - Anthropic: https://console.anthropic.com/settings/keys
   - OpenAI: https://platform.openai.com/api-keys
2. Generate a new key
3. Update your local `backend/.env`
4. If the key was pushed to a public repo, assume it is compromised — revoke even if you delete the commit (git history is public)

## Setting Up Safely

```bash
cp backend/.env.example backend/.env
# Edit backend/.env — this file is gitignored and will never be committed
```

## Reporting a Vulnerability

Open a GitHub issue marked **[SECURITY]** or email the maintainer directly.
Do not include sensitive details in public issue reports.
