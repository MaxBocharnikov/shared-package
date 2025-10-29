import moment, {Moment} from 'moment';

export enum EDateTimeFormat {
    fullDate = 'fullDate',
    dayMonth = 'dayMonth',
    dayMonthYear = 'dayMonthYear',
    dayMonthShort = 'dayMonthShort',
    timeWithZone = 'timeWithZone',
    timeWithoutZone = 'timeWithoutZone',
    localeLong = 'localeLong'
}


export function convertUTCToMoment(utcTime: string): Moment {
    return moment.utc(utcTime).local();
}

export function convertMomentToUTC(moment: Moment): string {
    return moment.clone().utc().format('YYYY-MM-DD HH:mm:ss');
}

export function isCurrentYear(date: Moment): boolean {
    return date.year() === moment().year();
}

export function parseDateTime(datetime: string | Moment, format: EDateTimeFormat = EDateTimeFormat.fullDate): {
    date: string,
    time: string | null
} {
    const parsedDate = moment.isMoment(datetime) ? datetime : moment(datetime);

    switch (format) {
        case EDateTimeFormat.dayMonth:
            return {
                date: parsedDate.format('DD MMMM'), // Example: 20 мая
                time: null,
            };
        case EDateTimeFormat.dayMonthYear:
            return {
                date: parsedDate.format('DD.MM.YYYY'), // Example: 20.05.1900
                time: null,
            };
        case EDateTimeFormat.timeWithZone:
            return {
                date: '',
                time: parsedDate.format('HH:mm z'), // Example: 15:30 GMT+3
            };
        case EDateTimeFormat.timeWithoutZone:
            return {
                date: '',
                time: parsedDate.format('HH:mm'), // Example: 15:30
            };
        case EDateTimeFormat.dayMonthShort:
            return {
                date: parsedDate.format('DD.MM'), // Example: 20.05
                time: null,
            };
        case EDateTimeFormat.localeLong:
            return {
                date: parsedDate.format('LL'), // Example: 20 мая 1900 (в зависимости от локали)
                time: null,
            };
        case EDateTimeFormat.fullDate:
        default:
            return {
                date: parsedDate.format('DD MMMM YYYY'), // Example: 20 мая 1900
                time: parsedDate.format('HH:mm z'),
            };
    }
};
