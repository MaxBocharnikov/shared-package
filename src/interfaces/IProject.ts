import {Moment} from 'moment';

export type TProjectMemberType = 'user' | 'department';
export type TProjectMemberUserRole = 'chief' | 'deputy_chief' | 'member';

export interface IProjectEditMembersArgs {
    members_to_update: Array<{
        memberId: number,
        memberType: TProjectMemberType,
        memberRole: TProjectMemberUserRole,
    }>,
    members_to_delete: Array<{
        memberId: number,
        memberType: TProjectMemberType,
    }>
}

export interface IProjectMember {
    memberType: TProjectMemberType;
    memberId: number;
    memberRole: TProjectMemberUserRole;
    createdAt: Moment;
    updatedAt: Moment;
}

export interface IProject {
    id: number;
    spaceId: number;
    title: string;
    canEdit?: boolean;
    canAssignChiefAndDeputies?: boolean;
    canDelete?: boolean;
    members: IProjectMember[];
}