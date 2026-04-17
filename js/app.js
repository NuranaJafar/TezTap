// ============================================
// TezTap - app.js (Tam DB Sistemi)
// ============================================

const DB = {

    // ---- USERS ----
    getUsers() {
        return JSON.parse(localStorage.getItem('teztap_users') || '[]');
    },

    getUserById(id) {
        return this.getUsers().find(u => u.id === id);
    },

    createUser(data) {
        const users = this.getUsers();
        if (users.find(u => u.email === data.email)) {
            return { success: false, message: 'Bu e-mail artıq istifadə olunub' };
        }
        const user = {
            id: Date.now(),
            ...data,
            createdAt: new Date().toISOString(),
            savedJobs: []
        };
        users.push(user);
        localStorage.setItem('teztap_users', JSON.stringify(users));
        return { success: true, data: user };
    },

    loginUser(email, password) {
        const users = this.getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        if (user) return { success: true, data: user };
        return { success: false, message: 'E-mail və ya şifrə yanlışdır' };
    },

    setCurrentUser(user) {
        localStorage.setItem('teztap_current_user', JSON.stringify(user));
    },

    getCurrentUser() {
        return JSON.parse(localStorage.getItem('teztap_current_user') || 'null');
    },

    updateUser(id, data) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === id);
        if (index === -1) return { success: false };
        users[index] = { ...users[index], ...data };
        localStorage.setItem('teztap_users', JSON.stringify(users));
        const current = this.getCurrentUser();
        if (current && current.id === id) {
            this.setCurrentUser(users[index]);
        }
        return { success: true, data: users[index] };
    },

    logout() {
        localStorage.removeItem('teztap_current_user');
    },

    // ---- JOBS ----
    getJobs() {
        return JSON.parse(localStorage.getItem('teztap_jobs') || '[]');
    },

    getActiveJobs() {
        return this.getJobs().filter(j => j.status === 'active');
    },

    getJobById(id) {
        return this.getJobs().find(j => j.id === id);
    },

    getJobsByEmployer(employerId) {
        return this.getJobs().filter(j => j.employerId === employerId);
    },

    createJob(data) {
        const jobs = this.getJobs();
        const job = {
            id: Date.now() + Math.floor(Math.random() * 1000),
            ...data,
            status: 'active',
            createdAt: new Date().toISOString(),
            applications: []
        };
        jobs.push(job);
        localStorage.setItem('teztap_jobs', JSON.stringify(jobs));
        return { success: true, data: job };
    },

    updateJob(id, data) {
        const jobs = this.getJobs();
        const index = jobs.findIndex(j => j.id === id);
        if (index === -1) return { success: false, message: 'Elan tapılmadı' };
        jobs[index] = { ...jobs[index], ...data };
        localStorage.setItem('teztap_jobs', JSON.stringify(jobs));
        return { success: true, data: jobs[index] };
    },

    deleteJob(id) {
        let jobs = this.getJobs();
        jobs = jobs.filter(j => j.id !== id);
        localStorage.setItem('teztap_jobs', JSON.stringify(jobs));
        return { success: true };
    },

    // ---- APPLICATIONS ----
    getApplications() {
        return JSON.parse(localStorage.getItem('teztap_applications') || '[]');
    },

    applyToJob(userId, jobId) {
        const apps = this.getApplications();
        if (apps.find(a => a.userId === userId && a.jobId === jobId)) {
            return { success: false, message: 'Artıq müraciət etmisiniz' };
        }
        const application = {
            id: Date.now(),
            userId,
            jobId,
            status: 'pending',
            createdAt: new Date().toISOString()
        };
        apps.push(application);
        localStorage.setItem('teztap_applications', JSON.stringify(apps));
        return { success: true, data: application };
    },

    hasApplied(userId, jobId) {
        return this.getApplications().some(a => a.userId === userId && a.jobId === jobId);
    },

    getApplicationsByUser(userId) {
        return this.getApplications().filter(a => a.userId === userId);
    },

    getApplicationsByJob(jobId) {
        return this.getApplications().filter(a => a.jobId === jobId);
    },

    updateApplicationStatus(appId, status) {
        const apps = this.getApplications();
        const index = apps.findIndex(a => a.id === appId);
        if (index === -1) return { success: false };
        apps[index].status = status;
        localStorage.setItem('teztap_applications', JSON.stringify(apps));
        return { success: true };
    },

    // ---- SAVED JOBS ----
    toggleSaveJob(userId, jobId) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === userId);
        if (index === -1) return { saved: false };

        if (!users[index].savedJobs) users[index].savedJobs = [];

        const savedIndex = users[index].savedJobs.indexOf(jobId);
        let saved;

        if (savedIndex > -1) {
            users[index].savedJobs.splice(savedIndex, 1);
            saved = false;
        } else {
            users[index].savedJobs.push(jobId);
            saved = true;
        }

        localStorage.setItem('teztap_users', JSON.stringify(users));

        const current = this.getCurrentUser();
        if (current && current.id === userId) {
            current.savedJobs = users[index].savedJobs;
            this.setCurrentUser(current);
        }

        return { saved };
    },

    isSaved(userId, jobId) {
        const user = this.getUserById(userId);
        if (!user || !user.savedJobs) return false;
        return user.savedJobs.includes(jobId);
    },

    getSavedJobs(userId) {
        const user = this.getUserById(userId);
        if (!user || !user.savedJobs) return [];
        return user.savedJobs.map(id => this.getJobById(id)).filter(Boolean);
    },

    // ---- SEED DATA ----
    seedData() {
        // Hər dəfə yoxla - əgər elan yoxdursa yarat
        const existingJobs = this.getJobs();
        if (existingJobs.length > 0) return;

        console.log('TezTap: Seed data yüklənir...');

        // Nümunə işəgötürən yaradaq
        const employers = [
            {
                id: 100001,
                fullName: 'Əli Həsənov',
                email: 'ali@sehriyar.az',
                password: '123456',
                role: 'employer',
                companyName: 'Şəhriyar Restaurant',
                companyAddress: 'Nizami küç. 45, Bakı',
                city: 'Bakı',
                phone: '+994 50 111 22 33',
                createdAt: '2025-01-15T10:00:00.000Z',
                savedJobs: []
            },
            {
                id: 100002,
                fullName: 'Leyla Məmmədova',
                email: 'leyla@skylounge.az',
                password: '123456',
                role: 'employer',
                companyName: 'Sky Lounge Bar',
                companyAddress: 'Bülbül pr. 12, Bakı',
                city: 'Bakı',
                phone: '+994 55 222 33 44',
                createdAt: '2025-02-01T10:00:00.000Z',
                savedJobs: []
            },
            {
                id: 100003,
                fullName: 'Tural Əliyev',
                email: 'tural@dolma.az',
                password: '123456',
                role: 'employer',
                companyName: 'Dolma Evi',
                companyAddress: 'Atatürk pr. 88, Gəncə',
                city: 'Gəncə',
                phone: '+994 70 333 44 55',
                createdAt: '2025-01-20T10:00:00.000Z',
                savedJobs: []
            }
        ];

        // Nümunə işçi
        const workers = [
            {
                id: 200001,
                fullName: 'Kamran Əhmədov',
                email: 'kamran@mail.az',
                password: '123456',
                role: 'worker',
                skills: ['Ofisiant', 'Barmen'],
                experience: '1-3 il',
                city: 'Bakı',
                phone: '+994 50 444 55 66',
                about: 'Təcrübəli ofisiant və barmen. 2 il restoran təcrübəsi var.',
                createdAt: '2025-03-01T10:00:00.000Z',
                savedJobs: []
            }
        ];

        const existingUsers = this.getUsers();
        if (existingUsers.length === 0) {
            const allUsers = [...employers, ...workers];
            localStorage.setItem('teztap_users', JSON.stringify(allUsers));
        }

        // ---- 10 ELAN ----
        const now = new Date();

        const sampleJobs = [
            {
                id: 300001,
                title: 'Təcrübəli Ofisiant',
                category: 'Ofisiant',
                company: 'Şəhriyar Restaurant',
                city: 'Bakı',
                salary: '45',
                experience: '1+ il',
                workingHours: '10:00 - 22:00',
                description: 'Bakı şəhərindəki nüfuzlu restoranımıza təcrübəli ofisiant axtarırıq. Müştərilərlə ünsiyyət bacarığı olan, səliqəli geyimli namizədlər üstünlük təşkil edir. Əla iş mühiti və yüksək bahşiş imkanı təmin edilir.',
                requirements: 'Minimum 1 il təcrübə\nAzərbaycan dilini yaxşı bilmək\n18 yaşdan yuxarı\nSəliqəli görünüş',
                employerId: 100001,
                status: 'active',
                createdAt: new Date(now - 2 * 3600000).toISOString()
            },
            {
                id: 300002,
                title: 'Baş Aşbaz',
                category: 'Aşbaz',
                company: 'Qarabağ Restoran',
                city: 'Bakı',
                salary: '90',
                experience: '3+ il',
                workingHours: '09:00 - 21:00',
                description: 'Premium restoranımıza baş aşbaz axtarılır. Azərbaycan və Avropa mətbəxini bilmək şərtdir. Menyu hazırlamaq və komandanı idarə etmək bacarığı tələb olunur. Yüksək maaş və bonus sistemi mövcuddur.',
                requirements: 'Minimum 3 il restoran təcrübəsi\nAzərbaycan mətbəxini mükəmməl bilmək\nHijyenik sertifikat\nKomanda idarəetmə bacarığı',
                employerId: 100001,
                status: 'active',
                createdAt: new Date(now - 5 * 3600000).toISOString()
            },
            {
                id: 300003,
                title: 'Barmen',
                category: 'Barmen',
                company: 'Sky Lounge Bar',
                city: 'Bakı',
                salary: '60',
                experience: '1+ il',
                workingHours: '18:00 - 02:00',
                description: 'Premium lounge barımıza barmen axtarılır. Klassik və müasir kokteyilləri hazırlamaq bacarığı şərtdir. Müştəri xidmətinə yönümlü, kreativ namizədlər üstünlük təşkil edir.',
                requirements: 'Barmen sertifikatı olanlara üstünlük\nKokteyil reseptlərini bilmək\n20 yaşdan yuxarı\nİngilis dili üstünlükdür',
                employerId: 100002,
                status: 'active',
                createdAt: new Date(now - 8 * 3600000).toISOString()
            },
            {
                id: 300004,
                title: 'Barista',
                category: 'Barista',
                company: 'Brew Coffee House',
                city: 'Bakı',
                salary: '35',
                experience: 'Tələb olunmur',
                workingHours: '08:00 - 20:00',
                description: 'Qəhvə evimizə barista axtarılır. Əvvəlcədən təcrübə olmasa belə öyrədilir. Müsbət yanaşma və öyrənməyə həvəs əsas şərtdir. Latte art bacarığı üstünlükdür.',
                requirements: 'Təcrübə tələb olunmur - təlim verilir\nQəhvəyə sevgi və maraq\nGülərüz və kommunikabel olmaq\n18 yaşdan yuxarı',
                employerId: 100002,
                status: 'active',
                createdAt: new Date(now - 12 * 3600000).toISOString()
            },
            {
                id: 300005,
                title: 'Aşbaz köməkçisi',
                category: 'Aşbaz köməkçisi',
                company: 'Dolma Evi',
                city: 'Gəncə',
                salary: '30',
                experience: 'Tələb olunmur',
                workingHours: '09:00 - 18:00',
                description: 'Gəncə şəhərindəki restoranımıza aşbaz köməkçisi axtarılır. Mətbəxdə əsas vəzifələri yerinə yetirmək, hazırlıq işlərini aparmaq. Öyrənmək istəyən gənclər üçün əla imkan.',
                requirements: 'Təcrübə tələb olunmur\n18 yaşdan yuxarı\nFiziki sağlamlıq\nMəsuliyyətli olmaq',
                employerId: 100003,
                status: 'active',
                createdAt: new Date(now - 24 * 3600000).toISOString()
            },
            {
                id: 300006,
                title: 'Host/Hostess',
                category: 'Host/Hostess',
                company: 'Grand Palace Hotel',
                city: 'Bakı',
                salary: '40',
                experience: 'Tələb olunmur',
                workingHours: '12:00 - 22:00',
                description: 'Otelimizin restoranına host/hostess axtarılır. Qonaqları qarşılama, masalara yönləndirmə və xidmət keyfiyyətini yüksək tutmaq əsas vəzifədir. Xoş görünüşlü və kommunikabel namizədlər müraciət edə bilər.',
                requirements: 'Azərbaycan və ingilis dili\nXoş görünüş və səliqəli geyim\nKommunikasiya bacarığı\n18 yaşdan yuxarı',
                employerId: 100001,
                status: 'active',
                createdAt: new Date(now - 36 * 3600000).toISOString()
            },
            {
                id: 300007,
                title: 'Ofisiant (Part-time)',
                category: 'Ofisiant',
                company: 'Pizza Corner',
                city: 'Sumqayıt',
                salary: '25',
                experience: 'Tələb olunmur',
                workingHours: '17:00 - 23:00',
                description: 'Part-time ofisiant axtarılır. Axşam saatlarında iş imkanı. Tələbələr üçün əla variant. Rahat iş mühiti və yaxşı bahşiş imkanı var.',
                requirements: 'Təcrübə tələb olunmur\n16 yaşdan yuxarı\nMəsuliyyətli olmaq\nAxşam saatlarında işləmək imkanı',
                employerId: 100002,
                status: 'active',
                createdAt: new Date(now - 48 * 3600000).toISOString()
            },
            {
                id: 300008,
                title: 'Bulaşıqçı',
                category: 'Bulaşıqçı',
                company: 'Sahil Restoran',
                city: 'Bakı',
                salary: '25',
                experience: 'Tələb olunmur',
                workingHours: '10:00 - 22:00',
                description: 'Restoranımıza bulaşıqçı axtarılır. Mətbəx təmizliyi və qab-qacaq yuyulması əsas vəzifədir. Nahar və axşam yeməyi təmin edilir.',
                requirements: 'Təcrübə tələb olunmur\nFiziki sağlamlıq\n18 yaşdan yuxarı',
                employerId: 100001,
                status: 'active',
                createdAt: new Date(now - 72 * 3600000).toISOString()
            },
            {
                id: 300009,
                title: 'Təcrübəli Barmen',
                category: 'Barmen',
                company: 'Neon Night Club',
                city: 'Bakı',
                salary: '70',
                experience: '1+ il',
                workingHours: '20:00 - 04:00',
                description: 'Gecə klubumuza təcrübəli barmen axtarılır. Sürətli və keyfiyyətli xidmət göstərə bilən namizədlər müraciət edə bilər. Yüksək bahşiş imkanı və bonus sistemi var.',
                requirements: 'Minimum 1 il barmen təcrübəsi\n20 yaşdan yuxarı\nGecə işləmək imkanı\nSürətli xidmət bacarığı',
                employerId: 100002,
                status: 'active',
                createdAt: new Date(now - 4 * 3600000).toISOString()
            },
            {
                id: 300010,
                title: 'Aşbaz (Mangal ustası)',
                category: 'Aşbaz',
                company: 'Mangal House',
                city: 'Bakı',
                salary: '55',
                experience: '1+ il',
                workingHours: '11:00 - 23:00',
                description: 'Mangal və BBQ üzrə ixtisaslaşmış aşbaz axtarılır. Ətlərin düzgün bişirilməsi və sousların hazırlanması təcrübəsi olan namizədlər müraciət etsin. Yüksək maaş təmin edilir.',
                requirements: '1+ il mangal/grill təcrübəsi\nHijyena qaydalarına riayət\nKomandada işləmək bacarığı',
                employerId: 100003,
                status: 'active',
                createdAt: new Date(now - 18 * 3600000).toISOString()
            }
        ];

        localStorage.setItem('teztap_jobs', JSON.stringify(sampleJobs));
        console.log('TezTap: ' + sampleJobs.length + ' elan uğurla yükləndi!');
    }
};

// ---- Auth helper ----
function isLoggedIn() {
    return DB.getCurrentUser() !== null;
}

// ---- Seed on load ----
DB.seedData();