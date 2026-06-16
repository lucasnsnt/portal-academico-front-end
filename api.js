const BASE_URL = 'http://localhost:8080';

async function request(method, endpoint, body) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (body !== undefined && body !== null) {
    options.body = JSON.stringify(body);
  }

  let response;

  try {
    response = await fetch(`${BASE_URL}${endpoint}`, options);
  } catch (error) {
    throw new Error('Não foi possível conectar ao servidor');
  }

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Registro não encontrado');
    }

    throw new Error(`Erro HTTP ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

const api = {
  getStudent: (reg) => request('GET', `/api/students/${encodeURIComponent(reg)}`),
  createStudent: (data) => request('POST', '/api/students', data),
  updateStudent: (reg, data) => request('PUT', `/api/students/${encodeURIComponent(reg)}`, data),
  deleteStudent: (reg) => request('DELETE', `/api/students/${encodeURIComponent(reg)}`),
  getStudentAverage: (reg) => request('GET', `/api/students/${encodeURIComponent(reg)}/average`),

  getCourse: (code) => request('GET', `/api/courses/${encodeURIComponent(code)}`),
  createCourse: (data) => request('POST', '/api/courses', data),
  updateCourse: (code, data) => request('PUT', `/api/courses/${encodeURIComponent(code)}`, data),
  deleteCourse: (code) => request('DELETE', `/api/courses/${encodeURIComponent(code)}`),

  getClassroom: (code) => request('GET', `/api/classrooms/${encodeURIComponent(code)}`),
  createClassroom: (data) => request('POST', '/api/classrooms', data),
  updateClassroom: (code, data) => request('PUT', `/api/classrooms/${encodeURIComponent(code)}`, data),
  deleteClassroom: (code) => request('DELETE', `/api/classrooms/${encodeURIComponent(code)}`),
  getClassroomStudents: (code) => request('GET', `/api/classrooms/${encodeURIComponent(code)}/students`),

  getEnrollment: (id) => request('GET', `/api/enrollment/${encodeURIComponent(id)}`),
  createEnrollment: (data) => request('POST', '/api/enrollment', data),
  updateEnrollment: (id, data) => request('PUT', `/api/enrollment/${encodeURIComponent(id)}`, data),
  deleteEnrollment: (id) => request('DELETE', `/api/enrollment/${encodeURIComponent(id)}`),
};

function showFeedback(message, type = 'success') {
  const feedback = document.querySelector('[data-feedback]');
  if (!feedback) return;

  feedback.textContent = message;
  feedback.className = `feedback feedback--${type} is-visible`;

  window.clearTimeout(showFeedback.timeoutId);
  showFeedback.timeoutId = window.setTimeout(() => {
    feedback.classList.remove('is-visible');
  }, 3000);
}

function formatApiError(error, fallback) {
  if (error.message === 'Não foi possível conectar ao servidor') {
    return 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.';
  }

  if (error.message === 'Registro não encontrado') {
    return fallback || error.message;
  }

  return error.message || 'Ocorreu um erro inesperado.';
}

async function withLoading(button, action) {
  const originalText = button.textContent;
  button.disabled = true;
  button.textContent = 'Carregando...';

  try {
    return await action();
  } finally {
    button.disabled = false;
    button.textContent = originalText;
  }
}

function confirmDelete() {
  return window.confirm('Tem certeza que deseja excluir? Esta ação não pode ser desfeita');
}

function getRequiredValue(selector, label) {
  const element = document.querySelector(selector);
  const value = element.value.trim();

  if (!value) {
    throw new Error(`${label} é obrigatório.`);
  }

  return value;
}

function ensureNoSpaces(value, label) {
  if (/\s/.test(value)) {
    throw new Error(`${label} não pode conter espaços.`);
  }
}

function parseGrade(value, label) {
  const grade = Number.parseFloat(value);

  if (Number.isNaN(grade) || grade < 0 || grade > 10) {
    throw new Error(`${label} deve estar entre 0.0 e 10.0.`);
  }

  return grade;
}

function calculateAverage(enrollment) {
  const first = Number(enrollment?.firstGrade ?? 0);
  const second = Number(enrollment?.secondGrade ?? 0);
  const third = Number(enrollment?.thirdGrade ?? 0);
  return Number(((first + second + third) / 3).toFixed(2));
}

function statusBadge(average) {
  const approved = average >= 6;
  return `<span class="badge ${approved ? 'badge--approved' : 'badge--failed'}">${approved ? 'Aprovado' : 'Reprovado'}</span>`;
}

function renderEmptyRow(tbody, colspan) {
  tbody.innerHTML = `<tr><td colspan="${colspan}" class="empty-state">Nenhum resultado encontrado</td></tr>`;
}

function setActiveNav() {
  const current = window.location.pathname.split('/').pop() || 'index.html';

  document.querySelectorAll('.nav__link').forEach((link) => {
    const target = link.getAttribute('href');
    link.classList.toggle('is-active', target === current);
  });
}

function setupMobileNav() {
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.querySelector('.nav__links');

  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setActiveNav();
  setupMobileNav();
});
