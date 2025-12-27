function isNow(lesson) {
    const now = new Date();

    const jsDayMap = {
        1: 'MONDAY',
        2: 'TUESDAY',
        3: 'WEDNESDAY',
        4: 'THURSDAY',
        5: 'FRIDAY',
        6: 'SATURDAY'
    };

    const todayKey = jsDayMap[now.getDay()];
    if (lesson.dayOfWeek !== todayKey) return false;

    const currentTime = now.toTimeString().substring(0, 5);
    return lesson.startTime <= currentTime && lesson.endTime > currentTime;
}
