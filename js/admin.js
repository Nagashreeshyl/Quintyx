/* ============================================
   QUINTYX CAPITAL — ADMIN DASHBOARD
   ============================================ */

const ADMIN_EMAILS = [
    'nagashreeshyl@gmail.com',
    'trishachheladiya2009@gmail.com'
];

/* ─── Helper: format Firestore timestamp ─── */
function formatTs(ts) {
    if (!ts) return '—';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true
    });
}

/* ─── Helper: sanitize text for display ─── */
function esc(str) {
    if (!str) return '—';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

/* ─── Show / hide screens ─── */
function showScreen(id) {
    ['loginScreen', 'dashboard'].forEach(s => {
        const el = document.getElementById(s);
        if (el) el.style.display = s === id ? '' : 'none';
    });
}

/* ─── Login form ─── */
const loginForm = document.getElementById('adminLoginForm');
const loginError = document.getElementById('loginError');

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        loginError.textContent = '';
        const email = document.getElementById('adminEmail').value.trim();
        const password = document.getElementById('adminPassword').value;
        const btn = loginForm.querySelector('button[type="submit"]');

        // Client-side admin gate
        if (!ADMIN_EMAILS.includes(email.toLowerCase())) {
            loginError.textContent = 'Access denied. This email is not authorised.';
            return;
        }

        btn.disabled = true;
        btn.textContent = 'Signing in…';

        try {
            await auth.signInWithEmailAndPassword(email, password);
            // Auth state change listener will take it from here
        } catch (err) {
            let msg = 'Sign-in failed. Please check your credentials.';
            if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential')
                msg = 'Incorrect password. Please try again.';
            else if (err.code === 'auth/user-not-found')
                msg = 'No account found for this email.';
            else if (err.code === 'auth/too-many-requests')
                msg = 'Too many attempts. Please wait a moment and try again.';
            loginError.textContent = msg;
            btn.disabled = false;
            btn.textContent = 'Sign In';
        }
    });
}

/* ─── Auth state listener ─── */
auth.onAuthStateChanged(user => {
    if (user && ADMIN_EMAILS.includes(user.email.toLowerCase())) {
        showScreen('dashboard');
        document.getElementById('adminEmail_display').textContent = user.email;
        loadAllData();
    } else {
        if (user) auth.signOut(); // signed in but not admin → boot them out
        showScreen('loginScreen');
    }
});

/* ─── Logout ─── */
document.getElementById('logoutBtn')?.addEventListener('click', async () => {
    await auth.signOut();
});

/* ─── Tab switching ─── */
document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(tab.dataset.target)?.classList.add('active');
    });
});

/* ─── Load data from Firestore ─── */
async function loadAllData() {
    await Promise.all([loadInvestors(), loadContacts()]);
}

async function loadInvestors() {
    const tbody = document.getElementById('investorTableBody');
    const count = document.getElementById('investorCount');
    const loader = document.getElementById('investorLoader');
    loader.style.display = '';
    tbody.innerHTML = '';

    try {
        const snap = await db.collection('investorInterest')
            .orderBy('submittedAt', 'desc')
            .get();

        count.textContent = snap.size;
        document.getElementById('totalInvestors').textContent = snap.size;

        if (snap.empty) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-row">No submissions yet.</td></tr>';
        } else {
            snap.forEach(doc => {
                const d = doc.data();
                tbody.insertAdjacentHTML('beforeend', `
                <tr>
                    <td>${formatTs(d.submittedAt)}</td>
                    <td>${esc(d.fullName)}</td>
                    <td><a href="mailto:${esc(d.email)}" class="table-link">${esc(d.email)}</a></td>
                    <td>${esc(d.country)}</td>
                    <td>${esc(d.investorType)}</td>
                    <td>${esc(d.investmentRange)}</td>
                    <td class="msg-cell" title="${esc(d.message)}">${esc(d.message) || '<span class="muted">—</span>'}</td>
                </tr>`);
            });
        }
    } catch (err) {
        console.error('loadInvestors:', err);
        tbody.innerHTML = '<tr><td colspan="7" class="empty-row error-row">Failed to load data. Check Firestore rules.</td></tr>';
    } finally {
        loader.style.display = 'none';
    }
}

async function loadContacts() {
    const tbody = document.getElementById('contactTableBody');
    const count = document.getElementById('contactCount');
    const loader = document.getElementById('contactLoader');
    loader.style.display = '';
    tbody.innerHTML = '';

    try {
        const snap = await db.collection('contactMessages')
            .orderBy('submittedAt', 'desc')
            .get();

        count.textContent = snap.size;
        document.getElementById('totalContacts').textContent = snap.size;

        if (snap.empty) {
            tbody.innerHTML = '<tr><td colspan="5" class="empty-row">No messages yet.</td></tr>';
        } else {
            snap.forEach(doc => {
                const d = doc.data();
                tbody.insertAdjacentHTML('beforeend', `
                <tr>
                    <td>${formatTs(d.submittedAt)}</td>
                    <td>${esc(d.name)}</td>
                    <td><a href="mailto:${esc(d.email)}" class="table-link">${esc(d.email)}</a></td>
                    <td>${esc(d.subject)}</td>
                    <td class="msg-cell" title="${esc(d.message)}">${esc(d.message)}</td>
                </tr>`);
            });
        }
    } catch (err) {
        console.error('loadContacts:', err);
        tbody.innerHTML = '<tr><td colspan="5" class="empty-row error-row">Failed to load data. Check Firestore rules.</td></tr>';
    } finally {
        loader.style.display = 'none';
    }
}

/* ─── Refresh button ─── */
document.getElementById('refreshBtn')?.addEventListener('click', () => {
    loadAllData();
});
