document.addEventListener('DOMContentLoaded', init);

async function init() {
    updateAuthUI();

    try {
        allGroups = await loadGroups(); 
        console.log('Группы загружены:', allGroups);
    } catch (e) {
        console.error('Не удалось загрузить группы', e);
    }

    // Слушатель переключателя недель для мгновенного обновления
    document.querySelectorAll('input[name="weekOffset"]').forEach(radio => {
        radio.addEventListener('change', () => {
            if (groupSelect.value) showBtn.click();
        });
    });
}

courseSelect.addEventListener('change', (e) => {
    const course = parseInt(e.target.value);
    groupSelect.innerHTML = '<option value="" selected disabled>Выберите группу</option>';
    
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

showBtn.addEventListener('click', async () => {
    const groupId = groupSelect.value;
    const weekOffset = parseInt(document.querySelector('input[name="weekOffset"]:checked').value);

    if (!groupId) return;

    scheduleOutput.innerHTML = '<div class="text-center"><div class="spinner-border text-primary"></div></div>';

    try {
        let lessons = await loadLessonsByGroup(groupId);
        
        // Вычисляем целевую дату (сегодня или +7 дней)
        const targetDate = new Date();
        if (weekOffset === 1) targetDate.setDate(targetDate.getDate() + 7);
        
        // Фильтруем только те занятия, которые попадают в нужную неделю
        lessons = filterByWeek(lessons, targetDate);
        
        renderSchedule(lessons); 
    } catch (e) {
        console.error(e);
        scheduleOutput.innerHTML = `<div class="alert alert-danger">Ошибка загрузки данных</div>`;
    }
});

function filterByWeek(lessons, referenceDate) {
    const date = new Date(referenceDate);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Установка на Понедельник
    
    const monday = new Date(date.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    return lessons.filter(l => {
        const lDate = new Date(l.lessonDate);
        return lDate >= monday && lDate <= sunday;
    });
}