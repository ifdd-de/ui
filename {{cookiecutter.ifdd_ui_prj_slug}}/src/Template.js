// Values of the template variables that the instance does not change: the
// version and the role names shared with the keycloak template (it creates the
// roles) and the be template (it checks them). Rendered by cookiecutter and not
// on the skip list, unlike src/Env.js: `cruft update` keeps them current.
// Change the variables, not this file.

export const ifddVersion = "{{cookiecutter.ifdd_ui_version}}";

export const roleNodesRead = "{{cookiecutter.ifdd_be_role_nodes_read}}";
export const roleNodesWrite = "{{cookiecutter.ifdd_be_role_nodes_write}}";
export const roleNodesPriv = "{{cookiecutter.ifdd_keycloak_role_nodes_priv}}";
