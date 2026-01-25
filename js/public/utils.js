function isNow(lesson) {
    const now = new Date();
    const map = {0:'SUNDAY', 1:'MONDAY', 2:'TUESDAY', 3:'WEDNESDAY', 4:'THURSDAY', 5:'FRIDAY', 6:'SATURDAY'};
    const today = map[now.getDay()];
    
    // Проверяем, что неделя в фильтре — текущая (offset 0)
    const weekOffset = parseInt(document.querySelector('input[name="weekOffset"]:checked')?.value || 0);
    if (weekOffset !== 0) return false;

    if (lesson.dayOfWeek !== today) return false;

    const time = now.getHours().toString().padStart(2, '0') + ":" + now.getMinutes().toString().padStart(2, '0');
    return lesson.startTime <= time && lesson.endTime > time;
}

function getDateForDay(dayOfWeekEn) {
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const targetIndex = days.indexOf(dayOfWeekEn);
    const now = new Date();
    
    // Учитываем выбранную неделю
    const weekOffset = parseInt(document.querySelector('input[name="weekOffset"]:checked')?.value || 0);
    if (weekOffset === 1) now.setDate(now.getDate() + 7);

    const todayIndex = now.getDay();
    const diff = targetIndex - todayIndex;
    
    const targetDate = new Date(now);
    targetDate.setDate(now.getDate() + diff);
    
    return targetDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}