# Changelog

The version scheme follows the other IFDD templates: `YY.MM.XY`, X is the
variant (0 development/demo, 1 first production variant, …), Y the attempt;
releases before 26.11.11 followed `YY.MM.N`.

## [26.12.14] - 2026-12-31

- Version aligned across all ifdd-de repositories (26.12.14).
- `ifdd_ui_version` 26.12.14.
- Dependencies raised: react-admin 5.15.9, MUI 9.6, TanStack Query 5.109,
  Vite 8.4, Vitest 5.1 and others.
- The image build tries npm downloads up to five times again.
- CI: apt no longer reads the Microsoft packages of the runner image, which
  sometimes answer 403; downloads are tried again.

## [26.12.13] - 2026-12-31

- Version aligned across all ifdd-de repositories (26.12.13).
- `ifdd_ui_version` 26.12.13.
- With `realm` in `ifdd_ui_other_backends` the links to objects of other
  backends carry their names, asked for at that backend with a token that can
  read names only (`POST /names` of ifdd-be-core).
- Objects of other backends (`ifdd_ui_other_backends`) are links to the UI of
  that backend, in the same window; in a list with own objects they were left
  out before.
- Reference lists with objects of several resources show all of them, one list
  per resource; before, only those of the first resource appeared.
- Formatted text: values of the datatype `rdf:HTML` are shown as such, cleaned
  with DOMPurify; no images, forms or styles of their own.
- Terms of a group (`sh:group` in the vocabulary, `slot_group` in LinkML) are
  shown together below the other values, in a section that is closed at first.
- Links have one colour, `#0b4a8f` (before `#1976d2`), also the chips of
  reference lists, which were black.
- Aspects of your own need no change of the generated code: every aspect of
  `ifdd_ui_aspects` gets its list, show view and menu entry; before, one that
  was not in `src/ifdd/registry.jsx` was left out with a warning in the
  console. Icons come from `src/private/aspects.jsx`, names from
  `src/private/i18n/<locale>.js`.
- The page no longer flickers when the token is renewed. The whole app was
  replaced by "Initializing authentication..." for a moment and built anew,
  which lost open filters and the scroll position. oidc-client-ts renews in the
  background now, ten minutes before the end; `src/auth/TokenRenewal.js` is
  gone. A failed renewal no longer replaces the page by an error while the
  token is still valid.
- Sign-in comes back to the page it started from. A link to an object, e.g. in
  an e-mail, led to the dashboard when the session had expired.

## [26.12.12] - 2026-12-13

- Version aligned across all ifdd-de repositories (26.12.12).
- Embedded objects are shown by type, one component per type in
  `src/ifdd/fields/typed/` with a registry: `qudt:QuantityValue` as before,
  `geo:Feature` (GIS reference) as "identifier (source)", `geo:Geometry` as
  latitude and longitude of a CRS84 point (other geometries as WKT text).
- An embedded object of any other type is shown as compact JSON; before,
  it was left out.
- Translations en/de for the hemispheres and a GIS reference without
  identifier (`ifdd.geo.*`); new tests `tests/typedFields.test.jsx`.
- Version scheme in the texts: `YY.MM.XY` (before `YY.MM.N`).
- A quantity value takes its unit from `qudt:hasUnit`; the QUDT 3.5.4 schema
  defines no `qudt:unit`, which is no longer read. Data with `qudt:unit` shows
  the number without unit.

## [26.12.11] - 2026-12-11

- Version aligned across all ifdd-de repositories (26.12.11).
- `ifdd_ui_version` 26.12.11.
- New rendered file `src/Template.js` with the values of the template
  variables that the instance does not change. It is not on the skip list, so
  `cruft update` keeps it current.
- The client roles that open the aspects are no longer fixed in
  `src/permissions.js`. They come from the variables `ifdd_be_role_nodes_read`,
  `ifdd_be_role_nodes_write` and `ifdd_keycloak_role_nodes_priv`, which the be
  and keycloak templates share, through `src/Template.js`; the hook accepts
  letters, digits, `.`, `_` and `-` only. Before, an installation with other
  role names showed no aspects. Defaults unchanged. Fixture `single-aspect`
  renders other names; new tests `permissions.test.jsx`, `version.test.jsx`.
- `ifddVersion` moved from `src/Env.js` to `src/Template.js`. `src/Env.js`
  is on the skip list, so the dashboard showed the version of the template the
  instance was generated from, also after `cruft update`. The `ifddVersion` in
  the `src/Env.js` of an existing instance is no longer read.

## [26.11.11] - 2026-11-24

