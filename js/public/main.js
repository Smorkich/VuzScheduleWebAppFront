document.addEventListener('DOMContentLoaded', init);

async function init() {
    updateAuthUI();

    try {
        // ОШИБКА БЫЛА ТУТ: нужно присвоить результат переменной
        allGroups = await loadGroups(); 
        console.log('Группы успешно записаны в state:', allGroups);
    } catch (e) {
        console.error('Не удалось загрузить группы', e);
    }

    groupSelect.disabled = true;
    showBtn.disabled = true;
}

/* ================= SELECTS ================= */

courseSelect.addEventListener('change', (e) => {
    const course = parseInt(e.target.value);

    groupSelect.innerHTML =
        '<option value="" selected disabled>Выберите группу</option>';

    cachedLessons = [];
    activeDay = null;
    scheduleOutput.innerHTML = '';
    showBtn.disabled = true;

    const filtered = allGroups.filter(g => g.course === course);

    filtered.forEach(group => {
        const opt = document.createElement('option');
        opt.value = group.id;
        opt.textContent = group.name;
        groupSelect.appendChild(opt);
    });

    groupSelect.disabled = false;
});

groupSelect.addEventListener('change', () => {
    showBtn.disabled = false;
});

/* ================= LOAD SCHEDULE ================= */

showBtn.addEventListener('click', async () => {
    const groupId = groupSelect.value;

    if (!groupId) {
        scheduleOutput.innerHTML =
            `<div class="alert alert-warning">Выберите группу</div>`;
        return;
    }

    scheduleOutput.innerHTML =
        '<div class="text-center"><div class="spinner-border text-primary"></div></div>';

    try {
        const lessons = await loadLessonsByGroup(groupId);
        renderSchedule(lessons);
    } catch {
        scheduleOutput.innerHTML =
            `<div class="alert alert-danger">Не удалось загрузить расписание</div>`;
    }
});