import DeveloperBoardTwoToneIcon from '@mui/icons-material/DeveloperBoardTwoTone';
import FunctionsIcon from '@mui/icons-material/Functions';
import LocationCityIcon from '@mui/icons-material/LocationCity';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import FolderSpecialIcon from '@mui/icons-material/FolderSpecial';
import LabelImportantIcon from '@mui/icons-material/LabelImportant';

import {ifddAspects} from '../Env';
import {createAspectList} from './resources/createAspectList';
import {createAspectShow} from './resources/createAspectShow';

/**
 * Built-in aspects: their REST resource and icon.
 *
 * Which aspects an instance exposes is decided by ifddAspects in Env.js, so
 * enabling an aspect is a configuration change, not a code change. The tabs
 * of a record are generic, one per context (tab/contextTab.jsx).
 *
 * Aspects of your own get their icon in src/private/aspects.jsx (see the
 * README there). An aspect without any entry is shown too, with a plain icon:
 * its records are data of the backend like all others.
 */
const REGISTRY = {
    product: {resource: 'products', icon: DeveloperBoardTwoToneIcon},
    function: {resource: 'functions', icon: FunctionsIcon},
    location: {resource: 'locations', icon: LocationCityIcon},
    organisation: {resource: 'organisations', icon: AccountTreeIcon},
    project: {resource: 'projects', icon: FolderSpecialIcon},
};

const privateModules = import.meta.glob('../private/aspects.{js,jsx}', {eager: true});

const privateEntries = Object.assign({}, ...Object.values(privateModules).map(module => module.default || {}));

/** Resource and icon of an aspect; the private tree wins over the built-in entry. */
export const entryOf = (aspect, own = privateEntries) => ({
    resource: `${aspect}s`,
    icon: LabelImportantIcon,
    ...REGISTRY[aspect],
    ...own[aspect],
});

export const aspects = ifddAspects.map(aspect => {
    const {resource, icon} = entryOf(aspect);
    return {
        aspect,
        resource,
        icon,
        list: createAspectList({resource, aspect}),
        show: createAspectShow({resource, aspect, icon}),
    };
});
