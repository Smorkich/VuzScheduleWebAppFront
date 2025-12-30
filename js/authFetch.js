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

