const API_BASE = "http://localhost:8090/api";

const DAYS = {
    MONDAY: 'Понедельник',
    TUESDAY: 'Вторник',
    WEDNESDAY: 'Среда',
    THURSDAY: 'Четверг',
    FRIDAY: 'Пятница',
    SATURDAY: 'Суббота'
};

let allGroups = [];
let cachedLessons = [];
let activeDay = null;
let viewMode = 'cards';

// DOM
const courseSelect = document.getElementById('courseSelect');
const groupSelect = document.getElementById('groupSelect');
const showBtn = document.getElementById('showBtn');
const scheduleOutput = document.getElementById('scheduleOutput');
