const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const defaultCategory = {
    id: 'general',
    label: 'Event',
    icon: 'fa-calendar-days',
    badgeClass: 'bg-gray-100 text-gray-800 border-gray-200'
};

const timeOptions = {
    hour: 'numeric',
    minute: '2-digit'
};

// Parses local date/time strings without UTC conversion.
const parseLocalDateTime = value => {
    if (!value) return null;

    const [dateValue, timeValue = '00:00:00'] = value.split('T');
    const [year, month, day] = dateValue.split('-').map(Number);
    const [hour = 0, minute = 0, second = 0] = timeValue.split(':').map(Number);

    return new Date(year, month - 1, day, hour, minute, second);
};

// Converts a Date object to YYYY-MM-DD.
const getDateKey = date => {
    if (!date) return '';

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

// Gets the YYYY-MM-DD key from a calendar event.
const getEventDateKey = event => getDateKey(parseLocalDateTime(event.start));

// Gets the current Pacific date parts.
const getPacificTodayParts = () => {
    return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric'
    }).formatToParts(new Date()).reduce((parts, part) => {
        if (part.type !== 'literal') {
            parts[part.type] = parseInt(part.value, 10);
        }

        return parts;
    }, {});
};

// Gets today as YYYY-MM-DD in Pacific time.
const getPacificTodayKey = () => {
    const today = getPacificTodayParts();

    return `${today.year}-${String(today.month).padStart(2, '0')}-${String(today.day).padStart(2, '0')}`;
};

// Formats YYYY-MM-DD as a readable date.
const formatDateKey = dateKey => {
    const date = parseLocalDateTime(`${dateKey}T00:00:00`);
    if (!date) return '';

    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });
};

// Checks whether a stored date value includes a time component.
const hasTimeComponent = value => typeof value === 'string' && value.includes('T');

// Formats a time while keeping AM or PM attached to the numeric time.
const formatTime = date => {
    if (!date) return '';

    return date
        .toLocaleTimeString('en-US', timeOptions)
        .replace(':00', '')
        .replace(/\s+(AM|PM)$/i, '\u00A0$1');
};

// Formats an event's available start or start/end time.
const formatEventTime = event => {
    if (event.allDay) return '';

    const start = parseLocalDateTime(event.start);
    const end = parseLocalDateTime(event.end);

    if (!start || !hasTimeComponent(event.start)) return '';

    const startTime = formatTime(start);

    if (!end || !hasTimeComponent(event.end)) {
        return startTime;
    }

    return `${startTime} – ${formatTime(end)}`;
};

// Formats one date into the parts used by an event date rail.
const getEventDisplayDateParts = date => ({
    month: date.toLocaleDateString('en-US', {
        month: 'short'
    }).toUpperCase(),
    day: String(date.getDate()),
    weekday: date.toLocaleDateString('en-US', {
        weekday: 'short'
    })
});

// Formats event date parts, including a multi-day range when present.
const formatEventDateParts = event => {
    const start = parseLocalDateTime(event.start);
    const end = parseLocalDateTime(event.end);

    if (!start) {
        return {
            isRange: false,
            start: {
                month: '',
                day: '',
                weekday: ''
            },
            end: null,
            time: ''
        };
    }

    const isRange = Boolean(
        end &&
        getDateKey(start) !== getDateKey(end)
    );

    return {
        isRange,
        start: getEventDisplayDateParts(start),
        end: isRange
            ? getEventDisplayDateParts(end)
            : null,
        time: formatEventTime(event)
    };
};

// Formats a full event date or date range.
const formatEventDate = event => {
    const start = parseLocalDateTime(event.start);
    const end = parseLocalDateTime(event.end);

    if (!start) return '';

    const isRange = Boolean(
        end &&
        getDateKey(start) !== getDateKey(end)
    );
    const timeText = formatEventTime(event);
    let dateText;

    if (isRange) {
        const sameYear =
            start.getFullYear() === end.getFullYear();

        const startText = start.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: sameYear ? undefined : 'numeric'
        });

        const endText = end.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });

        dateText = `${startText} – ${endText}`;
    } else {
        dateText = start.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    }

    return timeText
        ? `${dateText} · ${timeText}`
        : dateText;
};

// Formats an internal date key for holiday summaries.
const formatHolidaySummaryDate = dateKey => {
    const date = parseLocalDateTime(`${dateKey}T00:00:00`);

    return date
        ? date.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        })
        : '';
};

