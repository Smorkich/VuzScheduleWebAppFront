async function init() {
    updateAuthUI();
    try {
        await loadGroups();
        console.log("Группы загружены", allGroups);
    } catch (e) {
        console.error("Не удалось загрузить группы", e);
    }
}

courseSelect.addEventListener('change', (e) => {
    const course = parseInt(e.target.value);
    groupSelect.innerHTML = '<option value="" selected disabled>Выберите группу</option>';

    const filtered = allGroups.filter(g => g.course === course);
    filtered.forEach(group => {
        const opt = document.createElement('option');
        opt.value = group.id;
        opt.textContent = group.name;
        groupSelect.appendChild(opt);
    });

    groupSelect.disabled = false;
});

groupSelect.addEventListener('change', () => showBtn.disabled = false);

showBtn.addEventListener('click', async () => {
    const groupId = groupSelect.value;

    if (!groupId) {
        scheduleOutput.innerHTML = `
            <div class="alert alert-warning">
                Пожалуйста, выберите группу
            </div>`;
        return;
    }

    scheduleOutput.innerHTML =
        '<div class="text-center"><div class="spinner-border text-primary"></div></div>';

    try {
        const lessons = await loadLessonsByGroup(groupId);
        renderSchedule(lessons);
    } catch (e) {
        scheduleOutput.innerHTML =
            `<div class="alert alert-danger">Не удалось загрузить расписание</div>`;
    }
});


function updateAuthUI() {
    const token = localStorage.getItem('token');
    const authBtn = document.querySelector('#authBtn');
    const adminLink = document.querySelector('#adminLink');
    
    if (token) {
        // 1. Декодируем токен
        const userData = parseJwt(token);
        
        // 2. Меняем кнопку Войти -> Выйти
        authBtn.textContent = 'Выйти';
        authBtn.onclick = () => {
            localStorage.removeItem('token');
            location.reload();
        };

        // 3. Если роль ADMIN — показываем ссылку на админку
        // В бэкенде ты писал .claim("role", user.getRole().name())
        if (userData && userData.role === 'ADMIN') {
            adminLink.classList.remove('d-none');
        }

    } else {
        authBtn.textContent = 'Войти';
        authBtn.onclick = () => window.location.href = '/login.html';
        adminLink.classList.add('d-none');
    }
}


function parseJwt(token) {
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        return JSON.parse(jsonPayload);
    } catch (e) {
        return null;
    }
}
// const loginBtn = document.querySelector('.btn-outline-light'); // твоя кнопка Войти

// loginBtn.addEventListener('click', async () => {
//     const username = 'admin'; // можешь брать из input
//     const password = 'admin';

//     const params = new URLSearchParams();
//     params.append('username', username);
//     params.append('password', password);

//     const response = await fetch('http://localhost:8090/login', {
//         method: 'POST',
//         body: params,
//         credentials: 'include', // важно, чтобы сессия работала
//         headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
//     });

//     if (response.redirected) {
//         window.location.href = response.url; // редирект на /admin
//     } else {
//         alert('Ошибка входа');
//     }
// });


document.addEventListener('DOMContentLoaded', init);
