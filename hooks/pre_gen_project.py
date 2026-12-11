import re
import sys

PROJECT_SLUG_REGEX = r"^[_a-zA-Z][_a-zA-Z0-9-]+$"

project_slug = "{{ cookiecutter.ifdd_ui_prj_slug }}"

if not re.match(PROJECT_SLUG_REGEX, project_slug):
    print(f"ERROR: {project_slug} is not a valid project slug!")
    sys.exit(1)

# The external network shared with the proxy; it names the network in the
# compose files and in the Traefik label traefik.docker.network.
NETWORK_REGEX = r"^[A-Za-z0-9][A-Za-z0-9_.-]*$"
proxy_network = "{{ cookiecutter.ifdd_proxy_network }}"

if not re.match(NETWORK_REGEX, proxy_network):
    print(f"ERROR: ifdd_proxy_network {proxy_network!r} is not a Docker network name!")
    sys.exit(1)

# Role names shared with the keycloak template (it creates them) and the be
# template (it checks them); src/Roles.js holds them in JavaScript strings.
ROLE_REGEX = r"^[A-Za-z0-9_.-]+$"
roles = {
    "ifdd_be_role_nodes_read": "{{ cookiecutter.ifdd_be_role_nodes_read }}",
    "ifdd_be_role_nodes_write": "{{ cookiecutter.ifdd_be_role_nodes_write }}",
    "ifdd_keycloak_role_nodes_priv": "{{ cookiecutter.ifdd_keycloak_role_nodes_priv }}",
}
for key, value in roles.items():
    if not re.match(ROLE_REGEX, value):
        print(f"ERROR: {key} {value!r}: letters, digits, '.', '_', '-' only!")
        sys.exit(1)
