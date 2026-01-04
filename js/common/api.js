const API_BASE = "http://localhost:8090/api";

async function apiGet(url) {
    try {
        const resp = await authFetch(API_BASE + url); // authFetch уже есть в коде
        if (!resp.ok) throw new Error(`Ошибка ${resp.status}`);
        return await resp.json();
    } catch (err) {
        console.error("Ошибка apiGet:", err);
        throw err;
    }
}

// --- АДМИНСКИЕ ЗАПРОСЫ (C.U.D. - Create, Update, Delete) ---

/**
 * Универсальный метод для админских действий.
 * Автоматически добавляет /admin к URL.
 */
async function apiAdminRequest(endpoint, method, data = null) {
    try {
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (data) {
            options.body = JSON.stringify(data);
        }

        const resp = await authFetch(API_BASE + "/admin" + endpoint, options);

        if (!resp.ok) {
            const errorText = await resp.text();
            throw new Error(`Ошибка сервера (${resp.status}): ${errorText}`);
        }

        // Если это удаление (204 No Content), возвращаем true
        if (resp.status === 204) return true;

        // В остальных случаях парсим JSON (для созданных/обновленных объектов)
        return await resp.json();
    } catch (err) {
        console.error(`Критическая ошибка ${method}:`, err);
        throw err;
    }
}

async function apiAdmin(endpoint, method, data = null) {
    switch(method) {
        case 'POST': return await apiPost(endpoint, data);
        case 'PUT': return await apiPut(endpoint, data);
        case 'DELETE': return await apiDelete(endpoint);
        default: throw new Error('Неподдерживаемый метод для admin API');
    }
}

// Удобные обертки для админки
const apiPost = (url, data) => apiAdminRequest(url, 'POST', data);
const apiPut = (url, data) => apiAdminRequest(url, 'PUT', data);
const apiDelete = (url) => apiAdminRequest(url, 'DELETE');

// --- ПРИМЕРЫ ИСПОЛЬЗОВАНИЯ В АДМИНКЕ ---

// Группы
async function loadGroups() {
    return await apiGet("/groups");
}

async function loadLessonsByGroup(groupId) {
    return await apiGet(`/lessons/by-group/${groupId}`);
}

async function createGroup(groupDto) {
    return await apiPost("/groups", groupDto); // Уйдет на /api/admin/groups
}

async function deleteGroup(id) {
    return await apiDelete(`/groups/${id}`); // Уйдет на /api/admin/groups/1
}

async function deleteLesson(id) {
    return await apiDelete(`/lessons/${id}`); // Уйдет на /api/admin/lessons/1
}
