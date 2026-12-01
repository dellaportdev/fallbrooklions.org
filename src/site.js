function initSiteChrome() {
    var menu = document.querySelector('.hdr-menu');
    if (menu) {
        menu.querySelectorAll('a').forEach(function (a) {
            a.addEventListener('click', function () {
                menu.open = false;
            });
        });
        document.addEventListener('keydown', function (e) {
            if (menu.open && (e.key === 'Escape' || e.key === 'Esc')) {
                menu.open = false;
                menu.querySelector('summary').focus();
            }
        });
        document.addEventListener('click', function (e) {
            if (menu.open && !menu.contains(e.target)) menu.open = false;
        });
    }

    document.querySelectorAll('img').forEach(function (img) {
        img.addEventListener('error', function () {
            this.style.display = 'none';
        });
    });

    // Hide elements by date: data-hideafter="YYYY-MM-DDTHH:MM:SS" / data-hidebefore="..."
    var now = new Date();
    document.querySelectorAll('[data-hideafter],[data-hidebefore]').forEach(function (el) {
        var hideAfter = el.getAttribute('data-hideafter');
        var hideBefore = el.getAttribute('data-hidebefore');
        if (hideAfter && now >= new Date(hideAfter)) el.style.display = 'none';
        if (hideBefore && now < new Date(hideBefore)) el.style.display = 'none';
    });
}

document.addEventListener('DOMContentLoaded', initSiteChrome);
