async function handleLogin(username, password) {
    const params = new URLSearchParams();
    params.append('username', username);
    params.append('password', password);

    try {
        const response = await fetch(API_BASE + "/auth/login", {
            method: 'POST',
            body: params, // Передаем как form-data, раз на бэке @RequestParam
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        if (response.ok) {
            const data = await response.json();
            localStorage.setItem('token', data.token); // Сохраняем JWT!
            window.location.href = '/index.html'; // Уходим на главную
        } else {
            const err = await response.json();
            alert('Ошибка: ' + err.error);
        }
    } catch (e) {
        console.error(e);
        alert('Сервер недоступен');
    }
}