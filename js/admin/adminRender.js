function renderTableHead(entity) {
    const config = tableConfigs[entity];
    document.getElementById('tableHead').innerHTML =
        `<tr>${config.cols.map(c => `<th>${c}</th>`).join('')}
         <th class="text-end">Действия</th></tr>`;
}

function renderRow(entity, item) {
    // 1. ЗАНЯТИЯ - с кнопками редактирования и удаления
    if (entity === 'lessons') {
        return `
            <tr>
                <td>${item.groupName || item.group?.name || '—'}</td>
                <td>${item.subjectName || item.subject?.name || '—'}</td>
                <td>${item.teacherName || item.teacher?.fullName || '—'}</td>
                <td>${DAYS[item.dayOfWeek] || item.dayOfWeek}, ${item.startTime?.substring(0,5)}</td>
                <td>${item.classroomName || item.classroom?.name || '—'}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="openEditModal(${item.id})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="handleDelete('lessons', ${item.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>`;
    }

    // 2. ГРУППЫ - с кнопками редактирования и удаления
    if (entity === 'groups') {
        return `
            <tr>
                <td>${item.name || '—'}</td>
                <td>${item.course || '-'}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="openGroupModal(${item.id})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="handleDelete('groups', ${item.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>`;
    }

    // 3. ПРЕПОДАВАТЕЛИ - с кнопками редактирования и удаления
    if (entity === 'teachers') {
        const fullName = item.fullName || `${item.lastName || ''} ${item.firstName || ''}`;
        return `
            <tr>
                <td>${fullName}</td>
                <td>${item.department || '-'}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="openTeacherModal(${item.id})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="handleDelete('teachers', ${item.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>`;
    }

    // 4. ПРЕДМЕТЫ - с кнопками редактирования и удаления
    if (entity === 'subjects') {
        return `
            <tr>
                <td>${item.name || '—'}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="openSubjectModal(${item.id})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="handleDelete('subjects', ${item.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>`;
    }

    // 5. АУДИТОРИИ - с кнопками редактирования и удаления
    if (entity === 'classrooms') {
        return `
            <tr>
                <td>${item.name || '—'}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="openClassroomModal(${item.id})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="handleDelete('classrooms', ${item.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>`;
    }

    // Fallback - не должен использоваться
    return `<tr><td colspan="5">Неизвестная сущность: ${entity}</td></tr>`;
}
