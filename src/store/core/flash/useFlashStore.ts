import {create} from 'zustand';
import {immer} from 'zustand/middleware/immer';
import {v4 as uuid} from 'uuid';


export enum EFlashPosition {
    leftTop,
    rightTop,
    leftBottom ,
    rightBottom,
}

export enum EFlashType {
    info, //default
    success,
    warning,
    error,
    neutral,
}

type TFlashPartText = string | { text: string; link: string; external?: boolean } | {
    text: string;
    onClick: () => void
}
export type TFlashText = TFlashPartText | TFlashPartText[];

export interface IFlashItem {
    id: string;
    type: EFlashType;
    title?: TFlashText;
    position?: EFlashPosition;
    description?: TFlashText;
    closeInMs?: number | null;
    actions?: {
        accept?: { text: string; onClick?(): void };
        decline?: { text: string; onClick?(): void };
    }
    progressiveBarPercentage?: number;
    scope: string;
    iconId?: string;
}

interface FlashState {
    list: IFlashItem[];
    add: (i: Omit<IFlashItem, 'id'>) => void;
    remove: (id: string) => void;
}

export const useFlashStore = create<FlashState>()(
    immer((set, get) => ({
        list: [],
        add: ({ closeInMs = 3000, position = EFlashPosition.rightBottom, ...others }) => {
            const id = uuid();
            set(s => { s.list.push({ id, closeInMs, position, ...others }); });
            if (closeInMs) {
                setTimeout(() => get().remove(id), closeInMs);
            }
        },
        remove: id =>
            set(s => { s.list = s.list.filter(f => f.id !== id);}),
    })),
);
