// ============================================
// TezTap - Dashboard
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    const user = getUser();
    loadDashboard(user);
});

async function loadDashboard(user) {
    const welcome = document.getElementById('dashWelcome');
    const subtext = document.getElementById('dashSubtext');

    welcome.textContent = `Salam, ${user.fullName}! 👋`;

    if (user.role === 'employer') {
        subtext.textContent = 'Elanlarınızı idarə edin və işçi tapın';
        document.getElementById('employerActions').style.display = 'block';
        loadEmployerDashboard();
    } else {
        subtext.textContent = 'Müraciətlərinizi izləyin və yeni iş tapın';
        loadWorkerDashboard();
    }
}

// ===== EMPLOYER DASHBOARD =====
async function loadEmployerDashboard() {
    try {
        const res = await fetch(`${API_URL}/jobs/my/jobs`, {
            headers: authHeaders()
        });
        const data = await res.json();

        if (data.success) {
            const jobs = data.data;
            const activeJobs = jobs.filter(j => j.status === 'active').length;
            const totalApplicants = jobs.reduce((sum, j) => sum + (j.applicantsCount || 0), 0);

            // Stats
            document.getElementById('dashStats').innerHTML = `
                <div class="dash-stat-card">
                    <div class="dash-stat-icon blue">📋</div>
                    <div>
                        <div class="dash-stat-value">${jobs.length}</div>
                        <div class="dash-stat-label">Ümumi Elanlar</div>
                    </div>
                </div>
                <div class="dash-stat-card">
                    <div class="dash-stat-icon green">✅</div>
                    <div>
                        <div class="dash-stat-value">${activeJobs}</div>
                        <div class="dash-stat-label">Aktiv Elanlar</div>
                    </div>
                </div>
                <div class="dash-stat-card">
                    <div class="dash-stat-icon yellow">👥</div>
                    <div>
                        <div class="dash-stat-value">${totalApplicants}</div>
                        <div class="dash-stat-label">Ümumi Müraciət</div>
                    </div>
                </div>
            `;

            // Jobs list
            renderEmployerJobs(jobs);
        }
    } catch (err) {
        console.error(err);
        document.getElementById('dashContent').innerHTML = `
            <div class="empty-state">
                <div class="icon">❌</div>
                <h3>Xəta baş verdi</h3>
                <p>Məlumatlar yüklənə bilmədi</p>
            </div>
        `;
    }
}

function renderEmployerJobs(jobs) {
    const content = document.getElementById('dashContent');

    if (jobs.length === 0) {
        content.innerHTML = `
            <div class="empty-state">
                <div class="icon">📋</div>
                <h3>Hələ elanınız yoxdur</h3>
                <p>İlk elanınızı yaradın və işçi tapmağa başlayın</p>
                <a href="post-job.html" class="btn btn-blue">➕ Elan Yerləşdir</a>
            </div>
        `;
        return;
    }

    let html = '<div class="jobs-grid">';

    jobs.forEach(job => {
        html += `
            <div class="job-card">
                <div class="job-card-header">
                    <span class="job-category-badge">${job.category}</span>
                    <span class="job-status ${job.status === 'active' ? 'status-active' : 'status-closed'}">
                        ${job.status === 'active' ? 'Aktiv' : 'Bağlı'}
                    </span>
                </div>
                <h3 class="job-title">${job.title}</h3>
                <div class="job-details">
                    <div class="job-detail">📍 ${job.location.city}</div>
                    <div class="job-detail">📅 ${formatDate(job.workDate.startDate)}</div>
                    <div class="job-detail">👥 ${job.applicantsCount || 0} müraciət</div>
                </div>
                <div class="job-salary">${job.salary.amount} AZN <span>/ ${job.salary.type}</span></div>
                <div class="job-card-footer">
                    <button class="btn btn-blue btn-sm" onclick="viewApplications('${job._id}')">
                        👁️ Müraciətlər (${job.applicantsCount || 0})
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteJob('${job._id}')">
                        🗑️ Sil
                    </button>
                </div>
            </div>
        `;
    });

    html += '</div>';
    content.innerHTML = html;
}

