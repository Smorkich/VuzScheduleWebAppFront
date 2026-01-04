function isNow(lesson) {
    const now = new Date();
    const map = {1:'MONDAY',2:'TUESDAY',3:'WEDNESDAY',4:'THURSDAY',5:'FRIDAY',6:'SATURDAY'};
    const today = map[now.getDay()];
    if (lesson.dayOfWeek !== today) return false;

    const time = now.toTimeString().slice(0,5);
    return lesson.startTime <= time && lesson.endTime > time;
}