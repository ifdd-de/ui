/**
 * Messages for aspects that have none of their own.
 *
 * Name and description of an aspect of your own come from
 * src/private/i18n/<locale>.js (`resources.<resource>.name`); the labels of
 * the list (columns, filters) are the same for every aspect. Without a name
 * the aspect itself is shown, so a menu entry is never a bare message key.
 */
export const completeAspects = (messages, aspects) => {
    const resources = {...messages.resources};
    const shared = resources.products;
    aspects.forEach(({aspect, resource}) => {
        resources[resource] = {
            ...shared,
            name: aspect.charAt(0).toUpperCase() + aspect.slice(1),
            description: '',
            ...resources[resource],
        };
    });
    return {...messages, resources};
};
