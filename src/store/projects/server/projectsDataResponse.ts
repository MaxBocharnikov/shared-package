import moment from 'moment';
import {IProject, IProjectMember, TProjectMemberType, TProjectMemberUserRole} from '../../../interfaces';


type TMemberRole = 'chief' | 'deputy_chief' | 'member';
type TMemberType = 'user' | 'department';

export interface IProjectMemberToAdd {
    memberType: TProjectMemberType,
    memberId: number,
    memberRole: TProjectMemberUserRole,
}

export interface IProjectMemberResponseItem {
    member_type: TMemberType,
    member_id: number,
    member_role: TMemberRole,
    created_at: string,
    updated_at: string
}

export interface IProjectResponseItem {
    id: number;
    space_id: number;
    title: string;
    acl?: {
        can_edit: boolean;
        can_assign_chief_and_deputies: boolean;
        can_delete: boolean;
    }
    members: IProjectMemberResponseItem[];
}

export function mapProjectResponseMemberToMember(member: IProjectMemberResponseItem): IProjectMember {
    return {
        memberType: member.member_type,
        memberId: member.member_id,
        memberRole: member.member_role,
        createdAt: moment(member.created_at),
        updatedAt: moment(member.updated_at),
    }
}

export function mapProjectResponseToProject(data: IProjectResponseItem): IProject {
    return {
        id: data.id,
        spaceId: data.space_id,
        title: data.title,
        canEdit: data.acl?.can_edit,
        canAssignChiefAndDeputies: data.acl?.can_assign_chief_and_deputies,
        canDelete: data.acl?.can_delete,
        members: data.members.map(mapProjectResponseMemberToMember)
    }
}
