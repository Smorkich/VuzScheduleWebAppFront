async function authFetch(url, options = {}) {
    const token = localStorage.getItem('token');
    
    const headers = {
        ...(options.headers || {})
    };

    // Добавляем токен, только если он есть
    if (token) {
        headers['Authorization'] = 'Bearer ' + token;
    }

    const response = await fetch(url, {
        ...options,
        headers
    });

    // Если сервер сказал "Сорри, ты кто?", и у нас был токен — значит он протух
    if (response.status === 401) {
        console.warn("Сессия истекла или неавторизован");
        localStorage.removeItem('token');
        // Не всегда стоит редиректить сразу, но для защищенных страниц — да
        if (!url.includes('/api/auth/')) {
             window.location.href = '/login.html';
        }
    }

    return response;
}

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
function logout() {
    localStorage.removeItem('token');
    window.location.href = '/index.html';
}