// Müraciətləri gör
async function viewApplications(jobId) {
    const modal = document.getElementById('applicationModal');
    const modalContent = document.getElementById('modalContent');

    modal.classList.add('active');
    modalContent.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

    try {
        const res = await fetch(`${API_URL}/applications/job/${jobId}`, {
            headers: authHeaders()
        });
        const data = await res.json();

        if (data.success) {
            if (data.data.length === 0) {
                modalContent.innerHTML = `
                    <div class="empty-state">
                        <div class="icon">📭</div>
                        <h3>Hələ müraciət yoxdur</h3>
                    </div>
                `;
                return;
            }

            let html = '';
            data.data.forEach(app => {
                const worker = app.worker;
                html += `
                    <div class="application-card">
                        <div class="application-card-header">
                            <div class="applicant-info">
                                <div class="applicant-avatar">${worker.fullName.charAt(0)}</div>
                                <div>
                                    <div class="applicant-name">${worker.fullName}</div>
                                    <div class="applicant-detail">📞 ${worker.phone} | 📧 ${worker.email}</div>
                                    <div class="applicant-detail">📍 ${worker.city || 'N/A'} | 💼 ${worker.experience || 'N/A'}</div>
                                    ${worker.skills ? `<div class="applicant-detail">🎯 ${worker.skills.join(', ')}</div>` : ''}
                                </div>
                            </div>
                            <span class="job-status status-${app.status}">
                                ${app.status === 'pending' ? 'Gözləyir' : app.status === 'accepted' ? 'Qəbul' : 'Rədd'}
                            </span>
                        </div>
                        ${app.message ? `<div class="application-message">"${app.message}"</div>` : ''}
                        ${worker.about ? `<p style="font-size:0.85rem;color:var(--gray);margin:8px 0;">ℹ️ ${worker.about}</p>` : ''}
                        ${app.status === 'pending' ? `
                            <div class="application-actions">
                                <button class="btn btn-success btn-sm" onclick="updateAppStatus('${app._id}', 'accepted')">
                                    ✅ Qəbul et
                                </button>
                                <button class="btn btn-danger btn-sm" onclick="updateAppStatus('${app._id}', 'rejected')">
                                    ❌ Rədd et
                                </button>
                            </div>
                        ` : ''}
                    </div>
                `;
            });
            modalContent.innerHTML = html;
        }
    } catch (err) {
        modalContent.innerHTML = '<p>Xəta baş verdi</p>';
    }
}

// Müraciət statusunu dəyiş
async function updateAppStatus(appId, status) {
    try {
        const res = await fetch(`${API_URL}/applications/${appId}/status`, {
            method: 'PUT',
            headers: authHeaders(),
            body: JSON.stringify({ status })
        });
        const data = await res.json();

        if (data.success) {
            showNotification(data.message, 'success');
            // Modalı yenilə - hansı job üçün olduğunu tapmaq lazım
            closeModal();
            loadEmployerDashboard();
        }
    } catch (err) {
        showNotification('Xəta baş verdi', 'error');
    }
}

// Elan sil
async function deleteJob(jobId) {
    if (!confirm('Bu elanı silmək istədiyinizə əminsiniz?')) return;

    try {
        const res = await fetch(`${API_URL}/jobs/${jobId}`, {
            method: 'DELETE',
            headers: authHeaders()
        });
        const data = await res.json();

        if (data.success) {
            showNotification('Elan silindi', 'success');
            loadEmployerDashboard();
        }
    } catch (err) {
        showNotification('Xəta baş verdi', 'error');
    }
}

function closeModal() {
    document.getElementById('applicationModal').classList.remove('active');
}

