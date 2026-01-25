let currentTab = 'lessons';
let selectedGroupId = null;

const tableConfigs = {
    lessons: { 
        title: 'Расписание', 
        cols: ['Группа', 'Предмет', 'Преподаватель', 'Время', 'Аудитория'] 
    },
    groups: { 
        title: 'Группы', 
        cols: ['Название', 'Курс'] 
    },
    teachers: { 
        title: 'Преподаватели', 
        cols: ['ФИО', 'Кафедра'] 
    },
    subjects: { 
        title: 'Предметы', 
        cols: ['Название'] 
    },
    classrooms: { 
        title: 'Аудитории', 
        cols: ['Название'] 
    }
};

const DAYS = {
    MONDAY: 'Понедельник',
    TUESDAY: 'Вторник',
    WEDNESDAY: 'Среда',
    THURSDAY: 'Четверг',
    FRIDAY: 'Пятница',
    SATURDAY: 'Суббота',
    SUNDAY: 'Воскресенье'
};