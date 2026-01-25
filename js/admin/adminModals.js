// Модальные окна для каждой сущности
const modals = {
    group: null,
    teacher: null,
    subject: null,
    classroom: null
};

// Инициализация модалок при загрузке
document.addEventListener('DOMContentLoaded', () => {
    modals.group = new bootstrap.Modal(document.getElementById('groupModal'));
    modals.teacher = new bootstrap.Modal(document.getElementById('teacherModal'));
    modals.subject = new bootstrap.Modal(document.getElementById('subjectModal'));
    modals.classroom = new bootstrap.Modal(document.getElementById('classroomModal'));
});

// Универсальная функция открытия модалки для создания
async function openCreateModal() {
    if (currentTab === 'lessons') {
        const form = document.getElementById('lessonForm');
        const lessonIdInput = document.getElementById('formLessonId');
        
        if (!form || !lessonIdInput) {
            console.error("Форма или поле ID не найдены в DOM");
            return;
        }

        form.reset(); 
        lessonIdInput.value = ""; 
        document.querySelector('#lessonModal .modal-title').innerText = "Добавить занятие";

        try {
            await prepareModalSelects();
            lessonModal.show();
        } catch (e) {
            alert("Ошибка при подготовке формы: " + e.message);
        }
    } else if (currentTab === 'groups') {
        openGroupModal();
    } else if (currentTab === 'teachers') {
        openTeacherModal();
    } else if (currentTab === 'subjects') {
        openSubjectModal();
    } else if (currentTab === 'classrooms') {
        openClassroomModal();
    }
}

// === ГРУППЫ ===
function openGroupModal(id = null) {
    const form = document.getElementById('groupForm');
    const modalTitle = document.querySelector('#groupModal .modal-title');
    
    form.reset();
    document.getElementById('formGroupId').value = '';
    
    if (id) {
        modalTitle.innerText = 'Редактировать группу';
        loadGroupData(id);
    } else {
        modalTitle.innerText = 'Добавить группу';
    }
    
    modals.group.show();
}

async function loadGroupData(id) {
    try {
        const group = await apiGet(`/groups/${id}`);
        document.getElementById('formGroupId').value = group.id;
        document.getElementById('formGroupName').value = group.name;
        document.getElementById('formGroupCourse').value = group.course || '';
    } catch (e) {
        alert("Ошибка загрузки данных группы: " + e.message);
    }
}

async function saveGroup() {
    const form = document.getElementById('groupForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    if (!data.name) {
        alert("Введите название группы");
        return;
    }

    try {
        const id = document.getElementById('formGroupId').value;
        const url = id ? `/groups/${id}` : '/groups';
        const method = id ? 'PUT' : 'POST';

        await apiAdmin(url, method, data);
        
        modals.group.hide();
        await refreshTable();
        form.reset();
    } catch (e) {
        alert("Ошибка сохранения: " + e.message);
    }
}

// === ПРЕПОДАВАТЕЛИ ===
function openTeacherModal(id = null) {
    const form = document.getElementById('teacherForm');
    const modalTitle = document.querySelector('#teacherModal .modal-title');
    
    form.reset();
    document.getElementById('formTeacherId').value = '';
    
    if (id) {
        modalTitle.innerText = 'Редактировать преподавателя';
        loadTeacherData(id);
    } else {
        modalTitle.innerText = 'Добавить преподавателя';
    }
    
    modals.teacher.show();
}

async function loadTeacherData(id) {
    try {
        const teacher = await apiGet(`/teachers/${id}`);
        document.getElementById('formTeacherId').value = teacher.id;
        document.getElementById('formTeacherFullName').value = teacher.fullName || '';
        document.getElementById('formTeacherDepartment').value = teacher.department || '';
    } catch (e) {
        alert("Ошибка загрузки данных преподавателя: " + e.message);
    }
}

async function saveTeacher() {
    const form = document.getElementById('teacherForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    if (!data.fullName) {
        alert("Введите ФИО преподавателя");
        return;
    }

    try {
        const id = document.getElementById('formTeacherId').value;
        const url = id ? `/teachers/${id}` : '/teachers';
        const method = id ? 'PUT' : 'POST';

        await apiAdmin(url, method, data);
        
        modals.teacher.hide();
        await refreshTable();
        form.reset();
    } catch (e) {
        alert("Ошибка сохранения: " + e.message);
    }
}

// === ПРЕДМЕТЫ ===
function openSubjectModal(id = null) {
    const form = document.getElementById('subjectForm');
    const modalTitle = document.querySelector('#subjectModal .modal-title');
    
    form.reset();
    document.getElementById('formSubjectId').value = '';
    
    if (id) {
        modalTitle.innerText = 'Редактировать предмет';
        loadSubjectData(id);
    } else {
        modalTitle.innerText = 'Добавить предмет';
    }
    
    modals.subject.show();
}

async function loadSubjectData(id) {
    try {
        const subject = await apiGet(`/subjects/${id}`);
        document.getElementById('formSubjectId').value = subject.id;
        document.getElementById('formSubjectName').value = subject.name;
    } catch (e) {
        alert("Ошибка загрузки данных предмета: " + e.message);
    }
}

async function saveSubject() {
    const form = document.getElementById('subjectForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    if (!data.name) {
        alert("Введите название предмета");
        return;
    }

    try {
        const id = document.getElementById('formSubjectId').value;
        const url = id ? `/subjects/${id}` : '/subjects';
        const method = id ? 'PUT' : 'POST';

        await apiAdmin(url, method, data);
        
        modals.subject.hide();
        await refreshTable();
        form.reset();
    } catch (e) {
        alert("Ошибка сохранения: " + e.message);
    }
}

// === АУДИТОРИИ ===
function openClassroomModal(id = null) {
    const form = document.getElementById('classroomForm');
    const modalTitle = document.querySelector('#classroomModal .modal-title');
    
    form.reset();
    document.getElementById('formClassroomId').value = '';
    
    if (id) {
        modalTitle.innerText = 'Редактировать аудиторию';
        loadClassroomData(id);
    } else {
        modalTitle.innerText = 'Добавить аудиторию';
    }
    
    modals.classroom.show();
}

async function loadClassroomData(id) {
    try {
        const classroom = await apiGet(`/classrooms/${id}`);
        document.getElementById('formClassroomId').value = classroom.id;
        document.getElementById('formClassroomName').value = classroom.name;
    } catch (e) {
        alert("Ошибка загрузки данных аудитории: " + e.message);
    }
}

async function saveClassroom() {
    const form = document.getElementById('classroomForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    if (!data.name) {
        alert("Введите номер аудитории");
        return;
    }

    try {
        const id = document.getElementById('formClassroomId').value;
        const url = id ? `/classrooms/${id}` : '/classrooms';
        const method = id ? 'PUT' : 'POST';

        await apiAdmin(url, method, data);
        
        modals.classroom.hide();
        await refreshTable();
        form.reset();
    } catch (e) {
        alert("Ошибка сохранения: " + e.message);
    }
}