// ===== WORKER DASHBOARD =====
async function loadWorkerDashboard() {
    try {
        const res = await fetch(`${API_URL}/applications/my`, {
            headers: authHeaders()
        });
        const data = await res.json();

        if (data.success) {
            const apps = data.data;
            const pending = apps.filter(a => a.status === 'pending').length;
            const accepted = apps.filter(a => a.status === 'accepted').length;
            const rejected = apps.filter(a => a.status === 'rejected').length;

            // Stats
            document.getElementById('dashStats').innerHTML = `
                <div class="dash-stat-card">
                    <div class="dash-stat-icon blue">📩</div>
                    <div>
                        <div class="dash-stat-value">${apps.length}</div>
                        <div class="dash-stat-label">Ümumi Müraciət</div>
                    </div>
                </div>
                <div class="dash-stat-card">
                    <div class="dash-stat-icon yellow">⏳</div>
                    <div>
                        <div class="dash-stat-value">${pending}</div>
                        <div class="dash-stat-label">Gözləyən</div>
                    </div>
                </div>
                <div class="dash-stat-card">
                    <div class="dash-stat-icon green">✅</div>
                    <div>
                        <div class="dash-stat-value">${accepted}</div>
                        <div class="dash-stat-label">Qəbul Olunan</div>
                    </div>
                </div>
                <div class="dash-stat-card">
                    <div class="dash-stat-icon" style="background:#fee2e2;">❌</div>
                    <div>
                        <div class="dash-stat-value">${rejected}</div>
                        <div class="dash-stat-label">Rədd Olunan</div>
                    </div>
                </div>
            `;

            renderWorkerApplications(apps);
        }
    } catch (err) {
        console.error(err);
    }
}

function renderWorkerApplications(apps) {
    const content = document.getElementById('dashContent');

    if (apps.length === 0) {
        content.innerHTML = `
            <div class="empty-state">
                <div class="icon">📭</div>
                <h3>Hələ müraciətiniz yoxdur</h3>
                <p>Elanları araşdırın və müraciət edin</p>
                <a href="jobs.html" class="btn btn-blue">🔍 Elanları Gör</a>
            </div>
        `;
        return;
    }

    let html = '';
    apps.forEach(app => {
        const job = app.job;
        if (!job) return;

        html += `
            <div class="application-card" style="border-left-color: ${
                app.status === 'accepted' ? 'var(--success)' :
                app.status === 'rejected' ? 'var(--danger)' : 'var(--primary)'
            }">
                <div class="application-card-header">
                    <div>
                        <h3 style="font-size:1.1rem;margin-bottom:4px;">${job.title}</h3>
                        <span class="job-category-badge">${job.category}</span>
                    </div>
                    <span class="job-status status-${app.status}">
                        ${app.status === 'pending' ? '⏳ Gözləyir' : app.status === 'accepted' ? '✅ Qəbul edildi' : '❌ Rədd edildi'}
                    </span>
                </div>
                <div class="job-details" style="margin-top:12px;">
                    <div class="job-detail">💰 ${job.salary.amount} AZN / ${job.salary.type}</div>
                    <div class="job-detail">📍 ${job.location?.city || 'N/A'}</div>
                    <div class="job-detail">📅 ${formatDate(job.workDate?.startDate)}</div>
                    <div class="job-detail">🕐 ${job.workHours?.start || ''} - ${job.workHours?.end || ''}</div>
                </div>
                ${job.employer ? `
                    <p style="font-size:0.85rem;color:var(--gray);margin-top:8px;">
                        🏢 ${job.employer.companyName || job.employer.fullName} | 📞 ${job.employer.phone}
                    </p>
                ` : ''}
                <p style="font-size:0.8rem;color:var(--gray-light);margin-top:8px;">
                    Müraciət tarixi: ${timeAgo(app.createdAt)}
                </p>
            </div>
        `;
    });

    content.innerHTML = html;
}