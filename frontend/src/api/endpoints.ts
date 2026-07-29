export const ENDPOINTS = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me',
  },
  projects: {
    base: '/projects',
    byId: (id: string) => `/projects/${id}`,
    members: (id: string) => `/projects/${id}/members`,
  },
  tasks: {
    base: '/tasks',
    byId: (id: string) => `/tasks/${id}`,
    assign: (id: string) => `/tasks/${id}/assign`,
    dashboard: '/tasks/dashboard/stats',
  },
};
