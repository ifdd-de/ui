(ifdd-ui-build-release)=
# Build and release

## Image

`Dockerfile` has five stages:

| Stage | Base | Does |
|---|---|---|
| `base` | `node:26-alpine` | additional CA certificates from `certs/` ({ref}`ifdd-ui-setup-certs`) |
| `deps` | `base` | `npm install` |
| `development` | `base` | the Vite dev server on port 3000 (`docker-compose-development.yml`) |
| `builder` | `base` | `npm run build` into `build/` |
| `production` | `nginx:1.30-alpine` | serves `build/` with `nginx.conf` on port 80 |

```bash
docker compose -f docker-compose-production.yml build
```

The production image is tagged
`{{ cookiecutter.ifdd_registry_url }}/{{ cookiecutter.ifdd_ui_prj_slug }}:{{ cookiecutter.ifdd_ui_version }}`.
`src/Env.js` and the private tree in `src/private` are built into it, so
every change of either needs a new image.

## Dependencies

`package.json` names version ranges (`^`); the template ships no lockfile,
because the project name in `package.json` is templated. Every `npm install`
without a lockfile, and so every image build, takes the newest versions
within those ranges. Commit a `package-lock.json` in the instance if builds
must be repeatable.

## Versions

| Value | Here | Source |
|---|---|---|
| version of the instance | `{{ cookiecutter.ifdd_ui_version }}` | template variable `ifdd_ui_version`; `package.json`, image tag, `ifddVersion` in `src/Template.js` |

The scheme is `YY.MM.XY`: X is the variant (0 development/demo, 1 first
production variant, …), Y the attempt; releases before 26.11.11 followed
`YY.MM.N`. The version comes from the template, not from
`.cookiecutter_all.yaml`, so a new template version brings it with
`cruft update`: `src/Template.js` holds it and is not on the skip list. The
`src/Env.js` of an instance from an earlier template still exports an
`ifddVersion`; nothing reads it any more.

## Tests

```bash
npm test           # Vitest, jsdom
npm run build
```

## CI of the instance

`.github/workflows/ci.yml` runs on every push and pull request:

- **test and build**: `npm install`, `npm test`, `npm run build` on Node 26;
- **template drift**: `cruft check` and `cruft diff`, informational.

Both check out submodules, so a private tree mounted as a submodule is
included; without it the build still succeeds and the private tabs are
absent.

## Release

`.github/workflows/release.yml` builds the production image and pushes it to
`ghcr.io/<owner>/<repository>` when a tag `v*` is pushed. It uses the
`GITHUB_TOKEN` of the run. The local image name above
(`{{ cookiecutter.ifdd_registry_url }}/...`) is independent of it.

```{note}
Not tested: the release workflow on GitHub and the image build itself; the
template tests install, test and build the application without Docker.
```
