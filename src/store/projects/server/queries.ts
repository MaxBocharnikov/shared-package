import {createUseQuery} from '../../_shared/baseQueries';
import {
    getAllProjects,
} from './api';

const BASE_QUERY_KEY = 'projects';

export const useAllProjects = createUseQuery(
    () => [BASE_QUERY_KEY, 'all'],
    getAllProjects,
);