- Version aligned across all ifdd-de repositories: `ifdd_ui_version` 26.11.11.
- CI: GitHub Actions pinned to commit SHAs (version as comment),
  `persist-credentials: false` on every checkout; the same in the workflows of
  the instance (there also raised to the actions' current major versions).

## [26.11.2] - 2026-11-18

- Dashboard: a signed-in user without a read role gets a hint (en, de) instead
  of an empty page; the hint has the role `status`. Test
  `tests/dashboard.test.jsx`; its first case fails with the dashboard of
  26.11.1. Found with the browser tests of `ifdd-de/meta`.
- `.gitignore` of the template repository: legacy `dd4` names removed.
- License line with the e-mail address of the holder.

## [26.11.1] - 2026-11-14

- Setup page: section on several servers: URLs in `src/Env.js`, the CSP of
  this server's proxy must list every origin the UI calls.
- Two instances on one server: they need different `ifdd_ui_prj_name`; the
  directory, the Traefik names and the image name follow it. The template
  CI renders two instances and checks that they share no Traefik or image
  name (`tests/check_two_instances.py`), with a counter-check for the same
  name twice.
- Documentation: the architecture diagram in `docs/en` and `docs/de` is
  PlantUML instead of Mermaid, so it also renders in PDF builds. The Sphinx
  project of the full documentation needs `sphinxcontrib-plantuml`, Java and
  Graphviz instead of `sphinxcontrib-mermaid`. `tests/docs/get_plantuml.sh`
  downloads the pinned PlantUML jar (1.2026.10) for `tests/check_docs.py`; the
  template CI installs Java and Graphviz.
- `ifdd_ui_version` 26.11.1.
- READMEs: a section on the use of large language models; the READMEs no
  longer carry test reports.

## [26.10.3] - 2026-10-30

- Images: `node:26-alpine` (Node 26, the current LTS; was `node:25-alpine`)
  for the Node stages and `nginx:1.30-alpine` (stable; was `nginx:1.29-alpine`)
  for the production stage. CI of the template and of the instance on Node 26
  (was 24); the documentation named Node 24 and nginx 1.27.
- npm ranges raised to the current releases: `@mui/material` and
  `@mui/icons-material` ^9.5.0, `@tanstack/react-query` ^5.105.0, `cytoscape`
  ^3.34.4, `react-admin`, `ra-i18n-polyglot`, `ra-language-english` ^5.15.5,
  `react`, `react-dom` ^19.3.1, `react-router-dom` ^7.18.5; development:
  `@testing-library/dom` ^10.4.2, `@testing-library/user-event` ^14.6.8,
  `@vitejs/plugin-react` ^6.1.2, `jsdom` ^30.1.3, `vite` ^8.3.5, `vitest` ^5.0.5.
- Additional CA certificates for the image build: PEM files in the new
  directory `certs/` (git-ignored except its README, on the recommended skip
  list) are collected by a new stage `base`, on which `deps`, `development`
  and `builder` build, into one bundle, and `NODE_EXTRA_CA_CERTS` points to
  it. Node and npm then trust these CAs in addition to their built-in ones,
  e.g. behind a TLS-intercepting web proxy. Without files nothing changes. The
  build stops on a file with a private key or without a PEM certificate. The
  production image gets neither. Documentation: `setup`, `build-release`,
  `troubleshooting`, `reference`; template check `tests/check_certs.py`.
- `ifdd_ui_version` 26.10.3.
- Documentation check: Sphinx 9.2.0 (`tests/docs/requirements.txt`).
- Upgrade to 26.10.3: `cruft update` brings the `Dockerfile` and
  `certs/README.md`; the build needs the directory `certs/`. Only afterwards add
  `certs` to the skip list in `.cruft.json` by hand; with `certs` on the skip
  list beforehand the directory does not arrive and the build stops with
  `"/certs": not found` (then `mkdir certs`). Rebuild the image.

- Traefik: the router and the service of the UI are named after the project
  slug (`ifdd_ui_prj_slug`) instead of the fixed name `ifdd_ui`, in both
  compose files, so that two UIs behind one proxy do not declare the same
  router. The external proxy network comes from the new shared variable
  `ifdd_proxy_network` (default `proxy-net`) instead of being fixed, in the
  compose network and in `traefik.docker.network`; the pre-generation hook
  checks the name. `tests/check_traefik.py` checks both for every fixture.
- Upgrade: `cruft update`, then recreate the container
  (`docker compose -f docker-compose-production.yml up -d`). Own Traefik
  configuration that refers to `ifdd_ui@docker` must use `<slug>@docker`.
  Instances with another proxy network set it with
  `cruft update --variables-to-update '{"ifdd_proxy_network": "<name>"}'`.

## [26.10.2] - 2026-10-14

- Documentation of the instance in `docs/en` and `docs/de` (Sphinx sources,
  MyST Markdown): index, setup, build and release, operations, security,
  troubleshooting, reference. The instance README is now an entry point with
  a quick start, the links and the license; its former
  sections moved into the documentation.
- `docs` in `.dockerignore`, `docs/_build/` in `.gitignore` of the instance.
- Template CI: `tests/check_docs.py` checks that both languages match and
  build without warnings (`tests/docs/conf.py`, `tests/docs/requirements.txt`).
- This changelog.
