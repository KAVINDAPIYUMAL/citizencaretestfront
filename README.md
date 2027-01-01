# Citizen Care — local startup

Install **Node.js 20.19+ or 22.12+**, the **.NET 8 SDK**, and **Docker with Compose v2**. Start Docker Desktop with Linux containers enabled. Bash and curl are also required; on Windows, use **Git Bash**.

From the repository folder:

```bash
bash run.sh
```

The script checks tools, runtimes, Docker availability, and frontend/backend ports before building. It restores and builds the .NET backend, installs the locked frontend dependencies with `npm ci`, and builds React. It then starts PostgreSQL 18, waits for it to be healthy, starts the backend and waits for database connectivity and migrations, and finally starts Vite.

Open **http://localhost:5173**. Swagger is at **http://localhost:5062/swagger**. Backend output is in `.local/api.log`. Press **Ctrl+C** to stop the app and database; database data is preserved in a dedicated Docker volume. Subsequent runs reuse that data.

Local database/JWT settings are generated once in the ignored `.local/run.env` file. Keep this file while reusing the database volume. The launcher uses its own Compose project (`citizen-care-local`) and database port **55433**, separate from any PostgreSQL service already on port 5432. Leave ports **5062**, **5173**, and **55433** available. The script pins the frontend API URL to the backend it starts.

If a terminal closes unexpectedly, stop the managed database with:

```bash
docker compose --env-file .local/run.env -f compose.run.yaml stop
```

This runs the app in local development mode. The existing database seeder creates demonstration accounts: `admin@citizencare.lk` / `Admin@123` and `user@citizencare.lk` / `User@123`.

The API source is in the sibling repository at ../../citizen_care_test_backend/citizencaretestbackend/CitizenCare.API. The launcher uses that repository. Set BACKEND_DIR to override its location (use a Git Bash path). The backend folder retained in this frontend repository is an older copy and is not used by the launcher.

For this migration, the original ignored .local/run.env was copied so the existing citizen-care-local database volume can be reused. Keep that settings file private. Stop the original project's launcher before running this one, since they share ports and the database container.
