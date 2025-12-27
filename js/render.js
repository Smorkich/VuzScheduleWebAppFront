function renderSchedule(lessons) {
    if (lessons.length === 0) {
        scheduleOutput.innerHTML = '<div class="alert alert-info">Расписание пока пустое</div>';
        return;
    }

    cachedLessons = lessons;

    // определяем день по умолчанию
    if (!activeDay) {
        const today = new Date().getDay(); // 0–6
        const map = {1:'MONDAY',2:'TUESDAY',3:'WEDNESDAY',4:'THURSDAY',5:'FRIDAY',6:'SATURDAY'};
        activeDay = map[today] || lessons[0].dayOfWeek;
    }

    renderTabs();
    renderDay(activeDay);
}

function renderTabs() {
    let html = `
        <div class="d-flex justify-content-between align-items-center mb-2">
            <ul class="nav nav-tabs">
    `;

    Object.entries(DAYS).forEach(([key, label]) => {
        const hasLessons = cachedLessons.some(l => l.dayOfWeek === key);
        if (!hasLessons) return;

        html += `
            <li class="nav-item">
                <button class="nav-link ${activeDay === key ? 'active' : ''}"
                    onclick="switchDay('${key}')">
                    ${label}
                </button>
            </li>`;
    });

    html += `
            </ul>

            <div class="btn-group btn-group-sm">
                <button class="btn btn-outline-secondary ${viewMode === 'cards' ? 'active' : ''}"
                        onclick="switchView('cards')">Карточки</button>
                <button class="btn btn-outline-secondary ${viewMode === 'table' ? 'active' : ''}"
                        onclick="switchView('table')">Таблица</button>
            </div>
        </div>

        <div id="dayContent" class="row"></div>
    `;

    scheduleOutput.innerHTML = html;
}

function switchView(mode) {
    viewMode = mode;
    renderTabs();

    if (viewMode === 'cards') {
        renderDay(activeDay);
    } else {
        renderTable();
    }
}


function renderTable() {
    const container = document.getElementById('dayContent');

    // 1. уникальные времена
    const times = [...new Set(cachedLessons.map(l => l.startTime))]
        .sort();

    // 2. матрица
    const matrix = {};
    times.forEach(t => matrix[t] = {});
    cachedLessons.forEach(l => {
        matrix[l.startTime][l.dayOfWeek] = l;
    });

    // 3. рендер таблицы
    let html = `
        <div class="table-responsive">
            <table class="table table-bordered align-middle text-center">
                <thead class="table-light">
                    <tr>
                        <th style="width:120px">Время</th>
    `;

    Object.entries(DAYS).forEach(([key, label]) => {
        html += `<th>${label}</th>`;
    });

    html += `</tr></thead><tbody>`;

    times.forEach(time => {
        html += `<tr><th>${time}</th>`;

        Object.keys(DAYS).forEach(day => {
            const lesson = matrix[time][day];
            if (!lesson) {
                html += `<td class="text-muted">—</td>`;
            } else {
                const now = isNow(lesson);
                html += `
                    <td class="${now ? 'table-danger' : ''}">
                        <div class="fw-semibold">${lesson.subject.name}</div>
                        <div class="small text-muted">${lesson.teacher.fullName}</div>
                        <div class="small">ауд. ${lesson.classroom.name}</div>
                        ${now ? `<span class="badge bg-danger mt-1">Идёт сейчас</span>` : ''}
                    </td>
                `;
            }
        });

        html += `</tr>`;
    });

    html += `</tbody></table></div>`;
    container.innerHTML = html;
}


function switchDay(day) {
    activeDay = day;
    renderTabs();
    renderDay(day);
}

function renderDay(dayKey) {
    const container = document.getElementById('dayContent');

    const dayLessons = cachedLessons
        .filter(l => l.dayOfWeek === dayKey)
        .sort((a, b) => a.startTime.localeCompare(b.startTime));

    let html = '';

    dayLessons.forEach(lesson => {
        const now = isNow(lesson);

        html += `
        <div class="col-12 mb-2">
            <div class="card shadow-sm border-start border-4 ${now ? 'now' : 'border-primary'}">
                <div class="card-body py-2 d-flex justify-content-between align-items-center">
                    <div style="width: 120px" class="fw-bold text-muted">
                        ${lesson.startTime.substring(0,5)} – ${lesson.endTime.substring(0,5)}
                    </div>

                    <div class="flex-grow-1 px-3">
                        <h6 class="mb-0">${lesson.subject.name}</h6>
                        <small class="text-muted">
                            ${lesson.teacher.fullName} (${lesson.lessonType})
                        </small>
                    </div>

                    <div class="text-end">
                        ${now ? `<span class="badge bg-danger now-badge mb-1">Идёт сейчас</span><br>` : ''}
                        <span class="badge bg-light text-dark border">
                            ауд. ${lesson.classroom.name}
                        </span>
                    </div>
                </div>
            </div>
        </div>`;
    });

    container.innerHTML = html;
}