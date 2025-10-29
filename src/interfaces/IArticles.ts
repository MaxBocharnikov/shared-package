import {Moment} from 'moment';
import {IAccountShort} from './IAccount';

export interface IArticleBase {
    id: number;
    title: string;
    status: EArticlesStatus;
    createdAt?: Moment;
    updatedAt?: Moment;
    publishedAt?: Moment;
    author?: IAccountShort;
    editedBy?: IAccountShort;
    publisher?: IAccountShort;
}


export enum EArticlesStatus {
    draft = 'draft',
    published = 'published',
}

export interface IArticleAttachment {
    name: string;
    shortName: string;
    url: string;
    size: number;
    public: boolean;
}

export interface IArticle extends IArticleBase {
    content: string;
    attachments?: IArticleAttachment[];
    articleSpaceId?: number;
}


export interface IArticlesSpace {
    id: number;
    title: string;
    articles?: IArticleBase[];
    spaces?: IArticlesSpace[];
}



export interface IAddArticleArgs {
    title: string;
    content: string;
    articleSpaceId: number;
    status?: EArticlesStatus;
    attachments?: IArticleAttachment[];
}

export interface IEditArticleArgs {
    articleId: string;
    title?: string;
    content?: string;
    articleSpaceId?: number;
    status?: EArticlesStatus;
    attachments?: IArticleAttachment[];
}
