function getMemberEmail(member) {
    if (!member || !member.email) return '';
    if (member.email.indexOf('@') !== -1) return member.email;
    return member.email + '@' + emailDomain;
}

function renderMembers() {
    const container = document.getElementById('members');
    container.innerHTML = '';

    members.forEach(({ name, role, image, email }) => {
        const avatarWrapper = document.createElement('div');
        avatarWrapper.className = 'officer-photo';

        if (image) {
            const img = document.createElement('img');
            img.src = memberPhotoPath + image;
            img.alt = '';
            img.width = 72;
            img.height = 72;
            img.loading = 'lazy';

            avatarWrapper.appendChild(img);
        } else {
            const icon = document.createElement('i');
            icon.className = 'fa-solid fa-user';
            icon.setAttribute('aria-hidden', 'true');

            avatarWrapper.appendChild(icon);
        }

        const nameEl = document.createElement('p');
        nameEl.className = 'officer-name';
        nameEl.innerText = name;

        const roleEl = document.createElement('p');
        roleEl.className = 'officer-role';

        if (role && role.indexOf(',') !== -1) {
            roleEl.innerHTML = role.split(',').map(r => r.trim()).join('<br>');
        } else {
            roleEl.innerText = role;
        }

        const info = document.createElement('div');
        info.appendChild(nameEl);
        info.appendChild(roleEl);

        const fullEmail = getMemberEmail({ email });
        if (fullEmail) {
            const emailLink = document.createElement('a');
            emailLink.className = 'officer-email';
            emailLink.href = 'mailto:' + fullEmail;
            emailLink.setAttribute('aria-label', 'Email ' + name + ', ' + fullEmail);

            const emailIcon = document.createElement('i');
            emailIcon.className = 'fa-solid fa-envelope';
            emailIcon.setAttribute('aria-hidden', 'true');

            emailLink.appendChild(emailIcon);
            // Lets a long address wrap after the @ instead of overflowing the card.
            const at = fullEmail.indexOf('@');
            emailLink.appendChild(document.createTextNode(fullEmail.slice(0, at + 1)));
            emailLink.appendChild(document.createElement('wbr'));
            emailLink.appendChild(document.createTextNode(fullEmail.slice(at + 1)));
            info.appendChild(emailLink);
        }

        const card = document.createElement('li');
        card.className = 'officer';
        card.appendChild(avatarWrapper);
        card.appendChild(info);

        container.appendChild(card);
    });
}

function renderPhotos() {
    const container = document.getElementById('activity-photos');
    container.innerHTML = '';

    photos.forEach(({ file, caption }) => {
        const a = document.createElement('a');
        a.href = photoPath + file;
        a.target = '_blank';
        a.rel = 'noopener';
        a.className = 'block';

        const img = document.createElement('img');
        img.src = photoPath + file;
        img.alt = caption;
        img.className = 'mx-auto shadow-lg border-2';

        const imgWrap = document.createElement('div');
        imgWrap.className = 'swiper-slide-img-wrap';
        imgWrap.appendChild(img);

        a.appendChild(imgWrap);

        const slide = document.createElement('div');
        slide.className = 'swiper-slide';
        slide.appendChild(a);

        container.appendChild(slide);
    });
}

function renderNextMeetingDate() {
    const now = new Date();

    const pacificParts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        hour12: false
    }).formatToParts(now).reduce((a, p) => {
        if (p.type !== 'literal') a[p.type] = parseInt(p.value, 10);
        return a;
    }, {});

    const yr = pacificParts.year;
    const mo = pacificParts.month;
    const dy = pacificParts.day;
    const hr = pacificParts.hour;

    function findNext(year) {
        const list = datesByYear[year] || [];
        if (!list.length) return null;

        if (year > yr) {
            return { year, ds: list[0] };
        }

        const todayKey = `${String(mo).padStart(2, '0')}-${String(dy).padStart(2, '0')}`;
        const todayNumber = mo * 100 + dy;

        const next = list.find(ds => {
            const [m, d] = ds.split('-').map(Number);
            const meetingNumber = m * 100 + d;
            if (ds === todayKey) return hr < 19;
            return meetingNumber > todayNumber;
        });

        return next ? { year, ds: next } : null;
    }

    let found = findNext(yr);
    if (!found) found = findNext(yr + 1);
    if (!found) return;

    const [mm, dd] = found.ds.split('-').map(Number);
    const monthName = new Date(found.year, mm - 1, 1).toLocaleString('default', { month: 'long' });

    document.getElementById('next-meeting').textContent =
        'Next Meeting: Tuesday, ' + monthName + ' ' + dd;
    document.getElementById('next-meeting-box').removeAttribute('hidden');
}