// Builds official holidays, preferring the federal category when jurisdictions overlap.
const getOfficialHolidayEvents = () => {
    const holidaysByDate = new Map();

    const addHoliday = ({
        definition,
        date,
        observedDate = null,
        jurisdiction
    }) => {
        if (!definition || !date) return;

        const existing = holidaysByDate.get(date);

        if (!existing) {
            holidaysByDate.set(date, {
                definition,
                date,
                observedDate,
                jurisdictions: new Set([jurisdiction])
            });

            return;
        }

        existing.jurisdictions.add(jurisdiction);

        if (jurisdiction === 'federal') {
            existing.definition = definition;
            existing.observedDate = observedDate;
        }
    };

    if (
        typeof federalHolidayDefinitions !== 'undefined' &&
        typeof federalHolidayDatesByYear !== 'undefined'
    ) {
        Object.values(federalHolidayDatesByYear).forEach(dates => {
            Object.entries(dates).forEach(([holidayKey, holidayDate]) => {
                const definition = federalHolidayDefinitions[holidayKey];
                const dateData = typeof holidayDate === 'string'
                    ? { date: holidayDate }
                    : holidayDate;

                addHoliday({
                    definition,
                    date: dateData.date,
                    observedDate: dateData.observedDate || null,
                    jurisdiction: 'federal'
                });
            });
        });
    }

    if (
        typeof californiaStateHolidayDefinitions !== 'undefined' &&
        typeof californiaStateHolidayDatesByYear !== 'undefined'
    ) {
        Object.values(californiaStateHolidayDatesByYear).forEach(dates => {
            Object.entries(dates).forEach(([holidayKey, date]) => {
                addHoliday({
                    definition: californiaStateHolidayDefinitions[holidayKey],
                    date,
                    jurisdiction: 'california'
                });
            });
        });
    }

    return [...holidaysByDate.values()].map(holiday => {
        const isFederal = holiday.jurisdictions.has('federal');
        const isCalifornia = holiday.jurisdictions.has('california');
        const summaryParts = [];

        if (isFederal && isCalifornia) {
            summaryParts.push('Federal holiday and California state holiday.');
        } else if (isFederal) {
            summaryParts.push('Federal holiday.');
        } else {
            summaryParts.push('California state holiday.');
        }

        if (
            holiday.observedDate &&
            holiday.observedDate !== holiday.date
        ) {
            summaryParts.push(
                `Observed by most federal employees on ${formatHolidaySummaryDate(holiday.observedDate)}.`
            );
        }

        return {
            id: `official-holiday-${holiday.definition.slug}-${holiday.date}`,
            title: holiday.definition.title,
            category: isFederal
                ? 'federal-holiday'
                : 'california-holiday',
            start: `${holiday.date}T00:00:00`,
            end: `${holiday.date}T23:59:59`,
            timezone: 'America/Los_Angeles',
            summary: summaryParts.join(' '),
            allDay: true,
            showInList: false
        };
    });
};

// Builds common non-government calendar observances.
const getCalendarObservanceEvents = () => {
    const observances = [];

    if (
        typeof calendarObservanceDefinitions === 'undefined' ||
        typeof calendarObservanceDatesByYear === 'undefined'
    ) {
        return observances;
    }

    Object.values(calendarObservanceDatesByYear).forEach(dates => {
        Object.entries(dates).forEach(([observanceKey, date]) => {
            const definition =
                calendarObservanceDefinitions[observanceKey];

            if (!definition) return;

            observances.push({
                id: `observance-${definition.slug}-${date}`,
                title: definition.title,
                category: 'observance',
                start: `${date}T00:00:00`,
                end: `${date}T23:59:59`,
                timezone: 'America/Los_Angeles',
                summary: definition.summary,
                allDay: true,
                showInList: false
            });
        });
    });

    return observances;
};

// Builds all recurring, single, and holiday events into one sorted array.
const getCalendarEvents = () => {
    const recurringEvents = [];

    const buildRecurringEvent = (set, date) => ({
        id: `${set.id}-${date}`,
        title: set.title,
        calendarLabel: set.calendarLabel || set.title,
        category: set.category,
        start: `${date}T${set.startTime}:00`,
        end: `${date}T${set.endTime}:00`,
        timezone: set.timezone,
        summary: set.summary,
        locationName: set.locationName,
        locationAddress: set.locationAddress,
        room: set.room,
        links: set.links || [],
        showInList: set.showInList,
        isRecurring: true,
        seriesId: set.id,
        repeatLabel: set.repeatLabel || ''
    });

    if (typeof calendarRecurringEventSets !== 'undefined') {
        (calendarRecurringEventSets || []).forEach(set => {
            (set.dates || []).forEach(date => {
                recurringEvents.push(buildRecurringEvent(set, date));
            });
        });
    }

    return recurringEvents
        .concat(typeof calendarSingleEvents !== 'undefined' ? calendarSingleEvents || [] : [])
        .concat(typeof calendarDistrict4L6Events !== 'undefined' ? calendarDistrict4L6Events || [] : [])
        .concat(getOfficialHolidayEvents())
        .sort((a, b) => parseLocalDateTime(a.start) - parseLocalDateTime(b.start));
};

