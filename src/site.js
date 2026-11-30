function initSiteChrome() {
    var navCheck = document.getElementById('nav-check');
    if (navCheck) {
        document.querySelectorAll('.nav-mobile a').forEach(function (a) {
            a.addEventListener('click', function () {
                navCheck.checked = false;
            });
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