function renderMinutes(year) {
    const dates = datesByYear[year] || [];
    const year2 = year.toString().slice(2);
    const minutesGrid = document.getElementById('minutes-grid-' + year);
    minutesGrid.innerHTML = '';
    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    var months = {};
    for (var i = 0; i < 12; i++) {
        var name = new Date(year, i, 1).toLocaleString('default', { month: 'long' });
        months[name] = [];
    }

    dates.forEach(d => {
        const parts = d.split('-');
        const m = parseInt(parts[0], 10);
        const day = parseInt(parts[1], 10);
        const dt = new Date(year, m - 1, day);
        const monthName = new Date(year, m - 1, 1).toLocaleString('default', { month: 'long' });
        months[monthName].push({ d, day, dt });
    });

    Object.keys(months).forEach(monthName => {
        const monthDiv = document.createElement('div');
        const h4 = document.createElement('h4');
        h4.className = 'text-sm font-semibold uppercase tracking-wide text-gray-600 mb-2';
        h4.innerText = monthName;
        monthDiv.appendChild(h4);

        const ul = document.createElement('ul');
        ul.className = 'space-y-2';

        months[monthName].forEach(obj => {
            const d = obj.d;
            const day = obj.day;
            const dt = obj.dt;
            const a = document.createElement('a');
            const fileName = `/minutes/${d}-${year2} Fallbrook Ranch Lions Club meeting minutes.pdf`;
            a.target = '_blank';

            if (dt < todayMidnight) {
                a.href = fileName;
                a.className = 'flex items-center space-x-2 whitespace-nowrap text-blue-700 hover:underline';
            } else {
                a.setAttribute('aria-disabled', 'true');
                a.className = 'flex items-center space-x-2 whitespace-nowrap text-gray-400 pointer-events-none';
            }

            const icon = document.createElement('i');
            icon.className = 'fa-solid fa-file-pdf';
            icon.setAttribute('aria-hidden', 'true');
            a.appendChild(icon);

            const span = document.createElement('span');
            span.innerText = monthName + ' ' + day;
            a.appendChild(span);

            const li = document.createElement('li');
            li.appendChild(a);
            ul.appendChild(li);

            if (dt < todayMidnight) {
                fetch(fileName, { method: 'HEAD' }).then(r => {
                    if (!r.ok) {
                        a.classList.remove('text-blue-700', 'hover:underline');
                        a.classList.add('text-gray-400', 'pointer-events-none');
                        a.removeAttribute('href');
                        a.setAttribute('aria-disabled', 'true');
                    }
                }).catch(() => {
                    a.classList.remove('text-blue-700', 'hover:underline');
                    a.classList.add('text-gray-400', 'pointer-events-none');
                    a.removeAttribute('href');
                    a.setAttribute('aria-disabled', 'true');
                });
            }
        });

        monthDiv.appendChild(ul);
        minutesGrid.appendChild(monthDiv);
    });
}

function renderMeetingNotices() {
    var container = document.getElementById('meeting-notices');
    container.innerHTML = '';

    var now = new Date();

    meetingNotices.forEach(function (notice) {
        var start = notice.start ? new Date(notice.start) : null;
        var end = notice.end ? new Date(notice.end) : null;

        var show = true;

        if (start && now < start) show = false;
        if (end && now >= end) show = false;

        if (show) {
            var div = document.createElement('div');
            div.className = 'notice';

            var title = document.createElement('p');
            title.className = 'notice-title';
            title.textContent = 'Notice';

            var msg = document.createElement('p');
            msg.textContent = notice.text;

            div.appendChild(title);
            div.appendChild(msg);

            container.appendChild(div);
        }
    });
}

function initSwiper() {
    var reduceMotion = window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    new Swiper('.swiper-container', {
        loop: true,
        speed: 800,
        autoplay: reduceMotion ? false : { delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true },
        pagination: { el: '.swiper-pagination', clickable: true },
        navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
        a11y: { enabled: true },
        on: {
            init: function () { showPhotoCaption(this.realIndex); },
            slideChange: function () { showPhotoCaption(this.realIndex); }
        }
    });
}

function showPhotoCaption(index) {
    var el = document.getElementById('photo-caption');
    var photo = photos[index];
    if (el && photo) el.textContent = photo.caption;
}

function initContactLinks() {
    document.querySelectorAll('[data-contact]').forEach(function (a) {
        var name = a.getAttribute('data-contact');
        var member = members.find(function (m) { return m.name === name; });
        if (member && member.email) {
            a.href = 'mailto:' + getMemberEmail(member);
        }
    });
}

