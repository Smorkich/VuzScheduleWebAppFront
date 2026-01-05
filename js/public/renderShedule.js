function renderSchedule(lessons) {
    if (!lessons || lessons.length === 0) {
        scheduleOutput.innerHTML =
            '<div class="alert alert-info">Расписание пустое</div>';
        return;
    }

    cachedLessons = lessons;

const weekOffset = parseInt(document.querySelector('input[name="weekOffset"]:checked').value);
const now = new Date();
const map = {1:'MONDAY', 2:'TUESDAY', 3:'WEDNESDAY', 4:'THURSDAY', 5:'FRIDAY', 6:'SATURDAY', 0:'SUNDAY'};

if (weekOffset === 0) {
    // Если неделя текущая — ищем сегодняшний день
    const currentDayName = map[now.getDay()];
    activeDay = lessons.some(l => l.dayOfWeek === currentDayName) 
        ? currentDayName 
        : lessons[0].dayOfWeek;
} else {
    // Если неделя следующая — всегда открываем Понедельник (или первый доступный день)
    activeDay = lessons.some(l => l.dayOfWeek === 'MONDAY') 
        ? 'MONDAY' 
        : lessons[0].dayOfWeek;
}

    renderView();
}

function renderView() {
    scheduleOutput.innerHTML = `
        <div class="d-flex justify-content-end mb-3">
            <div class="btn-group btn-group-sm">
                <button class="btn btn-outline-secondary ${viewMode === 'cards' ? 'active' : ''}"
                        onclick="switchView('cards')">Карточки</button>
                <button class="btn btn-outline-secondary ${viewMode === 'table' ? 'active' : ''}"
                        onclick="switchView('table')">Таблица</button>
            </div>
        </div>
        <div id="scheduleContent"></div>
    `;

    viewMode === 'cards' ? renderCardsView() : renderTable();
}

function switchView(mode) {
    viewMode = mode; // Меняем режим в state.js
    renderView();    // Перерисовываем всё
}

/* ================= CARDS ================= */

function renderCardsView() {
    const container = document.getElementById('scheduleContent');

    let html = `<ul class="nav nav-tabs mb-3">`;

    Object.entries(DAYS).forEach(([key, label]) => {
        if (!cachedLessons.some(l => l.dayOfWeek === key)) return;

       html += `
    <li class="nav-item">
        <button class="nav-link ${activeDay === key ? 'active' : ''}"
                onclick="switchDay('${key}')">
            ${label} <br>
            <small style="font-size: 0.7em opacity: 0.8">${getDateForDay(key)}</small>
        </button>
    </li>`;
    });

    html += `</ul><div id="dayContent" class="row"></div>`;
    container.innerHTML = html;

    renderDay(activeDay);
}

function switchDay(day) {
    activeDay = day;
    renderDay(day);

    document.querySelectorAll('.nav-link').forEach(b => b.classList.remove('active'));
    document.querySelector(`[onclick="switchDay('${day}')"]`)?.classList.add('active');
}

function renderDay(dayKey) {
    const container = document.getElementById('dayContent');

    const lessons = cachedLessons
        .filter(l => l.dayOfWeek === dayKey)
        .sort((a, b) => a.startTime.localeCompare(b.startTime));

    container.innerHTML = lessons.map(l => {
        const now = isNow(l);
        return `
        <div class="col-12 mb-2">
            <div class="card border-start border-4 ${now ? 'border-danger' : 'border-primary'}">
                <div class="card-body py-2 d-flex justify-content-between">
                    <div class="fw-bold text-muted" style="width:120px">
                        ${l.startTime.slice(0,5)} – ${l.endTime.slice(0,5)}
                    </div>
                    <div class="flex-grow-1 px-3">
                        <div class="fw-semibold">${l.subject.name}</div>
                        <small class="text-muted">${l.teacher.fullName}</small>
                    </div>
                    <div class="text-end">
                        ${now ? `<span class="badge bg-danger mb-1">Идёт сейчас</span><br>` : ''}
                        <span class="badge bg-light text-dark border">
                            ауд. ${l.classroom.name}
                        </span>
                    </div>
                </div>
            </div>
        </div>`;
    }).join('');
}

/* ================= TABLE ================= */

function renderTable() {
    const container = document.getElementById('scheduleContent');

    // 1. Получаем уникальное время (строки)
    const times = [...new Set(cachedLessons.map(l => l.startTime))].sort();
    
    // 2. Определяем, какие колонки нам нужны. 
    // Т.к. мы добавили даты, лучше сгруппировать по парам "День - Дата"
    const activeDaysInLessons = [...new Set(cachedLessons.map(l => l.dayOfWeek))];
    const columns = Object.entries(DAYS).filter(([key]) => activeDaysInLessons.includes(key));

    const matrix = {};
    times.forEach(t => {
        matrix[t] = {};
        cachedLessons.forEach(l => {
            if (l.startTime === t) {
                // Если на один день и время несколько дат, берем первую найденную 
                // или фильтруем cachedLessons заранее по нужной неделе
                matrix[t][l.dayOfWeek] = l;
            }
        });
    });

    let html = `
    <div class="table-responsive">
    <table class="table table-bordered align-middle text-center bg-white shadow-sm">
    <thead class="table-light">
        <tr>
            <th style="width: 100px;">Время</th>`;
    
    columns.forEach(([key, label]) => {
        // Находим дату для этого дня из пришедших данных
        const sample = cachedLessons.find(l => l.dayOfWeek === key);
        const dateStr = sample ? sample.lessonDate.split('-').reverse().slice(0,2).join('.') : '';
        html += `<th>${label}<br><small class="text-muted fw-normal">${dateStr}</small></th>`;
    });

    html += `</tr></thead><tbody>`;

    times.forEach(time => {
        html += `<tr><th class="table-light">${time.slice(0,5)}</th>`;

        columns.forEach(([dayKey]) => {
            const l = matrix[time][dayKey];
            if (l) {
                html += `
                <td class="p-2">
                    <div class="fw-bold text-primary">${l.subject.name}</div>
                    <div style="font-size: 0.85rem;">${l.teacher.fullName}</div>
                    <span class="badge bg-light text-dark border mt-1">ауд. ${l.classroom.name}</span>
                </td>`;
            } else {
                html += `<td class="text-muted bg-light" style="opacity: 0.5">—</td>`;
            }
        });
        html += `</tr>`;
    });

    html += `</tbody></table></div>`;
    container.innerHTML = html;
}