(() => {
    const {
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
        isPastEvent,
        isHolidayEvent,
        getFilterGroupId,
        getMapsUrl,
        getGoogleCalendarUrl,
        buildIcsFile,
        getEventFileName,
        buildEventStructuredData
    } = window.CalendarUtils;

    const {
        getCalendarTemplate,
        getAgendaTemplate,
        getPastEventsTemplate,
        getDayModalTemplate
    } = window.CalendarTemplates;

    // How many months the "Coming Up" list shows at first, and per "Show more" click.
    const MONTHS_PER_PAGE = 3;

    // Remembers what had keyboard focus before the day modal opened.
    let lastFocusedElement = null;

    const sortByStart = (a, b) => parseLocalDateTime(a.start) - parseLocalDateTime(b.start);

    // Reads the starting view from the address (calendar.html?view=month).
    const getViewFromAddress = () => {
        return /[?&]view=month\b/.test(window.location.search) ? 'month' : 'list';
    };

    // Formats a short date such as "Dec 12".
    const formatShortDate = date => date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
    });

    // Joins items as "A, B and C".
    const joinWithAnd = items => {
        if (items.length <= 1) return items.join('');

        return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
    };

    // Creates the Petite Vue calendar view model.
    const calendarApp = () => {
        const events = getCalendarEvents();
        const years = [...new Set(events.map(event => {
            const start = parseLocalDateTime(event.start);

            return start ? start.getFullYear() : null;
        }).filter(Boolean))].sort((a, b) => a - b);
        const pacific = getPacificTodayParts();
        const activeYears = years.length ? years : [pacific.year];
        const activeYear = activeYears.indexOf(pacific.year) !== -1 ? pacific.year : activeYears[0];

        return {
            monthNames,
            dayNames,
            events,
            years: activeYears,
            activeYear,
            activeMonthIndex: activeYear === pacific.year ? pacific.month - 1 : 0,
            todayDateKey: getPacificTodayKey(),
            view: getViewFromAddress(),
            activeFilter: 'all',
            showHolidays: false,
            monthsShown: MONTHS_PER_PAGE,
            modalDateKey: null,
            isDayModalOpen: false,

            // ---------- Filters ----------

            get filterGroups() {
                const groups = typeof calendarFilterGroups !== 'undefined'
                    ? calendarFilterGroups || []
                    : [];
                const upcoming = this.events.filter(event => !isPastEvent(event));

                return groups.filter(group => upcoming.some(event => getFilterGroupId(event) === group.id));
            },

            get activeFilterLabel() {
                const group = this.filterGroups.find(item => item.id === this.activeFilter);

                return group ? group.label : 'All events';
            },

            // Events that pass the current filter buttons and holiday checkbox.
            get filteredEvents() {
                return this.events.filter(event => {
                    if (isHolidayEvent(event)) return this.showHolidays;
                    if (this.activeFilter === 'all') return true;

                    return getFilterGroupId(event) === this.activeFilter;
                });
            },

            setFilter(groupId) {
                this.activeFilter = groupId;
                this.monthsShown = MONTHS_PER_PAGE;
            },

            setView(view) {
                this.view = view;
                this.closeDayModal();

                if (window.history && window.history.replaceState) {
                    const query = view === 'month' ? '?view=month' : '';

                    window.history.replaceState(null, '', window.location.pathname + query);
                }
            },

            // ---------- Coming Up list ----------

            // Upcoming and in-progress events, grouped by month, with repeating events shown once per month.
            get agendaAllMonths() {
                const groups = [];
                const groupByKey = {};
                const today = parseLocalDateTime(`${this.todayDateKey}T00:00:00`);

                this.filteredEvents
                    .filter(event => !isPastEvent(event))
                    .sort(sortByStart)
                    .forEach(event => {
                        const start = parseLocalDateTime(event.start);
                        // Events already in progress are listed under the current month.
                        const listDate = start < today ? today : start;
                        const key = `${listDate.getFullYear()}-${listDate.getMonth()}`;

                        if (!groupByKey[key]) {
                            groupByKey[key] = {
                                key,
                                label: listDate.toLocaleDateString('en-US', {
                                    month: 'long',
                                    year: 'numeric'
                                }),
                                items: [],
                                seriesItems: {}
                            };
                            groups.push(groupByKey[key]);
                        }

                        const group = groupByKey[key];

                        if (event.seriesId && group.seriesItems[event.seriesId]) {
                            group.seriesItems[event.seriesId].moreDates.push(start);
                            return;
                        }

                        const item = {
                            key: event.id,
                            event,
                            moreDates: []
                        };

                        if (event.seriesId) {
                            group.seriesItems[event.seriesId] = item;
                        }

                        group.items.push(item);
                    });

                return groups;
            },

            get agendaMonths() {
                return this.agendaAllMonths.slice(0, this.monthsShown);
            },

            get hasMoreAgendaMonths() {
                return this.agendaAllMonths.length > this.monthsShown;
            },

            showMoreMonths() {
                this.monthsShown += MONTHS_PER_PAGE;
            },

            // "Every Saturday. Also on Dec 12, 19 and 26."
            getRepeatText(item) {
                const label = item.event.repeatLabel;
                const dates = item.moreDates.map(formatShortDate);
                const also = dates.length ? `Also on ${joinWithAnd(dates)}.` : '';

                return [label ? `${label}.` : '', also].filter(Boolean).join(' ');
            },

            // ---------- Earlier this year ----------

            get pastEventsThisYear() {
                const year = getPacificTodayParts().year;

                return this.events
                    .filter(event => {
                        const start = parseLocalDateTime(event.start);

                        return start &&
                            start.getFullYear() === year &&
                            isPastEvent(event) &&
                            !event.isRecurring &&
                            !isHolidayEvent(event);
                    })
                    .sort((a, b) => sortByStart(b, a));
            },

            get pastYear() {
                return getPacificTodayParts().year;
            },

            // ---------- Shared event helpers ----------

            getCategory,
            isPastEvent,
            isHolidayEvent,
            formatEventDate,
            formatEventDateParts,
            getMapsUrl,
            getGoogleCalendarUrl,

            // Gets valid links for an event.
            getVisibleLinks(event) {
                return (event.links || []).filter(link => link && link.href && link.label);
            },

            // Shows a Directions button only when the event does not already have one.
            needsDirectionsLink(event) {
                if (!getMapsUrl(event)) return false;

                return !this.getVisibleLinks(event).some(link => /direction/i.test(link.label));
            },

            // Opens links to other websites in a new tab; links on this site stay in the same tab.
            isExternalLink(link) {
                return /^https?:/i.test(link.href);
            },

            // Downloads a calendar file that phones and computers can add to their calendar app.
            addToCalendar(event) {
                const text = buildIcsFile(event);
                const fileName = getEventFileName(event);

                if (window.navigator && window.navigator.msSaveOrOpenBlob) {
                    window.navigator.msSaveOrOpenBlob(new Blob([text], { type: 'text/calendar' }), fileName);
                    return;
                }

                const blob = new Blob([text], { type: 'text/calendar;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');

                link.href = url;
                link.download = fileName;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            },

            // Checks whether an event has begun but has not yet ended.
            isEventInProgress(event) {
                const start = parseLocalDateTime(event.start);
                const end = parseLocalDateTime(event.end);
                const now = new Date();

                if (!start || now < start) return false;
                if (end) return now <= end;

                return getEventDateKey(event) === this.todayDateKey;
            },

            // Formats the remaining calendar days for an event already in progress.
            getEventTimeRemainingLabel(event) {
                const end = parseLocalDateTime(event.end);

                if (!end) return 'Happening now';

                const today = parseLocalDateTime(`${this.todayDateKey}T00:00:00`);
                const endDate = new Date(end.getFullYear(), end.getMonth(), end.getDate());
                const daysLeft = Math.ceil((endDate - today) / (24 * 60 * 60 * 1000));

                if (daysLeft <= 0) return 'Happening now · last day';
                if (daysLeft === 1) return 'Happening now · 1 day left';

                return `Happening now · ${daysLeft} days left`;
            },

            // ---------- Month grid ----------

            get currentYearIndex() {
                return this.years.indexOf(this.activeYear);
            },

            get isFirstAvailableMonth() {
                return this.currentYearIndex === 0 && this.activeMonthIndex === 0;
            },

            get isLastAvailableMonth() {
                return this.currentYearIndex === this.years.length - 1 && this.activeMonthIndex === 11;
            },

            get canGoToToday() {
                return this.years.indexOf(parseInt(this.todayDateKey.slice(0, 4), 10)) !== -1;
            },

            get visibleCalendarCells() {
                const cells = [];
                const firstDay = new Date(this.activeYear, this.activeMonthIndex, 1).getDay();
                const daysInMonth = new Date(this.activeYear, this.activeMonthIndex + 1, 0).getDate();

                for (let i = 0; i < firstDay; i++) {
                    cells.push(this.getEmptyCalendarCell(`empty-start-${i}`));
                }

                for (let day = 1; day <= daysInMonth; day++) {
                    cells.push(this.getCalendarDayCell(day));
                }

                const remainingCells = cells.length % 7 === 0 ? 0 : 7 - (cells.length % 7);

                for (let i = 0; i < remainingCells; i++) {
                    cells.push(this.getEmptyCalendarCell(`empty-end-${i}`));
                }

                return cells;
            },

            // Builds an empty calendar grid cell.
            getEmptyCalendarCell(key) {
                return {
                    key,
                    day: null,
                    dateKey: '',
                    events: [],
                    visibleEvents: [],
                    hiddenEventCount: 0,
                    classes: 'calendar-day calendar-day-empty'
                };
            },

            // Assigns events to the four available calendar-day slots.
            getCalendarEventLayout(dayEvents) {
                const visibleEvents = [];
                let nextSlot = 1;

                for (const event of dayEvents) {
                    const rowOffset = Math.max(0, Math.min(3, Number(event.calendarRowOffset) || 0));
                    const slot = nextSlot + rowOffset;

                    if (slot > 4) break;

                    visibleEvents.push({ event, slot });
                    nextSlot = slot + 1;
                }

                return {
                    visibleEvents,
                    hiddenEventCount: dayEvents.length - visibleEvents.length
                };
            },

            // Builds a populated calendar day cell.
            getCalendarDayCell(day) {
                const dateKey = `${this.activeYear}-${String(this.activeMonthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const dayEvents = this.getEventsForDate(this.activeYear, this.activeMonthIndex, day);
                const layout = this.getCalendarEventLayout(dayEvents);

                return {
                    key: dateKey,
                    day,
                    dateKey,
                    events: dayEvents,
                    visibleEvents: layout.visibleEvents,
                    hiddenEventCount: layout.hiddenEventCount,
                    classes: [
                        'calendar-day',
                        dayEvents.length ? 'calendar-day-has-events' : '',
                        this.todayDateKey === dateKey ? 'calendar-day-today' : ''
                    ].filter(Boolean).join(' ')
                };
            },

            // Gets visible events for one calendar date.
            getEventsForDate(year, monthIndex, day) {
                return this.filteredEvents
                    .filter(event => {
                        const start = parseLocalDateTime(event.start);

                        return start &&
                            start.getFullYear() === year &&
                            start.getMonth() === monthIndex &&
                            start.getDate() === day;
                    })
                    .sort(sortByStart);
            },

            // Builds the class list for an event chip.
            getChipClass(event) {
                return `calendar-chip ${getCategory(event.category).badgeClass}`;
            },

            // Builds the accessible label for a clickable calendar day.
            getDayAriaLabel(cell) {
                const count = cell.events.length;
                const eventLabel = count === 1 ? '1 event' : `${count} events`;

                return `Open ${eventLabel} for ${formatDateKey(cell.dateKey)}`;
            },

            // Moves the calendar to a month index, crossing year boundaries if needed.
            goToMonth(monthIndex) {
                const yearIndex = this.years.indexOf(this.activeYear);

                if (monthIndex < 0 && yearIndex > 0) {
                    this.activeYear = this.years[yearIndex - 1];
                    this.activeMonthIndex = 11;
                } else if (monthIndex > 11 && yearIndex < this.years.length - 1) {
                    this.activeYear = this.years[yearIndex + 1];
                    this.activeMonthIndex = 0;
                } else {
                    this.activeMonthIndex = Math.min(11, Math.max(0, monthIndex));
                }

                this.closeDayModal();
            },

            previousMonth() {
                this.goToMonth(this.activeMonthIndex - 1);
            },

            nextMonth() {
                this.goToMonth(this.activeMonthIndex + 1);
            },

            // Keeps the current month when the year dropdown changes.
            changeYear() {
                this.closeDayModal();
            },

            // Returns the calendar to the current Pacific month.
            goToToday() {
                const parts = this.todayDateKey.split('-').map(Number);

                if (this.years.indexOf(parts[0]) === -1) return;

                this.activeYear = parts[0];
                this.activeMonthIndex = parts[1] - 1;
                this.closeDayModal();
            },

            // ---------- Day details pop-up ----------

            get modalEvents() {
                if (!this.modalDateKey) return [];

                return this.filteredEvents
                    .filter(event => getEventDateKey(event) === this.modalDateKey)
                    .sort(sortByStart);
            },

            get modalDateLabel() {
                return this.modalDateKey ? formatDateKey(this.modalDateKey) : '';
            },

            // Opens the event-details pop-up for a populated calendar day.
            openDayModal(cell) {
                if (!cell || !cell.events || !cell.events.length) return;

                lastFocusedElement = document.activeElement;
                this.modalDateKey = cell.dateKey;
                this.isDayModalOpen = true;

                document.body.classList.add('calendar-modal-open');

                requestAnimationFrame(() => {
                    const closeButton = document.getElementById('calendar-day-modal-close');

                    if (closeButton) closeButton.focus();
                });
            },

            // Opens a populated calendar day with the keyboard.
            handleDayKeydown(cell, event) {
                if (!cell.events.length) return;
                if (event.key !== 'Enter' && event.key !== ' ') return;

                event.preventDefault();
                this.openDayModal(cell);
            },

            // Closes the event-details pop-up and returns focus to what opened it.
            closeDayModal() {
                const wasOpen = this.isDayModalOpen;

                this.isDayModalOpen = false;
                this.modalDateKey = null;

                document.body.classList.remove('calendar-modal-open');

                if (wasOpen && lastFocusedElement && document.contains(lastFocusedElement)) {
                    lastFocusedElement.focus();
                }

                lastFocusedElement = null;
            },

            // Closes the pop-up when its backdrop itself is clicked.
            handleModalBackdrop(event) {
                if (event.target === event.currentTarget) {
                    this.closeDayModal();
                }
            },

            // Escape closes the pop-up.
            handleModalKeydown(event) {
                if (event.key === 'Escape' || event.key === 'Esc') {
                    event.preventDefault();
                    this.closeDayModal();
                }
            }
        };
    };

    // Adds upcoming events to the page as schema.org data so search engines can list them.
    const addStructuredData = () => {
        const now = new Date();
        const horizon = new Date(now.getFullYear(), now.getMonth() + 6, now.getDate());
        const upcoming = getCalendarEvents()
            .filter(event => {
                const start = parseLocalDateTime(event.start);

                return start &&
                    !isPastEvent(event) &&
                    !isHolidayEvent(event) &&
                    start <= horizon;
            })
            .slice(0, 60);

        const script = document.createElement('script');

        script.type = 'application/ld+json';
        script.text = JSON.stringify(buildEventStructuredData(upcoming));
        document.head.appendChild(script);
    };

    // Injects the Petite Vue templates into the static calendar placeholders.
    const setCalendarTemplates = () => {
        const templateTargets = [
            ['calendar-grid', getCalendarTemplate],
            ['calendar-agenda', getAgendaTemplate],
            ['calendar-past', getPastEventsTemplate],
            ['calendar-modal', getDayModalTemplate]
        ];

        templateTargets.forEach(([id, getTemplate]) => {
            const target = document.getElementById(id);

            if (target) {
                target.innerHTML = getTemplate();
            }
        });
    };

    // Starts the Petite Vue calendar.
    const initCalendarPage = () => {
        if (typeof PetiteVue === 'undefined') {
            console.error('Petite Vue was not loaded.');
            return;
        }

        const mountRoot = document.querySelector('main') || document.body;

        setCalendarTemplates();
        mountRoot.setAttribute('v-scope', 'calendarApp()');

        PetiteVue.createApp({ calendarApp }).mount(mountRoot);

        addStructuredData();
    };

    document.addEventListener('DOMContentLoaded', initCalendarPage);
})();
