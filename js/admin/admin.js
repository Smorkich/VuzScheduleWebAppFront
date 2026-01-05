const lessonModal = new bootstrap.Modal(document.getElementById('lessonModal'));

document.addEventListener('DOMContentLoaded', () => {
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('lessonDateFilter');
    if (dateInput) dateInput.value = today;
});
document.getElementById('lessonDateFilter').addEventListener('change', async () => {
    await refreshTable();
});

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
    const addBtn = document.getElementById('addRecordBtn'); // Используем ID

    if (tab === 'lessons') {
        filters.classList.remove('d-none');
        addBtn.innerText = "Добавить занятие";
        addBtn.disabled = false; // На всякий случай
        await loadGroupsForLessons();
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
        if (currentTab === 'lessons') {
            if (!selectedGroupId) {
                tbody.innerHTML = '<tr><td colspan="10" class="text-center">Выберите группу</td></tr>';
                return;
            }

            // Получаем ВСЕ занятия группы
            let data = await apiGet(`/lessons/by-group/${selectedGroupId}`);
            
            // Фильтруем по неделе (если выбрана дата)
            const filterDate = document.getElementById('lessonDateFilter').value;
            if (filterDate) {
                data = filterByWeek(data, filterDate);
            }

            // Сортируем по дате и времени для порядка
            data.sort((a, b) => (a.lessonDate + a.startTime).localeCompare(b.lessonDate + b.startTime));

            tbody.innerHTML = data.map(item => renderRow(currentTab, item)).join('');
        } else {
            // Для остальных вкладок без изменений
            const data = await apiGet(`/${currentTab}`);
            tbody.innerHTML = data.map(item => renderRow(currentTab, item)).join('');
        }
    } catch (e) {
        tbody.innerHTML = `<tr><td colspan="10" class="text-danger">${e.message}</td></tr>`;
    }
}
function filterByWeek(lessons, dateStr) {
    const selectedDate = new Date(dateStr);
    const day = selectedDate.getDay(); // 0 (Вс) - 6 (Сб)
    const diff = selectedDate.getDate() - day + (day === 0 ? -6 : 1); // Установка на Пн
    
    const monday = new Date(selectedDate.setDate(diff));
    monday.setHours(0,0,0,0);
    
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23,59,59,999);

    return lessons.filter(lesson => {
        const lDate = new Date(lesson.lessonDate);
        return lDate >= monday && lDate <= sunday;
    });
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
    const form = document.getElementById('lessonForm');
    const lessonIdInput = document.getElementById('formLessonId');
    
    if (!form || !lessonIdInput) {
        console.error("Форма или поле ID не найдены в DOM");
        return;
    }

    form.reset(); 
    lessonIdInput.value = ""; 
    document.querySelector('#lessonModal .modal-title').innerText = "Добавить занятие";

    if (currentTab === 'lessons') {
        try {
            await prepareModalSelects();
            lessonModal.show();
        } catch (e) {
            alert("Ошибка при подготовке формы: " + e.message);
        }
    } else {
        alert("Добавление для секции " + currentTab + " пока не реализовано");
    }
}

function updateSelect(id, items, isPerson = false) {
    const select = document.getElementById(id);
    if (!select) return;

    select.innerHTML = items.map(i => {
        let text;
        if (isPerson) {
            // Сначала пробуем fullName (как в нашей БД), иначе клеим из частей
            text = i.fullName || `${i.lastName || ''} ${i.firstName || ''} ${i.middleName || ''}`.trim();
            if (!text) text = "Преподаватель #" + i.id;
        } else {
            text = i.name || 'Без названия';
        }
            
        return `<option value="${i.id}">${text}</option>`;
    }).join('');
}

async function saveLesson() {
    const form = document.getElementById('lessonForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    // Проверка даты
    if (!data.lessonDate) {
        alert("Пожалуйста, выберите дату");
        return;
    }

    // Авто-день недели
    const dateObj = new Date(data.lessonDate);
    const dayNames = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    data.dayOfWeek = dayNames[dateObj.getDay()];

    // Формат времени
    if (data.startTime && data.startTime.length === 5) data.startTime += ":00";
    if (data.endTime && data.endTime.length === 5) data.endTime += ":00";

    try {
        const id = document.getElementById('formLessonId').value;
        // ВАЖНО: для PUT обычно нужен путь /admin/lessons/ID, а для POST просто /admin/lessons
        const url = id ? `/lessons/${id}` : '/lessons';
        const method = id ? 'PUT' : 'POST';

        await apiAdmin(url, method, data);
        
        lessonModal.hide();
        await refreshTable();
        form.reset();
    } catch (e) {
        console.error("Save error:", e);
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

async function openEditModal(id) {
    try {
        const lessonIdInput = document.getElementById('formLessonId');
        if (!lessonIdInput) throw new Error("Поле formLessonId не найдено");

        await prepareModalSelects(); 
        const lesson = await apiGet(`/lessons/${id}`);
        
        // Заполняем ID
        lessonIdInput.value = lesson.id;
        
        // Заполняем селекты (используем ID элементов из твоего HTML)
        document.getElementById('formGroup').value = lesson.group?.id || '';
        document.getElementById('formSubject').value = lesson.subject?.id || '';
        document.getElementById('formTeacher').value = lesson.teacher?.id || '';
        document.getElementById('formClassroom').value = lesson.classroom?.id || '';
        
        // Дата и время
        document.getElementById('modalDate').value = lesson.lessonDate || '';
        
        const form = document.getElementById('lessonForm');
        form.querySelector('[name="startTime"]').value = lesson.startTime?.substring(0, 5) || '';
        form.querySelector('[name="endTime"]').value = lesson.endTime?.substring(0, 5) || '';
        form.querySelector('[name="lessonType"]').value = lesson.lessonType || '';

        document.querySelector('#lessonModal .modal-title').innerText = "Редактировать занятие";
        lessonModal.show();
    } catch (e) {
        console.error(e);
        alert("Ошибка при загрузке данных: " + e.message);
    }
}

// Вынеси загрузку селектов в отдельную функцию, чтобы не дублировать код
async function prepareModalSelects() {
    const [groups, teachers, subjects, classrooms] = await Promise.all([
        apiGet("/groups"),
        apiGet("/teachers"),
        apiGet("/subjects"),
        apiGet("/classrooms")
    ]);

    updateSelect('formGroup', groups);
    updateSelect('formTeacher', teachers, true);
    updateSelect('formSubject', subjects);
    updateSelect('formClassroom', classrooms);
}

// document.getElementById('modalDate').addEventListener('change', function(e) {
//     const date = new Date(e.target.value);
//     const dayNames = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
//     const dayOfWeek = dayNames[date.getDay()];
    
//     // Автоматически ставим нужный DayOfWeek в селекте
//     const daySelect = document.querySelector('select[name="dayOfWeek"]');
//     if (daySelect) daySelect.value = dayOfWeek;
// });