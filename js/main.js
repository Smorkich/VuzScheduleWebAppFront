async function init() {
    try {
        await loadGroups();
        console.log("Группы загружены", allGroups);
    } catch (e) {
        console.error("Не удалось загрузить группы", e);
    }
}

courseSelect.addEventListener('change', (e) => {
    const course = parseInt(e.target.value);
    groupSelect.innerHTML = '<option value="" selected disabled>Выберите группу</option>';

    const filtered = allGroups.filter(g => g.course === course);
    filtered.forEach(group => {
        const opt = document.createElement('option');
        opt.value = group.id;
        opt.textContent = group.name;
        groupSelect.appendChild(opt);
    });

    groupSelect.disabled = false;
});

groupSelect.addEventListener('change', () => showBtn.disabled = false);

showBtn.addEventListener('click', async () => {
    const groupId = groupSelect.value;

    if (!groupId) {
        scheduleOutput.innerHTML = `
            <div class="alert alert-warning">
                Пожалуйста, выберите группу
            </div>`;
        return;
    }

    scheduleOutput.innerHTML =
        '<div class="text-center"><div class="spinner-border text-primary"></div></div>';

    try {
        const lessons = await loadLessonsByGroup(groupId);
        renderSchedule(lessons);
    } catch (e) {
        scheduleOutput.innerHTML =
            `<div class="alert alert-danger">Не удалось загрузить расписание</div>`;
    }
});

document.addEventListener('DOMContentLoaded', init);
