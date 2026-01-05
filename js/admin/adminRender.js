function renderTableHead(entity) {
    const config = tableConfigs[entity];
    document.getElementById('tableHead').innerHTML =
        `<tr>${config.cols.map(c => `<th>${c}</th>`).join('')}
         <th class="text-end">Действия</th></tr>`;
}

function renderRow(entity, item) {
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

    // 2. Обработка ПРЕПОДАВАТЕЛЕЙ (у них обычно нет поля name, есть ФИО)
    if (entity === 'teachers') {
        const fullName = item.fullName || `${item.lastName || ''} ${item.firstName || ''}`;
        return `
            <tr>
                <td>${fullName}</td>
                <td>${item.department || '-'}</td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-danger" onclick="handleDelete('teachers', ${item.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>`;
    }

    // 3. Обработка ВСЕГО ОСТАЛЬНОГО (Группы, Предметы, Аудитории)
    return `
        <tr>
            <td>${item.name || '—'}</td>
            <td>${item.course || '-'}</td>
            <td class="text-end">
                <button class="btn btn-sm btn-outline-danger" onclick="handleDelete('${entity}', ${item.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>`;
}
