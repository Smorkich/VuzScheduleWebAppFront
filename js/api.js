async function apiGet(url) {
    try {
        const resp = await authFetch(API_BASE + url);
        if (!resp.ok) {
            const errorData = await resp.json().catch(() => ({}));
            console.error(`Ошибка ${resp.status}:`, errorData);
            throw new Error(`Сервер вернул ${resp.status}`);
        }
        return await resp.json();
    } catch (err) {
        console.error("Критическая ошибка запроса:", err);
        throw err;
    }
}


async function loadGroups() {
    allGroups = await apiGet("/groups");
}

async function loadLessonsByGroup(groupId) {
    return await apiGet(`/lessons/by-group/${groupId}`);
}
