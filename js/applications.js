// ============================================
// TezTap - My Applications
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    loadApplications();
});

async function loadApplications() {
    const content = document.getElementById('applicationsContent');

    try {
        const res = await fetch(`${API_URL}/applications/my`, {
            headers: authHeaders()
        });
        const data = await res.json();

        if (data.success) {
            if (data.data.length === 0) {
                content.innerHTML = `
                    <div class="empty-state">
                        <div class="icon">📭</div>
                        <h3>Hələ müraciətiniz yoxdur</h3>
                        <p>Elanları araşdırın və uyğun olanlarına müraciət edin</p>
                        <a href="jobs.html" class="btn btn-blue">🔍 Elanları Gör</a>
                    </div>
                `;
                return;
            }

            let html = '';
            data.data.forEach(app => {
                const job = app.job;
                if (!job) return;

                html += `
                    <div class="application-card" style="border-left-color: ${
                        app.status === 'accepted' ? 'var(--success)' :
                        app.status === 'rejected' ? 'var(--danger)' : 'var(--warning)'
                    }">
                        <div class="application-card-header">
                            <div>
                                <h3 style="font-size:1.15rem;margin-bottom:6px;">${job.title}</h3>
                                <span class="job-category-badge">${job.category}</span>
                            </div>
                            <span class="job-status status-${app.status}">
                                ${app.status === 'pending' ? '⏳ Gözləyir' :
                                  app.status === 'accepted' ? '✅ Qəbul edildi' : '❌ Rədd edildi'}
                            </span>
                        </div>
                        <div class="job-details" style="margin:12px 0;">
                            <div class="job-detail">💰 ${job.salary.amount} AZN / ${job.salary.type}</div>
                            <div class="job-detail">📍 ${job.location?.city || 'N/A'}</div>
                            <div class="job-detail">📅 ${formatDate(job.workDate?.startDate)}</div>
                        </div>
                        ${app.message ? `<div class="application-message">"${app.message}"</div>` : ''}
                        <p style="font-size:0.8rem;color:var(--gray-light);">
                            Müraciət tarixi: ${timeAgo(app.createdAt)}
                        </p>
                    </div>
                `;
            });

            content.innerHTML = html;
        }
    } catch (err) {
        content.innerHTML = `
            <div class="empty-state">
                <div class="icon">❌</div>
                <h3>Xəta baş verdi</h3>
            </div>
        `;
    }
}