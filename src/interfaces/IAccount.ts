import {Moment} from 'moment';

export interface IAccountSchedule {
    start: string;
    end: string;
}

export enum EAccountRank {
    specialist = 'specialist',
    deputyChief = 'deputy_chief',
    chief = 'chief',
}

export enum EAccountStatus {
    active = 'active',
    pending = 'pending',
}

export enum EAccountContact {
    socialMedia = 'socialMedia',
    phone = 'phone',
    email = 'email',
}

export interface IAccountDepartment {
    id: number;
    title?: string;
    taskSpaceId?: number;
}

export interface IAccountInvite {
    expiryDate: Moment;
    verifyCode: string;
}

interface IAccountBase {
    id: number;
    firstName: string;
    secondName: string;
    middleName?: string | null;
    rank: EAccountRank;
    position: string;
    avatar?: string | null;
}

export interface IAccount extends IAccountBase {
    avatarWithoutDomain?: string | null;
    department: IAccountDepartment;
    canEdit?: boolean;
    canDelete?: boolean;
    status?: EAccountStatus;
    invite?: IAccountInvite;
}

export interface IAccountFull extends IAccount {
    mail: string;
    description?: string;
    timezone?: string;
    city?: string;
    hobbies: string;
    schedule: IAccountSchedule[][];
    contacts: {service: EAccountContact, source: string}[];
    birthDate?: Moment;
    createdAt: Moment;
}

export interface IProfile extends IAccountFull {
    unreadMessagesCount: number;
}

export interface IAccountShort extends IAccountBase {
}

export enum EUsersListSort {
    rank = 'rank',
    secondName = 'second_name',
    birthDate = 'birth_date',
    createdAt = 'created_at',
}

export enum EUsersListSortDirection {
    ASC = 'ASC',
    DESC = 'DESC'
}

export interface IUserServiceFilters {
    createAllowedFields: string[];
    createRequiredFields: string[];
    editAllowedFields: string[];
    editRequiredFields: string[];
}

export interface IUserServiceFiltersByUser {
    editAllowedFields: string[];
}

export interface IInviteData {
    firstName: string;
    birthDate?: Moment;
    timezone?: string;
    city?: string;
}

export interface IInviteUserLinkData {
    inviteLink: string;
    userLink: string;
    fullName: string;
    expiryDate: Moment;
    wasResend?: boolean;
}

