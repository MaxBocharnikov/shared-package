import {Fetch} from '../../../helpers';
import {
    IProjectResponseItem,
    mapProjectResponseToProject
} from './projectsDataResponse';
import {IProject} from '../../../interfaces';
export const getAllProjects = (signal?: AbortSignal) => {
    return async (): Promise<IProject[]> => {
        const response = await new Fetch<{entities: IProjectResponseItem[]}, Error>(`/api/v1.0/project/all`, signal).get();
        const {data, errorData} = response;
        const entities = data?.entities;
        if (entities !== undefined && Array.isArray(entities)) {
            return entities.map(mapProjectResponseToProject)
        } else {
            throw new Error(errorData?.message);
        }
    };
}