// ============================================
// TezTap - Jobs Page
// ============================================

let currentPage = 1;

document.addEventListener('DOMContentLoaded', () => {
    // URL-dən kateqoriya filter
    const params = new URLSearchParams(window.location.search);
    const category = params.get('category');
    if (category) {
        document.getElementById('filterCategory').value = category;
    }

    loadJobs();
});

async function loadJobs(page = 1) {
    currentPage = page;
    const grid = document.getElementById('jobsGrid');
    grid.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

    const search = document.getElementById('filterSearch').value;
    const category = document.getElementById('filterCategory').value;
    const city = document.getElementById('filterCity').value;
    const salaryType = document.getElementById('filterSalary').value;

    let url = `${API_URL}/jobs?page=${page}&limit=12`;
    if (search) url += `&search=${encodeURIComponent(search)}`;
    if (category) url += `&category=${encodeURIComponent(category)}`;
    if (city) url += `&city=${encodeURIComponent(city)}`;
    if (salaryType) url += `&salaryType=${encodeURIComponent(salaryType)}`;

    try {
        const res = await fetch(url);
        const data = await res.json();

        if (data.success) {
            document.getElementById('resultsCount').textContent =
                `${data.pagination.total} elan tapıldı`;

            renderJobs(data.data);
            renderPagination(data.pagination);
        }
    } catch (err) {
        grid.innerHTML = `
            <div class="empty-state">
                <div class="icon">❌</div>
                <h3>Xəta baş verdi</h3>
                <p>Server ilə əlaqə qurula bilmədi</p>
            </div>
        `;
    }
}

function renderJobs(jobs) {
    const grid = document.getElementById('jobsGrid');

    if (jobs.length === 0) {
        grid.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1;">
                <div class="icon">🔍</div>
                <h3>Elan tapılmadı</h3>
                <p>Filterləri dəyişdirərək yenidən axtarın</p>
            </div>
        `;
        return;
    }

    let html = '';
    const user = getUser();

    jobs.forEach(job => {
        const employer = job.employer || {};

        html += `
            <div class="job-card">
                <div class="job-card-header">
                    <span class="job-category-badge">${job.category}</span>
                    <span class="job-date">${timeAgo(job.createdAt)}</span>
                </div>
                <h3 class="job-title">${job.title}</h3>
                <div class="job-company">
                    🏢 ${employer.companyName || employer.fullName || 'N/A'}
                </div>
                <div class="job-details">
                    <div class="job-detail">
                        <span class="icon">📍</span> ${job.location.city}
                    </div>
                    <div class="job-detail">
                        <span class="icon">📅</span> ${formatDate(job.workDate.startDate)}
                    </div>
                    <div class="job-detail">
                        <span class="icon">🕐</span> ${job.workHours.start} - ${job.workHours.end}
                    </div>
                    <div class="job-detail">
                        <span class="icon">👥</span> ${job.workersNeeded} nəfər
                    </div>
                </div>
                <div class="job-salary">
                    ${job.salary.amount} AZN <span>/ ${job.salary.type}</span>
                </div>
                <p style="font-size:0.85rem;color:var(--gray);margin-bottom:16px;
                    display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
                    ${job.description}
                </p>
                ${job.experienceRequired !== 'Tələb olunmur' ?
                    `<p style="font-size:0.8rem;color:var(--gray-light);margin-bottom:12px;">
                        💼 Tələb olunan təcrübə: ${job.experienceRequired}
                    </p>` : ''
                }
                <div class="job-card-footer">
                    <span class="job-detail">📞 ${employer.phone || 'N/A'}</span>
                    ${user && user.role === 'worker' ?
                        `<button class="btn btn-success btn-sm" onclick="openApplyModal('${job._id}', '${job.title.replace(/'/g, "\\'")}')">
                            📩 Müraciət et
                        </button>` :
                        !user ?
                        `<a href="login.html" class="btn btn-blue btn-sm">Giriş edin</a>` :
                        ''
                    }
                </div>
            </div>
        `;
    });

    grid.innerHTML = html;
}

function renderPagination(pagination) {
    const container = document.getElementById('pagination');

    if (pagination.pages <= 1) {
        container.innerHTML = '';
        return;
    }

    let html = '';

    if (pagination.current > 1) {
        html += `<button class="btn btn-sm btn-secondary" onclick="loadJobs(${pagination.current - 1})">← Əvvəl</button>`;
    }

    for (let i = 1; i <= pagination.pages; i++) {
        html += `<button class="btn btn-sm ${i === pagination.current ? 'btn-blue' : 'btn-secondary'}"
            onclick="loadJobs(${i})">${i}</button>`;
    }

    if (pagination.current < pagination.pages) {
        html += `<button class="btn btn-sm btn-secondary" onclick="loadJobs(${pagination.current + 1})">Sonrakı →</button>`;
    }

    container.innerHTML = html;
}

// Apply Modal
function openApplyModal(jobId, jobTitle) {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('applyJobId').value = jobId;
    document.getElementById('applyJobInfo').innerHTML = `
        <p style="margin-bottom:16px;"><strong>Elan:</strong> ${jobTitle}</p>
    `;
    document.getElementById('applyMessage').value = '';
    document.getElementById('applyModal').classList.add('active');
}

function closeApplyModal() {
    document.getElementById('applyModal').classList.remove('active');
}

async function submitApplication(e) {
    e.preventDefault();

    const jobId = document.getElementById('applyJobId').value;
    const message = document.getElementById('applyMessage').value;

    try {
        const res = await fetch(`${API_URL}/applications`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ jobId, message })
        });

        const data = await res.json();

        if (data.success) {
            closeApplyModal();
            showNotification('Müraciətiniz uğurla göndərildi! ✅', 'success');
        } else {
            showNotification(data.message, 'error');
        }
    } catch (err) {
        showNotification('Xəta baş verdi', 'error');
    }
}

function toggleMenu() {
    document.getElementById('navMenu').classList.toggle('active');
}