function initMinutesSystem() {
    var minutesTabs = document.getElementById('minutes-tabs');
    var minutesPanels = document.getElementById('minutes-panels');
    var panelEl = document.getElementById('minutes-panel');
    var toggle = document.getElementById('minutes-toggle');
    var chevron = document.getElementById('minutes-chevron');
    var minutesLoadedByYear = {};

    var years = Object.keys(datesByYear || {})
        .map(function (n) { return parseInt(n, 10); })
        .sort(function (a, b) { return a - b; });

    var currentYear = new Date().getFullYear();
    var activeYear = years.indexOf(currentYear) !== -1 ? currentYear : years[years.length - 1];

    years.forEach(function (y, i) {
        var tab = document.createElement('button');
        tab.type = 'button';
        tab.id = 'tab-' + y;
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', 'panel-' + y);
        tab.textContent = y;
        if (i === 0) {
            tab.className = 'px-4 py-2 text-base font-semibold border-b-2 border-navy text-navy';
            tab.setAttribute('aria-selected', 'true');
        } else {
            tab.className = 'px-4 py-2 text-base font-semibold border-b-2 border-transparent text-gray-600 hover:text-gray-800';
            tab.setAttribute('aria-selected', 'false');
        }
        minutesTabs.appendChild(tab);

        var panel = document.createElement('div');
        panel.id = 'panel-' + y;
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', 'tab-' + y);
        if (i !== 0) panel.classList.add('hidden');

        var h3 = document.createElement('h3');
        h3.className = 'text-xl font-bold';
        h3.textContent = 'Meeting Minutes ' + y;
        panel.appendChild(h3);

        var grid = document.createElement('div');
        grid.id = 'minutes-grid-' + y;
        grid.className = 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 text-md mt-2';
        panel.appendChild(grid);

        minutesPanels.appendChild(panel);
    });

    function setActiveYear(year) {
        activeYear = year;
        years.forEach(function (y) {
            var tab = document.getElementById('tab-' + y);
            var panel = document.getElementById('panel-' + y);
            if (!tab || !panel) return;
            if (y === year) {
                tab.className = 'px-4 py-2 text-base font-semibold border-b-2 border-navy text-navy';
                tab.setAttribute('aria-selected', 'true');
                panel.classList.remove('hidden');
                if (!minutesLoadedByYear[y] && typeof renderMinutes === 'function') {
                    renderMinutes(y);
                    minutesLoadedByYear[y] = true;
                }
            } else {
                tab.className = 'px-4 py-2 text-base font-semibold border-b-2 border-transparent text-gray-600 hover:text-gray-800';
                tab.setAttribute('aria-selected', 'false');
                panel.classList.add('hidden');
            }
        });
        if (panelEl && panelEl.style.maxHeight && panelEl.style.maxHeight !== '0px') {
            panelEl.style.maxHeight = panelEl.scrollHeight + 'px';
        }
    }

    if (years.length) setActiveYear(activeYear);

    years.forEach(function (y) {
        var tab = document.getElementById('tab-' + y);
        if (!tab) return;
        tab.addEventListener('click', function () {
            setActiveYear(y);
        });
    });

    if (toggle && panelEl && chevron) {
        var hideTimer = null;
        toggle.addEventListener('click', function () {
            var isOpen = panelEl.style.maxHeight && panelEl.style.maxHeight !== '0px';
            clearTimeout(hideTimer);
            if (isOpen) {
                panelEl.style.maxHeight = '0px';
                chevron.style.transform = 'rotate(0deg)';
                toggle.setAttribute('aria-expanded', 'false');
                hideTimer = setTimeout(function () {
                    panelEl.style.visibility = 'hidden';
                }, 300);
            } else {
                if (!minutesLoadedByYear[activeYear] && typeof renderMinutes === 'function') {
                    renderMinutes(activeYear);
                    minutesLoadedByYear[activeYear] = true;
                }
                panelEl.style.visibility = 'visible';
                panelEl.style.maxHeight = panelEl.scrollHeight + 'px';
                chevron.style.transform = 'rotate(180deg)';
                toggle.setAttribute('aria-expanded', 'true');
            }
        });
    }
}
function isTodayWithinRange(dateStart, dateEnd) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const hasStart = !!dateStart;
  const hasEnd = !!dateEnd;

  if (!hasStart && !hasEnd) return true;

  let start = null;
  let end = null;

  if (hasStart) {
    const parts = dateStart.split('-');
    start = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  }

  if (hasEnd) {
    const parts = dateEnd.split('-');
    end = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  }

  if (start && today < start) return false;
  if (end && today > end) return false;

  return true;
}

document.addEventListener('DOMContentLoaded', function () {
    renderNextMeetingDate();
    renderMembers();
    renderPhotos();
    initSwiper();
    initMinutesSystem();
    renderMeetingNotices();
    initContactLinks();
});