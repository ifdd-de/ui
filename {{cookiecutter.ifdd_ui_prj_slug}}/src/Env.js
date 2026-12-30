// Single source of configuration for this instance.
// Rendered by cookiecutter at generation time; edit the values here, not in
// scattered environment variables.

export const ifddUrlRest = "{{cookiecutter.ifdd_be_url}}";
export const ifddUrlSchema = "{{cookiecutter.ifdd_schema_url}}";
export const ifddUrlType = "{{cookiecutter.ifdd_type_url}}";
export const ifddUrlUnit = "{{cookiecutter.ifdd_unit_url}}";

export const ifddBackgroundImage = "/Main_IFDD.jpg";
export const ifddDashboardImage = "/Main_IFDD_white.jpg";
export const ifddTitle = "{{cookiecutter.ifdd_ui_title}}";

// Aspects this instance exposes, in the order of the menu. Names and icons of
// aspects of your own: src/private/README.md.
export const ifddAspects = {{cookiecutter.ifdd_ui_aspects}};

// Other backends whose objects this one refers to, each with its own UI and login:
// [{url: "https://rest.south.grid.example.ifdd.de", ui: "https://ui.south.grid.example.ifdd.de", title: "Grid South",
//   realm: "https://id.south.grid.example.ifdd.de/realms/ifdd"}]
// With realm, the names of the objects are asked for there (src/auth/foreignNames.js).
export const ifddOtherBackends = {{cookiecutter.ifdd_ui_other_backends}};

export const ifddShowExplorer = {% if cookiecutter.ifdd_ui_show_explorer == "y" %}true{% else %}false{% endif %};

// OIDC
export const ifddAuthProvider = "{{cookiecutter.ifdd_oidc_provider}}";
export const ifddOidcRealm = "{{cookiecutter.ifdd_oidc_realm}}";
export const ifddOidcClientId = "{{cookiecutter.ifdd_oidc_client_id}}";