// Gets a known category or the fallback category.
const getCategory = categoryId => {
    if (typeof calendarEventCategories === 'undefined') return defaultCategory;

    return (calendarEventCategories || []).find(category => category.id === categoryId) || defaultCategory;
};

// Checks whether an event belongs in the public event list.
const isPublicEvent = event => event.category !== 'meeting' && event.showInList !== false;

// Checks whether an event has already ended.
const isPastEvent = event => {
    const end = parseLocalDateTime(event.end || event.start);

    return end ? end < new Date() : false;
};

// Checks whether an event is a holiday or general observance.
const isHolidayEvent = event => [
    'federal-holiday',
    'california-holiday',
    'observance'
].indexOf(event.category) !== -1;

// Finds which filter button (from calendarFilterGroups) an event belongs to.
const getFilterGroupId = event => {
    if (typeof calendarFilterGroups === 'undefined') return '';

    const group = (calendarFilterGroups || []).find(item => {
        return (item.categories || []).indexOf(event.category) !== -1;
    });

    return group ? group.id : '';
};

// Pacific time offset from UTC in minutes for a local date and hour.
// Daylight time runs from 2 AM on the second Sunday of March to 2 AM on the first Sunday of November.
const getPacificOffsetMinutes = (year, month, day, hour) => {
    const firstSunday = monthIndex => {
        const weekday = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();

        return 1 + ((7 - weekday) % 7);
    };
    const dstStart = (3 * 100 + firstSunday(2) + 7) * 100 + 2;
    const dstEnd = (11 * 100 + firstSunday(10)) * 100 + 2;
    const stamp = (month * 100 + day) * 100 + hour;

    return stamp >= dstStart && stamp < dstEnd ? -420 : -480;
};

const pad2 = value => String(value).padStart(2, '0');

// Splits a stored "YYYY-MM-DDTHH:MM:SS" value into numbers.
const getLocalParts = value => {
    const [dateValue, timeValue = '00:00:00'] = String(value).split('T');
    const [year, month, day] = dateValue.split('-').map(Number);
    const [hour = 0, minute = 0, second = 0] = timeValue.split(':').map(Number);

    return { year, month, day, hour, minute, second };
};

// Converts a Pacific local time to a UTC Date.
const pacificToUtcDate = value => {
    const p = getLocalParts(value);
    const offset = getPacificOffsetMinutes(p.year, p.month, p.day, p.hour);

    return new Date(Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - offset * 60000);
};

// Formats a Date as a UTC calendar stamp: 20261205T170000Z.
const formatUtcStamp = date => `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`;

// Formats a local date value as 20261205.
const formatDateStamp = value => {
    const p = getLocalParts(value);

    return `${p.year}${pad2(p.month)}${pad2(p.day)}`;
};

// Gets the day after a local date value as 20261213 (calendar all-day events end the next day).
const getNextDateStamp = value => {
    const p = getLocalParts(value);
    const next = new Date(p.year, p.month - 1, p.day + 1);

    return `${next.getFullYear()}${pad2(next.getMonth() + 1)}${pad2(next.getDate())}`;
};

// Formats a Pacific local time as ISO 8601 with its offset, for search engines.
const formatIsoWithOffset = value => {
    const p = getLocalParts(value);
    const offset = getPacificOffsetMinutes(p.year, p.month, p.day, p.hour);

    return `${p.year}-${pad2(p.month)}-${pad2(p.day)}T${pad2(p.hour)}:${pad2(p.minute)}:00${offset === -420 ? '-07:00' : '-08:00'}`;
};

// Treats an event as all-day when it says so or has no time.
const isAllDayEvent = event => Boolean(event.allDay) || !hasTimeComponent(event.start);

// Joins a location name and address without repeating the name.
const getLocationText = event => [event.locationName, event.locationAddress]
    .filter(Boolean)
    .join(', ');

