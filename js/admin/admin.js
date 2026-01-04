const lessonModal = new bootstrap.Modal(document.getElementById('lessonModal'));

async function switchTab(tab) {
    currentTab = tab;
    
    // 1. Меняем заголовок страницы
    document.getElementById('pageTitle').innerText = tableConfigs[tab].title;
    
    // 2. Подсвечиваем активную вкладку в сайдбаре
    document.querySelectorAll('#sidebar .nav-link').forEach(link => {
        link.classList.remove('active');
        // Проверяем, содержит ли onclick имя нашей вкладки
        if (link.getAttribute('onclick')?.includes(`'${tab}'`)) {
            link.classList.add('active');
        }
    });

    renderTableHead(tab);

    const filters = document.getElementById('lessonFilters');
    const addBtn = document.querySelector('[onclick="openCreateModal()"]');

    if (tab === 'lessons') {
        filters.classList.remove('d-none');
        addBtn.innerText = "Добавить занятие";
        await loadGroupsForLessons(); // Группы для фильтра сверху
    } else {
        filters.classList.add('d-none');
        addBtn.innerText = `Добавить: ${tableConfigs[tab].title.toLowerCase()}`;
        selectedGroupId = null;
        await refreshTable();
    }
}

document.getElementById('lessonGroupSelect')
    .addEventListener('change', async (e) => {
        selectedGroupId = e.target.value;
        await refreshTable();
    });

async function refreshTable() {
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = '<tr><td colspan="10" class="text-center">Загрузка...</td></tr>';

    try {
        let data;

        if (currentTab === 'lessons') {
            if (!selectedGroupId) {
                tbody.innerHTML =
                    '<tr><td colspan="10" class="text-muted text-center">Выберите группу</td></tr>';
                return;
            }
            data = await apiGet(`/lessons/by-group/${selectedGroupId}`);
        } else {
            data = await apiGet(`/${currentTab}`);
        }

        tbody.innerHTML = data.map(item => renderRow(currentTab, item)).join('');
    } catch (e) {
        tbody.innerHTML =
            `<tr><td colspan="10" class="text-danger">${e.message}</td></tr>`;
    }
}

async function handleDelete(entity, id) {
    if (!confirm('Удалить запись?')) return;
    try {
        await apiAdmin(`/${entity}/${id}`, 'DELETE');
        await refreshTable();
    } catch (e) {
        alert("Ошибка при удалении: " + e.message);
    }
}

// Загрузка списков для выпадающих меню в модалке
async function openCreateModal() {
    // Если мы на вкладке "Расписание", нужно загрузить данные для всех селектов
    if (currentTab === 'lessons') {
        try {
            // Загружаем всё параллельно
            const [groups, teachers, subjects, classrooms] = await Promise.all([
                apiGet("/groups"),
                apiGet("/teachers"),
                apiGet("/subjects"),
                apiGet("/classrooms")
            ]);

            updateSelect('formGroup', groups);
            updateSelect('formTeacher', teachers, true); // true, так как это люди
            updateSelect('formSubject', subjects);
            updateSelect('formClassroom', classrooms);

            lessonModal.show();
        } catch (e) {
            alert("Ошибка при подготовке формы: " + e.message);
        }
    } else {
        // Для остальных вкладок (Группы, Учителя и т.д.) 
        // можно либо сделать другую модалку, либо выводить alert
        alert("Функция добавления для этой секции в разработке");
    }
}

function updateSelect(id, items, isPerson = false) {
   const select = document.getElementById(id);
    if (!select) return;

    select.innerHTML = items.map(i => {
        // Если это человек (учитель), склеиваем ФИО, иначе берем поле name
        const text = isPerson 
            ? `${i.lastName || ''} ${i.firstName || ''} ${i.middleName || ''}`.trim() 
            : (i.name || 'Без названия');
            
        return `<option value="${i.id}">${text}</option>`;
    }).join('');
}

async function saveLesson() {
    const form = document.getElementById('lessonForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    // Преобразование id из строк в числа, если бэкенд требует Long/Integer
    data.groupId = parseInt(data.group);
    data.subjectId = parseInt(data.subject);
    data.teacherId = parseInt(data.teacher);
    data.classroomId = parseInt(data.classroom);

    // Добавляем секунды для LocalTime в Spring
    data.startTime += ":00";
    data.endTime += ":00";
    
    try {
        await createLesson(data); // Используем функцию из adminApi.js
        lessonModal.hide();
        form.reset(); // Очищаем форму
        await refreshTable();
    } catch (e) {
        alert("Ошибка сохранения: " + e.message);
    }
}

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    // Проверка прав
    const token = localStorage.getItem('token');
    const user = parseJwt(token);
    if (!user || user.role !== 'ADMIN') {
        window.location.href = '/';
        return;
    }
    switchTab('lessons');
});
async function loadGroupsForLessons() {
    const select = document.getElementById('lessonGroupSelect');
    select.innerHTML = '<option value="">Выберите группу</option>';

    const groups = await apiGet('/groups');

    groups.forEach(g => {
        const opt = document.createElement('option');
        opt.value = g.id;
        opt.textContent = g.name;
        select.appendChild(opt);
    });
}