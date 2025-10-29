import {createScopedFlash} from '../../core/flash';

const scope: string = 'projects';

export const projectsFlash = createScopedFlash(scope)