// ============================================
// TezTap - Post Job
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    const user = getUser();
    if (user.role !== 'employer') {
        alert('Yalnız işəgötürənlər elan yerləşdirə bilər');
        window.location.href = 'dashboard.html';
        return;
    }

    // Min tarix - bu gün
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('startDate').setAttribute('min', today);
    document.getElementById('endDate').setAttribute('min', today);
});

async function handlePostJob(e) {
    e.preventDefault();

    const errorDiv = document.getElementById('formError');
    const successDiv = document.getElementById('formSuccess');
    const btn = document.getElementById('postBtn');

    errorDiv.style.display = 'none';
    successDiv.style.display = 'none';

    const body = {
        title: document.getElementById('title').value,
        category: document.getElementById('category').value,
        description: document.getElementById('description').value,
        requirements: document.getElementById('requirements').value,
        salary: {
            amount: parseInt(document.getElementById('salaryAmount').value),
            type: document.getElementById('salaryType').value
        },
        location: {
            city: document.getElementById('city').value,
            address: document.getElementById('address').value
        },
        workDate: {
            startDate: document.getElementById('startDate').value,
            endDate: document.getElementById('endDate').value || undefined
        },
        workHours: {
            start: document.getElementById('workStart').value,
            end: document.getElementById('workEnd').value
        },
        workersNeeded: parseInt(document.getElementById('workersNeeded').value),
        experienceRequired: document.getElementById('experienceRequired').value
    };

    btn.disabled = true;
    btn.textContent = '⏳ Gözləyin...';

    try {
        const res = await fetch(`${API_URL}/jobs`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify(body)
        });

        const data = await res.json();

        if (data.success) {
            successDiv.textContent = 'Elan uğurla yaradıldı! Yönləndirilirsiniz...';
            successDiv.style.display = 'block';

            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);
        } else {
            errorDiv.textContent = data.message || 'Xəta baş verdi';
            errorDiv.style.display = 'block';
        }
    } catch (err) {
        errorDiv.textContent = 'Server ilə əlaqə qurula bilmədi';
        errorDiv.style.display = 'block';
    }

    btn.disabled = false;
    btn.textContent = '📢 Elanı Yerləşdir';
}