// ====================================================
// SIDEBAR TOGGLE (DESKTOP & MOBILE)
// ====================================================
function handleTog() {
    const body = document.body;

    // Mobile view
    if (window.innerWidth <= 767) {
        body.classList.toggle('mob');
        return;
    }

    // Desktop view
    body.classList.toggle('col');

    // Hide all submenus when collapsed
    if (body.classList.contains('col')) {
        document.querySelectorAll('.sub').forEach(sub => {
            sub.style.display = 'none';
        });
        document.querySelectorAll('.nv').forEach(nav => {
            nav.classList.remove('open');
        });
    }
}

// Close mobile sidebar
function closeMob() {
    document.body.classList.remove('mob');
}


// ====================================================
// NAVIGATION ACTIVE STATE
// ====================================================
function setAct(el) {
    if (!el) return false;

    // Remove active from all links
    document.querySelectorAll('.nv').forEach(link =>
        link.classList.remove('active')
    );

    el.classList.add('active');

    // If submenu item → activate parent
    const subMenu = el.closest('.sub');
    if (subMenu) {
        const parentLink = subMenu.closest('li')?.querySelector('a.nv');
        if (parentLink) parentLink.classList.add('active');
    }

    return false;
}


// ====================================================
// SUBMENU TOGGLE
// ====================================================
function togSub(el, e) {
    e.preventDefault();

    // Prevent submenu open when sidebar collapsed
    if (document.body.classList.contains('col') && window.innerWidth > 767) {
        return false;
    }

    const parentLi = el.closest('li');
    const submenu = parentLi?.querySelector('.sub');
    if (!submenu) return false;

    const isOpen = submenu.style.display === 'block';

    submenu.style.display = isOpen ? 'none' : 'block';
    el.classList.toggle('open', !isOpen);

    return false;
}


// ====================================================
// PROFILE DROPDOWN
// ====================================================
function togProf() {
    const drop = document.getElementById('pDrop');
    if (drop) drop.classList.toggle('show');
}

// Close profile dropdown on outside click
document.addEventListener('click', function (e) {
    const btn = document.getElementById('pBtn');
    const drop = document.getElementById('pDrop');

    if (!btn || !drop) return;

    if (!btn.contains(e.target) && !drop.contains(e.target)) {
        drop.classList.remove('show');
    }
});


// ====================================================
// DARK MODE TOGGLE
// ====================================================
function togDark() {
    const btn = document.getElementById('dmBtn');
    if (!btn) return;

    const icon = btn.querySelector('i');
    icon.classList.toggle('bi-moon');
    icon.classList.toggle('bi-sun');

    const isDark = icon.classList.contains('bi-sun');

    document.body.style.background = isDark ? '#0f1220' : '#f0f2f9';
    document.body.style.color = isDark ? '#fff' : '#1a1f36';
}


// ====================================================
// FULLSCREEN TOGGLE
// ====================================================
function togFS() {
    const icon = document.getElementById('fsBtn')?.querySelector('i');

    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
        icon?.classList.replace('bi-fullscreen', 'bi-fullscreen-exit');
    } else {
        document.exitFullscreen();
        icon?.classList.replace('bi-fullscreen-exit', 'bi-fullscreen');
    }
}

// Sync fullscreen icon on ESC / system change
document.addEventListener('fullscreenchange', updateFSButton);

function updateFSButton() {
    const icon = document.getElementById('fsBtn')?.querySelector('i');
    if (!icon) return;

    icon.classList.toggle('bi-fullscreen-exit', !!document.fullscreenElement);
    icon.classList.toggle('bi-fullscreen', !document.fullscreenElement);
}


// ====================================================
// DASHBOARD VALUE FIXES (DEMO DATA)
// ====================================================
document.addEventListener('DOMContentLoaded', function () {

    // Fix Today Orders typo
    const orders = document.querySelector('.sc-b .sc-vl');
    if (orders?.textContent === '$5,74.12') {
        orders.textContent = '$5,741.12';
    }

    // Fix Earnings indicator
    const earnings = document.querySelector('.sc-r .sc-bd');
    if (earnings) {
        earnings.innerHTML = '<i class="bi bi-arrow-up-short"></i>+23.09%';
    }
});


// ====================================================
// RESPONSIVE HANDLING
// ====================================================
window.addEventListener('resize', function () {
    const body = document.body;

    if (window.innerWidth > 767) {
        body.classList.remove('mob');
    } else {
        body.classList.remove('col');

        // Reset submenus on mobile
        document.querySelectorAll('.sub').forEach(sub => sub.style.display = 'none');
        document.querySelectorAll('.nv').forEach(nav => nav.classList.remove('open'));
    }
});
