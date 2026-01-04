function renderSchedule(lessons) {
    if (!lessons || lessons.length === 0) {
        scheduleOutput.innerHTML =
            '<div class="alert alert-info">Расписание пустое</div>';
        return;
    }

    cachedLessons = lessons;

    const today = new Date().getDay();
    const map = {1:'MONDAY',2:'TUESDAY',3:'WEDNESDAY',4:'THURSDAY',5:'FRIDAY',6:'SATURDAY'};
    activeDay = map[today] && lessons.some(l => l.dayOfWeek === map[today])
        ? map[today]
        : lessons[0].dayOfWeek;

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
                        onclick="switchDay('${key}')">${label}</button>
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

    const times = [...new Set(cachedLessons.map(l => l.startTime))].sort();
    const matrix = {};

    times.forEach(t => matrix[t] = {});
    cachedLessons.forEach(l => matrix[l.startTime][l.dayOfWeek] = l);

    let html = `
    <div class="table-responsive">
    <table class="table table-bordered text-center">
    <thead><tr><th>Время</th>`;

    Object.entries(DAYS).forEach(([k, v]) => {
        if (cachedLessons.some(l => l.dayOfWeek === k)) {
            html += `<th>${v}</th>`;
        }
    });

    html += `</tr></thead><tbody>`;

    times.forEach(time => {
        html += `<tr><th>${time.slice(0,5)}</th>`;

        Object.keys(DAYS).forEach(day => {
            if (!cachedLessons.some(l => l.dayOfWeek === day)) return;

            const l = matrix[time][day];
            html += l
                ? `<td><b>${l.subject.name}</b><br>${l.teacher.fullName}<br>ауд. ${l.classroom.name}</td>`
                : `<td class="text-muted">—</td>`;
        });

        html += `</tr>`;
    });

    html += `</tbody></table></div>`;
    container.innerHTML = html;
}