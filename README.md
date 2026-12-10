## Experimentation

- It uses nest to run the backend, `main.ts` starts the app on port 3000, turns on CORS for the frontend and serves Swagger docs at `/api`
- Users module has a controller (routes) and `UserService` (logic), names are stored in-memory in a `Map`, so they are lost on restart
- `POST /users/create` adds a name (validated with a `class-validator` DTO), `GET /users` lists names with how many times each was added
- The project is ESM, so relative imports end in `.js` and tests run on Vitest (`vi.fn()`, not `jest.fn()`)
- `POST /users/:name/avatar` uploads an image (max 5 MB), `sharp` resizes it to 256x256 `.webp` and saves it as `<name>.webp`
- `GET /users/:name/avatar` shows the image in the browser, 404 if it doesn't exist
- Names become file names, so only `A-Z a-z 0-9 - _` are allowed, this stops path tricks like `../../app`
- nest js inbuilt package (`@nestjs/storage`) allows to read/put the object file directly in the s3 bucket, or a local folder (`storage/avatars/`) with the same code
- The current limitation is the permission set I have is limited to 4 hours, due to which I have to
scp the env every time to the ec2 instance (an IAM role on the instance would fix this)

```
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_SESSION_TOKEN=

# Avatar storage (remove STORAGE_DRIVER to use the local folder instead)
STORAGE_DRIVER=s3 ## if not mentioned, picks the local storage to store the files
S3_AVATARS_BUCKET=bipul-test-bucket-ssia
AWS_REGION=us-east-1
```

- Dockerfile is multi-stage, first stage installs and builds, second stage copies only `dist/` and production `node_modules` and runs as the non-root `node` user, so the image is smaller and safer
- `compose.yaml` runs it locally with `docker compose up --build`
- the pipeline runs on every push / PR:
  - test: `npm ci`, lint, unit tests, e2e tests, build
  - docker: only on push to `main` and if tests pass, builds the image and pushes it to docker hub as `latest` and the commit sha
  - deploy: SSHes into EC2, pulls the new image, replaces the old container and checks `curl localhost:3000` responds
- secrets are not in the repo, they're in GitHub (Settings → Secrets and variables → Actions): `DOCKERHUB_TOKEN`, `EC2_SSH_KEY` as secrets and `DOCKERHUB_USERNAME`, `EC2_USER`, `EC2_HOST` as variables
- on EC2 the container only listens on `127.0.0.1:3000`, so it's not reachable from the internet directly
- Caddy sits in front as a reverse proxy for `api.bipullamsal.com.np` and handles HTTPS
- the container reads its env from `~/walterwalter.env` on the server
- the frontend is a separate Vite site in `frontend/` (plain HTML/CSS/JS), not part of the docker image, deployed on Cloudflare
- the frontend reads the backend URL from `VITE_API_URL` and falls back to `http://localhost:3000`
- the browser blocked "mixed content" when the https frontend called the http backend IP, that's why the backend needs HTTPS through Caddy and the domain
- the frontend env is baked in at build time, so changing it needs a new build / push to take effect