// Builds a Google Maps search link for an event's location.
const getMapsUrl = event => {
    const location = getLocationText(event);

    return location
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`
        : '';
};

// Plain-text description used in calendar files and links.
const getEventDescription = event => {
    const parts = [];

    if (event.summary) parts.push(event.summary);
    if (event.room) parts.push(event.room);
    parts.push('Fallbrook Ranch Lions Club calendar: https://fallbrooklions.org/calendar.html');

    return parts.join('\n\n');
};

// Builds a Google Calendar "add event" link.
const getGoogleCalendarUrl = event => {
    let dates;

    if (isAllDayEvent(event)) {
        dates = `${formatDateStamp(event.start)}/${getNextDateStamp(event.end || event.start)}`;
    } else {
        const start = pacificToUtcDate(event.start);
        const end = event.end && hasTimeComponent(event.end)
            ? pacificToUtcDate(event.end)
            : new Date(start.getTime() + 60 * 60 * 1000);

        dates = `${formatUtcStamp(start)}/${formatUtcStamp(end)}`;
    }

    const params = [
        'action=TEMPLATE',
        `text=${encodeURIComponent(event.title)}`,
        `dates=${dates}`,
        `details=${encodeURIComponent(getEventDescription(event))}`,
        `location=${encodeURIComponent(getLocationText(event))}`,
        'ctz=America/Los_Angeles'
    ];

    return `https://calendar.google.com/calendar/render?${params.join('&')}`;
};

// Escapes text for a calendar (.ics) file.
const escapeIcsText = value => String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');

// Folds long calendar-file lines at 73 characters, as the format expects.
const foldIcsLine = line => {
    const parts = [];
    let rest = line;

    while (rest.length > 73) {
        parts.push(rest.slice(0, 73));
        rest = ' ' + rest.slice(73);
    }

    parts.push(rest);

    return parts.join('\r\n');
};

// Builds the text of a calendar (.ics) file that phones and computers can import.
const buildIcsFile = event => {
    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Fallbrook Ranch Lions Club//Events Calendar//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:${event.id}` + '@' + 'fallbrooklions.org',
        `DTSTAMP:${formatUtcStamp(new Date())}`
    ];

    if (isAllDayEvent(event)) {
        lines.push(`DTSTART;VALUE=DATE:${formatDateStamp(event.start)}`);
        lines.push(`DTEND;VALUE=DATE:${getNextDateStamp(event.end || event.start)}`);
    } else {
        lines.push(`DTSTART:${formatUtcStamp(pacificToUtcDate(event.start))}`);

        if (event.end && hasTimeComponent(event.end)) {
            lines.push(`DTEND:${formatUtcStamp(pacificToUtcDate(event.end))}`);
        }
    }

    lines.push(`SUMMARY:${escapeIcsText(event.title)}`);
    lines.push(`DESCRIPTION:${escapeIcsText(getEventDescription(event))}`);

    if (getLocationText(event)) {
        lines.push(`LOCATION:${escapeIcsText(getLocationText(event))}`);
    }

    lines.push('URL:https://fallbrooklions.org/calendar.html');
    lines.push('END:VEVENT');
    lines.push('END:VCALENDAR');

    return lines.map(foldIcsLine).join('\r\n') + '\r\n';
};

// Turns an event title into a safe file name.
const getEventFileName = event => `${String(event.title || 'event')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'event'}.ics`;

// Builds schema.org Event data so search engines can show upcoming events.
const buildEventStructuredData = events => events
    .filter(event => event.locationName || event.locationAddress)
    .map(event => {
        const data = {
            '@context': 'https://schema.org',
            '@type': 'Event',
            name: event.title,
            startDate: isAllDayEvent(event)
                ? event.start.slice(0, 10)
                : formatIsoWithOffset(event.start),
            eventStatus: 'https://schema.org/EventScheduled',
            eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
            location: {
                '@type': 'Place',
                name: event.locationName || event.locationAddress,
                address: event.locationAddress || event.locationName
            },
            description: event.summary || event.title,
            organizer: {
                '@type': 'Organization',
                name: 'Fallbrook Ranch Lions Club',
                url: 'https://fallbrooklions.org'
            },
            url: `https://fallbrooklions.org/calendar.html#event-${event.id}`
        };

        if (event.end) {
            data.endDate = isAllDayEvent(event)
                ? event.end.slice(0, 10)
                : formatIsoWithOffset(event.end);
        }

        return data;
    });

window.CalendarUtils = {
    monthNames,
    dayNames,
    parseLocalDateTime,
    getEventDateKey,
    getPacificTodayParts,
    getPacificTodayKey,
    formatDateKey,
    formatEventDateParts,
    formatEventDate,
    getCalendarEvents,
    getCategory,
    isPublicEvent,
    isPastEvent,
    isHolidayEvent,
    getFilterGroupId,
    isAllDayEvent,
    getMapsUrl,
    getGoogleCalendarUrl,
    buildIcsFile,
    getEventFileName,
    buildEventStructuredData
};