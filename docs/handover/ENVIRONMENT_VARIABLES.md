# RSR Technologies — Environment Variables

> **Security Note:** Never commit `.env` files or real secrets to version control.

| Variable | Required | Environment | Description |
|---|---|---|---|
| `NODE_ENV` | Yes | Production | Set to `production` |
| `PORT` | Yes | Production | Server port (`10000` on Render, `5000` local) |
| `DATABASE_URL` | Yes | All | PostgreSQL connection string (`?sslmode=require` for external Render connections) |
| `JWT_SECRET` | Yes | All | Long, cryptographically random secret for signing JWT tokens |
| `CLIENT_URL` | Recommended | Production | Comma-separated allowed CORS origins |
| `OPENAI_API_KEY` | Optional | All | OpenAI API key for AI Copilot LLM responses |
| `OPENAI_MODEL` | Optional | All | Model name (default `gpt-4o-mini`) |
| `VITE_DEMO_MODE` | Optional | Dev/Staging | Set `false` in production; `true` only for demo environments |
