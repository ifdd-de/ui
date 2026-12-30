// An instance keeps its own src/Env.js on an update of the template. One from
// before this setting has no other backends; a named import would not even build.
// Asked with "in", since the mock of a test throws for an entry it does not have.
import * as Env from '../Env';

export const otherBackends = ('ifddOtherBackends' in Env && Env.ifddOtherBackends) || [];
