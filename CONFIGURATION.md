# Runtime configuration

Set JWT_SECRET in the backend environment or local .env before startup. Use a private random value of at least 32 bytes. Changing it invalidates existing tokens.

SMS resets require TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_FROM. Five wrong codes disable verification until the original 15-minute expiry. The database upgrades automatically on startup.

Set VITE_API_BASE_URL when building the frontend to use a separate API origin. By default development uses http://localhost:3000 and production uses same-origin paths. Route those paths to the backend when deploying behind a proxy. Keep secrets out of Vite variables.
