(() => {

    // Builds the main calendar grid.
    const getCalendarTemplate = () => `
        <div id="calendar-scroll-viewport">
            <section
                class="bg-white"
                :aria-label="monthNames[activeMonthIndex] + ' ' + activeYear"
            >
                <header class="border-b border-paper-edge bg-paper p-4">
                    <div class="calendar-month-nav grid items-center gap-3 max-sm:grid-cols-2 max-sm:gap-2">
                        <button
                            type="button"
                            class="calendar-control-button min-h-11 gap-2 px-4 py-2 text-base max-sm:w-full max-sm:min-w-0 max-sm:px-2"
                            id="calendar-prev-month"
                            :disabled="isFirstAvailableMonth"
                            @click="previousMonth"
                        >
                            <i aria-hidden="true" class="fa-solid fa-chevron-left"></i>
                            <span class="max-sm:truncate">Previous</span>
                        </button>

                        <div class="order-first col-span-2 flex min-w-0 flex-nowrap items-center justify-center gap-2 sm:order-none sm:col-span-1 sm:gap-3">
                            <div
                                class="calendar-month-label whitespace-nowrap font-serif font-extrabold leading-none text-navy-deep max-sm:text-center"
                                id="calendar-current-month-label"
                            >
                                {{ monthNames[activeMonthIndex] }}
                            </div>

                            <select
                                id="calendar-year-select"
                                class="calendar-year-select-inline min-h-11 rounded-xl border-2 border-navy-deep bg-white px-3 py-1 pr-8 font-bold leading-none text-navy-deep focus:border-navy focus:outline-none focus:ring-4 focus:ring-gold max-sm:min-h-10 max-sm:px-2.5 max-sm:py-1 max-sm:pr-7"
                                aria-label="Select calendar year"
                                v-model.number="activeYear"
                                @change="changeYear"
                            >
                                <option
                                    v-for="year in years"
                                    :value="year"
                                >
                                    {{ year }}
                                </option>
                            </select>

                            <button
                                type="button"
                                class="calendar-control-button h-11 w-11 shrink-0 text-lg max-sm:h-10 max-sm:w-10 max-sm:text-base"
                                title="Return to today"
                                aria-label="Return to today"
                                :disabled="!canGoToToday"
                                @click="goToToday"
                            >
                                <i aria-hidden="true" class="fa-solid fa-calendar-day"></i>
                            </button>
                        </div>

                        <button
                            type="button"
                            class="calendar-control-button min-h-11 gap-2 px-4 py-2 text-base max-sm:w-full max-sm:min-w-0 max-sm:px-2"
                            id="calendar-next-month"
                            :disabled="isLastAvailableMonth"
                            @click="nextMonth"
                        >
                            <span class="max-sm:truncate">Next</span>
                            <i aria-hidden="true" class="fa-solid fa-chevron-right"></i>
                        </button>
                    </div>
                </header>

                <div class="relative isolate grid grid-cols-7 gap-px bg-paper-edge">
                    <div
                        v-for="dayName in dayNames"
                        class="bg-paper px-2 py-3 text-center text-sm font-bold uppercase tracking-wider text-gray-700 max-sm:px-1 max-sm:py-2 max-sm:text-[0.65rem]"
                    >
                        {{ dayName }}
                    </div>

                    <div
                        v-for="cell in visibleCalendarCells"
                        :class="cell.classes"
                        :data-date-key="cell.dateKey"
                        :tabindex="cell.events.length ? 0 : null"
                        :role="cell.events.length ? 'button' : null"
                        :aria-label="cell.events.length ? getDayAriaLabel(cell) : null"
                        @click="openDayModal(cell)"
                        @keydown="handleDayKeydown(cell, $event)"
                    >
                        <div
                            v-if="cell.day"
                            class="calendar-day-number"
                        >
                            {{ cell.day }}
                        </div>

                        <div
                            v-for="item in cell.visibleEvents"
                            :key="item.event.id"
                            :class="getChipClass(item.event)"
                            :style="{ gridRow: item.slot }"
                            :title="item.event.title"
                        >
                            <i aria-hidden="true" :class="'fa-solid ' + getCategory(item.event.category).icon"></i>

                            <span class="calendar-chip-label">
                                {{ item.event.calendarLabel || item.event.title }}
                            </span>
                        </div>

                        <div
                            v-if="cell.hiddenEventCount"
                            class="calendar-day-more"
                            :title="cell.hiddenEventCount + ' more events'"
                        >
                            +{{ cell.hiddenEventCount }}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    `;

    // Buttons shown under an upcoming event: its own links, directions, and add-to-calendar.
    const getEventActionsTemplate = eventExpression => `
        <div
            v-if="!isPastEvent(${eventExpression}) && !isHolidayEvent(${eventExpression})"
            class="agenda-actions"
        >
            <a
                v-for="link in getVisibleLinks(${eventExpression})"
                :href="link.href"
                :target="isExternalLink(link) ? '_blank' : null"
                :rel="isExternalLink(link) ? 'noopener' : null"
                class="agenda-btn"
            >
                <i aria-hidden="true" :class="'fa-solid ' + (isExternalLink(link) ? 'fa-arrow-up-right-from-square' : 'fa-circle-info')"></i>
                {{ link.label }}
            </a>

            <a
                v-if="needsDirectionsLink(${eventExpression})"
                :href="getMapsUrl(${eventExpression})"
                target="_blank"
                rel="noopener"
                class="agenda-btn"
            >
                <i aria-hidden="true" class="fa-solid fa-location-arrow"></i>
                Directions
            </a>

            <button
                type="button"
                class="agenda-btn"
                :aria-label="'Add ' + ${eventExpression}.title + ' to my calendar'"
                @click="addToCalendar(${eventExpression})"
            >
                <i aria-hidden="true" class="fa-solid fa-calendar-plus"></i>
                Add to my calendar
            </button>

            <a
                :href="getGoogleCalendarUrl(${eventExpression})"
                target="_blank"
                rel="noopener"
                class="agenda-btn agenda-btn-quiet"
                :aria-label="'Add ' + ${eventExpression}.title + ' to Google Calendar'"
            >
                <i aria-hidden="true" class="fa-brands fa-google"></i>
                Google Calendar
            </a>
        </div>
    `;

    // Where and when lines shared by the list and the pop-up.
    const getEventDetailsTemplate = (eventExpression, repeatExpression) => `
        <p class="agenda-meta">
            <i aria-hidden="true" class="fa-solid fa-clock"></i>
            <span>{{ formatEventDate(${eventExpression}) }}</span>
        </p>

        ${repeatExpression ? `
        <p
            v-if="${repeatExpression}"
            class="agenda-meta agenda-repeat"
        >
            <i aria-hidden="true" class="fa-solid fa-repeat"></i>
            <span>{{ ${repeatExpression} }}</span>
        </p>
        ` : ''}

        <p
            v-if="${eventExpression}.locationName || ${eventExpression}.locationAddress"
            class="agenda-meta"
        >
            <i aria-hidden="true" class="fa-solid fa-location-dot"></i>
            <span>
                <strong v-if="${eventExpression}.locationName">{{ ${eventExpression}.locationName }}</strong><span v-if="${eventExpression}.locationName && ${eventExpression}.locationAddress">, </span><span v-if="${eventExpression}.locationAddress">{{ ${eventExpression}.locationAddress }}</span>
                <span
                    v-if="${eventExpression}.room"
                    class="agenda-room"
                >
                    {{ ${eventExpression}.room }}
                </span>
            </span>
        </p>

        <p
            v-if="${eventExpression}.summary"
            class="agenda-summary"
        >
            {{ ${eventExpression}.summary }}
        </p>
    `;

    // Builds the "Coming Up" list: upcoming events grouped by month.
    const getAgendaTemplate = () => `
        <div
            v-if="!agendaMonths.length"
            class="agenda-empty"
        >
            <p>No upcoming events match this choice.</p>
            <button
                type="button"
                class="calendar-show-more"
                @click="setFilter('all')"
            >
                Show all events
            </button>
        </div>

        <section
            v-for="month in agendaMonths"
            class="agenda-month"
            :aria-labelledby="'agenda-' + month.key"
        >
            <h3
                class="agenda-month-title"
                :id="'agenda-' + month.key"
            >
                {{ month.label }}
            </h3>

            <ul class="agenda-list">
                <li
                    v-for="item in month.items"
                >
                    <article
                        :id="'event-' + item.event.id"
                        :class="'agenda-card' + (isHolidayEvent(item.event) ? ' agenda-card-holiday' : '')"
                    >
                        <div
                            class="agenda-date"
                            aria-hidden="true"
                        >
                            <span class="agenda-date-month">{{ formatEventDateParts(item.event).start.month }}</span>
                            <span class="agenda-date-day">{{ formatEventDateParts(item.event).start.day }}</span>
                            <span class="agenda-date-weekday">{{ formatEventDateParts(item.event).start.weekday }}</span>
                        </div>

                        <div class="agenda-body">
                            <p class="agenda-tags">
                                <span :class="'calendar-category-badge ' + getCategory(item.event.category).badgeClass">
                                    <i aria-hidden="true" :class="'fa-solid ' + getCategory(item.event.category).icon"></i>
                                    {{ getCategory(item.event.category).label }}
                                </span>

                                <span
                                    v-if="isEventInProgress(item.event)"
                                    class="agenda-now"
                                >
                                    <i aria-hidden="true" class="fa-solid fa-circle"></i>
                                    {{ getEventTimeRemainingLabel(item.event) }}
                                </span>
                            </p>

                            <h4 class="agenda-title">{{ item.event.title }}</h4>

                            ${getEventDetailsTemplate('item.event', 'getRepeatText(item)')}

                            ${getEventActionsTemplate('item.event')}
                        </div>
                    </article>
                </li>
            </ul>
        </section>

        <div
            v-if="hasMoreAgendaMonths"
            class="agenda-more"
        >
            <button
                type="button"
                class="calendar-show-more"
                @click="showMoreMonths"
            >
                Show more months
                <i aria-hidden="true" class="fa-solid fa-chevron-down"></i>
            </button>
        </div>
    `;

    // Builds the "Earlier this year" list of past events.
    const getPastEventsTemplate = () => `
        <p
            v-if="!pastEventsThisYear.length"
            class="past-empty"
        >
            No earlier events this year.
        </p>

        <ul
            v-else
            class="past-list"
        >
            <li
                v-for="event in pastEventsThisYear"
                class="past-item"
            >
                <span class="past-date">{{ formatEventDateParts(event).start.month }} {{ formatEventDateParts(event).start.day }}</span>
                <span class="past-text">
                    <span class="past-title">{{ event.title }}</span>
                    <span
                        v-if="event.locationName"
                        class="past-place"
                    >
                        {{ event.locationName }}
                    </span>
                </span>
            </li>
        </ul>
    `;

    // Builds the pop-up that lists a day's events from the month grid.
    const getDayModalTemplate = () => `
        <div
            v-if="isDayModalOpen"
            class="calendar-day-modal-backdrop fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 p-2 sm:items-center sm:p-4"
            role="presentation"
            @click="handleModalBackdrop($event)"
        >
            <section
                class="calendar-day-modal my-auto flex max-h-[calc(100vh-1rem)] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl sm:max-h-[calc(100vh-2rem)]"
                role="dialog"
                aria-modal="true"
                aria-labelledby="calendar-day-modal-title"
                @keydown="handleModalKeydown($event)"
            >
                <header class="flex shrink-0 items-start justify-between gap-4 border-b border-paper-edge bg-paper px-4 py-3 sm:px-5 sm:py-4 md:px-6">
                    <div>
                        <p class="text-sm font-semibold uppercase tracking-widest text-gold-text">
                            Events on
                        </p>

                        <h2
                            id="calendar-day-modal-title"
                            class="mt-1 font-serif text-xl font-bold text-navy-deep sm:text-2xl md:text-3xl"
                        >
                            {{ modalDateLabel }}
                        </h2>
                    </div>

                    <button
                        id="calendar-day-modal-close"
                        type="button"
                        class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-300 bg-white text-xl text-gray-600 transition hover:border-navy-deep hover:bg-paper hover:text-navy-deep focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold"
                        aria-label="Close event details"
                        @click="closeDayModal"
                    >
                        <i aria-hidden="true" class="fa-solid fa-xmark"></i>
                    </button>
                </header>

                <div class="space-y-4 overflow-y-auto p-3 sm:p-5 md:p-6">
                    <article
                        v-for="event in modalEvents"
                        class="agenda-card agenda-card-modal"
                    >
                        <div class="agenda-body">
                            <p class="agenda-tags">
                                <span :class="'calendar-category-badge ' + getCategory(event.category).badgeClass">
                                    <i aria-hidden="true" :class="'fa-solid ' + getCategory(event.category).icon"></i>
                                    {{ getCategory(event.category).label }}
                                </span>

                                <span
                                    v-if="isEventInProgress(event)"
                                    class="agenda-now"
                                >
                                    <i aria-hidden="true" class="fa-solid fa-circle"></i>
                                    {{ getEventTimeRemainingLabel(event) }}
                                </span>

                                <span
                                    v-if="isPastEvent(event)"
                                    class="agenda-past"
                                >
                                    This event has passed
                                </span>
                            </p>

                            <h3 class="agenda-title">{{ event.title }}</h3>

                            ${getEventDetailsTemplate('event', '')}

                            ${getEventActionsTemplate('event')}
                        </div>
                    </article>
                </div>
            </section>
        </div>
    `;

    window.CalendarTemplates = {
        getCalendarTemplate,
        getAgendaTemplate,
        getPastEventsTemplate,
        getDayModalTemplate
    };
})();
