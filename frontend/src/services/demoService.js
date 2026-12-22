const STORAGE_KEY = 'wastemap-demo-v1';
const DEMO_PASSWORD = 'demo1234';

export const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true';

const demoAccounts = [
  { _id: 'demo-resident', name: 'Demo Resident', email: 'resident@demo.wastemap', role: 'citizen', phone: '0700000001' },
  { _id: 'demo-coordinator', name: 'Demo Coordinator', email: 'coordinator@demo.wastemap', role: 'admin', phone: '0700000002' },
  { _id: 'demo-worker-a', name: 'Demo Worker A', email: 'worker.a@demo.wastemap', role: 'worker', phone: '0700000003', team: 'demo-team-a' },
  { _id: 'demo-worker-b', name: 'Demo Worker B', email: 'worker.b@demo.wastemap', role: 'worker', phone: '0700000004', team: 'demo-team-b' },
  { _id: 'demo-superadmin', name: 'Demo Superadmin', email: 'superadmin@demo.wastemap', role: 'superadmin', phone: '0700000005' },
];

const demoReports = [
  ['Ngara', 36.8262, -1.2741, 'high', 'pending', 1],
  ['Kangemi', 36.7485, -1.2643, 'medium', 'assigned', 3, 'A', 'A'],
  ['South B', 36.8344, -1.3107, 'low', 'pending', 2],
  ['Eastleigh', 36.8508, -1.2745, 'high', 'in-progress', 4, 'A', 'A', 'Crew dispatched; clearing the roadside pile.'],
  ['Kilimani', 36.7856, -1.2903, 'medium', 'completed', 8, 'B', 'B', 'Waste removed and area cleaned.'],
  ['Westlands', 36.8042, -1.2676, 'high', 'assigned', 1, 'B', 'B'],
  ['Mathare', 36.8614, -1.2562, 'medium', 'in-progress', 5, 'A', 'A', 'Team is coordinating access with nearby residents.'],
  ['Langata', 36.7818, -1.3667, 'low', 'completed', 10, 'B', 'B', 'Collection completed; site checked by the team lead.'],
  ['Roysambu', 36.8831, -1.2184, 'medium', 'cancelled', 6],
];

const seedState = () => {
  const users = demoAccounts.map((user) => ({ ...user, password: DEMO_PASSWORD, isDemo: true, createdAt: new Date().toISOString() }));
  const teams = [
    { _id: 'demo-team-a', name: 'Demo Team A', leader: 'demo-worker-a', members: ['demo-worker-a'], status: 'active' },
    { _id: 'demo-team-b', name: 'Demo Team B', leader: 'demo-worker-b', members: ['demo-worker-b'], status: 'active' },
  ];
  const now = Date.now();
  const reports = demoReports.map(([area, lng, lat, priority, status, daysAgo, team, worker, note], index) => {
    const createdAt = new Date(now - daysAgo * 24 * 60 * 60 * 1000).toISOString();
    return {
      _id: `demo-report-${index + 1}`,
      reporter: 'demo-resident',
      description: `Demo data: waste piling up by the roadside in ${area}`,
      address: `${area}, Nairobi (demo)`,
      location: { type: 'Point', coordinates: [lng, lat] },
      images: [],
      status,
      priority,
      assignedTeam: team ? `demo-team-${team.toLowerCase()}` : null,
      assignedTo: worker ? [`demo-worker-${worker.toLowerCase()}`] : [],
      completedAt: status === 'completed' ? new Date(new Date(createdAt).getTime() + 45 * 60000).toISOString() : null,
      notes: note ? [{ user: worker ? `demo-worker-${worker.toLowerCase()}` : 'demo-coordinator', note, createdAt }] : [],
      createdAt,
      updatedAt: createdAt,
    };
  });
  return { users, teams, reports, passwordResetRequests: [] };
};

const readState = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    const initial = seedState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(stored);
};

const writeState = (state) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return state;
};

const updateState = (mutate) => {
  const state = readState();
  const result = mutate(state);
  writeState(state);
  return result;
};

const error = (message, status = 400) => Object.assign(new Error(message), { response: { status, data: { message } } });
const currentUserId = () => JSON.parse(localStorage.getItem('user') || 'null')?._id;

const publicUser = (user, state = readState()) => {
  if (!user) return null;
  const copy = { ...user };
  delete copy.password;
  if (typeof copy.team === 'string') copy.team = state.teams.find((team) => team._id === copy.team) || null;
  return copy;
};

const populatedReport = (report, state = readState()) => ({
  ...report,
  reporter: publicUser(state.users.find((user) => user._id === report.reporter), state),
  assignedTeam: state.teams.find((team) => team._id === (report.assignedTeam?._id || report.assignedTeam)) || null,
  assignedTo: (report.assignedTo || []).map((id) => publicUser(state.users.find((user) => user._id === (id?._id || id)), state)).filter(Boolean),
  notes: (report.notes || []).map((note) => ({
    ...note,
    user: publicUser(state.users.find((user) => user._id === (note.user?._id || note.user)), state),
  })),
});

const populatedTeam = (team, state = readState()) => ({
  ...team,
  leader: publicUser(state.users.find((user) => user._id === (team.leader?._id || team.leader)), state),
  members: (team.members || []).map((id) => publicUser(state.users.find((user) => user._id === (id?._id || id)), state)).filter(Boolean),
});

const getCurrentUser = () => {
  const user = readState().users.find((item) => item._id === currentUserId());
  if (!user) throw error('Not authorized', 401);
  return user;
};

const getAllVisibleReports = (state) => {
  const user = state.users.find((item) => item._id === currentUserId());
  if (!user) throw error('Not authorized', 401);
  return state.reports.filter((report) => user.role !== 'citizen' || report.reporter === user._id);
};

export const demoAuth = {
  login: async ({ email, password }) => {
    const user = readState().users.find((item) => item.email.toLowerCase() === email.toLowerCase());
    if (!user || user.password !== password) throw error('Invalid email or password', 401);
    const response = { ...publicUser(user), token: `demo-token-${user._id}`, mustChangePassword: user.mustChangePassword || false };
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response));
    return response;
  },
  register: async (data) => updateState((state) => {
    if (state.users.some((user) => user.email === data.email.toLowerCase())) throw error('User with this email already exists');
    const user = {
      _id: `demo-user-${crypto.randomUUID()}`,
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone || '',
      role: 'citizen',
      password: data.password,
      createdAt: new Date().toISOString(),
    };
    state.users.push(user);
    const response = { ...publicUser(user, state), token: `demo-token-${user._id}` };
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response));
    return response;
  }),
  me: async () => publicUser(getCurrentUser()),
  requestPasswordReset: async (email) => updateState((state) => {
    const user = state.users.find((item) => item.email === email.toLowerCase());
    if (!user) throw error('No account found with this email', 404);
    if (!state.passwordResetRequests.includes(user._id)) state.passwordResetRequests.push(user._id);
    return { message: 'Demo password reset request submitted' };
  }),
  changePassword: async (oldPassword, newPassword) => updateState((state) => {
    const user = state.users.find((item) => item._id === currentUserId());
    if (!user || user.password !== oldPassword) throw error('Current password is incorrect', 400);
    user.password = newPassword;
    user.mustChangePassword = false;
    const stored = { ...publicUser(user, state), token: `demo-token-${user._id}`, mustChangePassword: false };
    localStorage.setItem('user', JSON.stringify(stored));
    return { message: 'Password updated' };
  }),
};

export const demoReportsApi = {
  list: async (params = {}) => {
    const state = readState();
    let reports = getAllVisibleReports(state);
    if (params.status) reports = reports.filter((report) => report.status === params.status);
    if (params.priority) reports = reports.filter((report) => report.priority === params.priority);
    const total = reports.length;
    const skip = Number(params.skip || 0);
    const limit = Number(params.limit || 50);
    return { reports: reports.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(skip, skip + limit).map((report) => populatedReport(report, state)), total };
  },
  get: async (id) => {
    const state = readState();
    const report = getAllVisibleReports(state).find((item) => item._id === id);
    if (!report) throw error('Report not found', 404);
    return populatedReport(report, state);
  },
  create: async (data) => updateState((state) => {
    const user = getCurrentUser();
    const report = {
      _id: `demo-report-${crypto.randomUUID()}`,
      reporter: user._id,
      description: data.description,
      address: data.address || 'Map pin (demo)',
      location: { type: 'Point', coordinates: [Number(data.longitude), Number(data.latitude)] },
      images: [],
      priority: data.priority || 'medium',
      status: 'pending',
      assignedTeam: null,
      assignedTo: [],
      notes: [],
      completedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    state.reports.unshift(report);
    return populatedReport(report, state);
  }),
  updateStatus: async (id, status, note, afterImage) => updateState((state) => {
    const report = state.reports.find((item) => item._id === id);
    if (!report) throw error('Report not found', 404);
    report.status = status || report.status;
    report.updatedAt = new Date().toISOString();
    if (status === 'completed') report.completedAt = report.updatedAt;
    if (note) report.notes.push({ user: currentUserId(), note, createdAt: report.updatedAt });
    if (afterImage) report.demoAfterImageUploaded = true;
    return populatedReport(report, state);
  }),
  assign: async (id, assignment = {}) => updateState((state) => {
    const report = state.reports.find((item) => item._id === id);
    if (!report) throw error('Report not found', 404);
    if (assignment.teamId !== undefined) report.assignedTeam = assignment.teamId || null;
    if (assignment.userIds) report.assignedTo = assignment.userIds;
    if (assignment.teamId || assignment.userIds?.length) report.status = 'assigned';
    report.updatedAt = new Date().toISOString();
    return populatedReport(report, state);
  }),
  nearby: async (latitude, longitude, radius = 5000) => {
    const reports = await demoReportsApi.list({ limit: 500 });
    const distance = (a, b) => {
      const radians = (value) => (value * Math.PI) / 180;
      const dLat = radians(b[1] - a[1]);
      const dLng = radians(b[0] - a[0]);
      const value = Math.sin(dLat / 2) ** 2 + Math.cos(radians(a[1])) * Math.cos(radians(b[1])) * Math.sin(dLng / 2) ** 2;
      return 6371000 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
    };
    return reports.reports.filter((report) => distance(report.location.coordinates, [Number(longitude), Number(latitude)]) <= radius);
  },
};

export const demoAdminApi = {
  dashboard: async () => {
    const state = readState();
    const reports = getAllVisibleReports(state);
    const countBy = (field) => Object.entries(reports.reduce((counts, item) => ({ ...counts, [item[field]]: (counts[item[field]] || 0) + 1 }), {})).map(([_id, count]) => ({ _id, count }));
    const completed = reports.filter((report) => report.completedAt);
    const average = completed.length
      ? Math.round(completed.reduce((sum, report) => sum + (new Date(report.completedAt).getTime() - new Date(report.createdAt).getTime()), 0) / completed.length / 60000)
      : 0;
    return {
      totalReports: reports.length,
      pendingReports: reports.filter((report) => report.status === 'pending').length,
      inProgressReports: reports.filter((report) => report.status === 'in-progress').length,
      completedReports: completed.length,
      totalUsers: state.users.length,
      totalTeams: state.teams.length,
      recentReports: reports.filter((report) => Date.now() - new Date(report.createdAt).getTime() <= 7 * 86400000).length,
      avgCompletionTime: average,
      reportsByPriority: countBy('priority'),
      reportsByStatus: countBy('status'),
    };
  },
  users: async () => {
    const state = readState();
    const viewer = getCurrentUser();
    return state.users.filter((user) => viewer.role === 'superadmin' || (viewer.role === 'admin' && ['citizen', 'worker'].includes(user.role))).map((user) => publicUser(user, state));
  },
  createUser: async (data) => updateState((state) => {
    const viewer = getCurrentUser();
    if (state.users.some((user) => user.email === data.email.toLowerCase())) throw error('User with this email already exists');
    if (['admin', 'superadmin'].includes(data.role) && viewer.role !== 'superadmin') throw error('Only superadmin can create admin or superadmin users', 403);
    const user = {
      _id: `demo-user-${crypto.randomUUID()}`,
      name: data.name,
      email: data.email.toLowerCase(),
      password: data.password,
      phone: data.phone || '',
      role: data.role || 'citizen',
      team: data.team || null,
      createdAt: new Date().toISOString(),
    };
    state.users.push(user);
    return publicUser(user, state);
  }),
  updateUser: async (id, data) => updateState((state) => {
    const user = state.users.find((item) => item._id === id);
    if (!user) throw error('User not found', 404);
    if (data.email && state.users.some((item) => item._id !== id && item.email === data.email.toLowerCase())) throw error('Email already in use');
    Object.assign(user, { ...data, email: data.email?.toLowerCase() || user.email });
    return publicUser(user, state);
  }),
  deleteUser: async (id) => updateState((state) => {
    if (id === currentUserId()) throw error('You cannot delete your own account', 403);
    state.users = state.users.filter((user) => user._id !== id);
    state.teams.forEach((team) => { team.members = team.members.filter((member) => member !== id); });
    return { message: 'Demo user deleted' };
  }),
  teams: async () => {
    const state = readState();
    return state.teams.map((team) => populatedTeam(team, state));
  },
  createTeam: async (data) => updateState((state) => {
    const team = {
      _id: `demo-team-${crypto.randomUUID()}`,
      name: data.name,
      leader: data.leaderId || data.leader || null,
      members: data.memberIds || data.members || [],
      status: 'active',
    };
    state.teams.unshift(team);
    return populatedTeam(team, state);
  }),
  updateTeam: async (id, data) => updateState((state) => {
    const team = state.teams.find((item) => item._id === id);
    if (!team) throw error('Team not found', 404);
    if (data.name) team.name = data.name;
    if (data.leaderId !== undefined || data.leader !== undefined) team.leader = data.leaderId || data.leader || null;
    if (data.memberIds || data.members) team.members = data.memberIds || data.members;
    if (data.status) team.status = data.status;
    return populatedTeam(team, state);
  }),
  optimizeRoutes: async (params = {}) => {
    const reports = (await demoReportsApi.list({ limit: 500 })).reports.filter((report) =>
      ['pending', 'assigned'].includes(report.status) && (!params.teamId || report.assignedTeam?._id === params.teamId)
    );
    const centerLat = Number(params.centerLat || -1.2921);
    const centerLng = Number(params.centerLng || 36.8219);
    const priority = { high: 3, medium: 2, low: 1 };
    const route = reports.map((report) => {
      const [lng, lat] = report.location.coordinates;
      return {
        reportId: report._id,
        location: report.location.coordinates,
        priority: report.priority,
        description: report.description,
        distance: Math.hypot((lat - centerLat) * 111, (lng - centerLng) * 111),
      };
    }).sort((a, b) => priority[b.priority] - priority[a.priority] || a.distance - b.distance).slice(0, Number(params.maxReports || 10));
    return { route, totalReports: route.length, estimatedTime: route.length * 30 };
  },
  passwordResetRequests: async () => {
    const state = readState();
    return state.passwordResetRequests.map((id) => state.users.find((user) => user._id === id)).filter(Boolean).map((user) => publicUser(user, state));
  },
  resetUserPassword: async (id, password) => updateState((state) => {
    const user = state.users.find((item) => item._id === id);
    if (!user) throw error('User not found', 404);
    user.password = password;
    user.mustChangePassword = true;
    state.passwordResetRequests = state.passwordResetRequests.filter((userId) => userId !== id);
    return { message: 'Demo password reset' };
  }),
};

export const resetDemoData = () => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  return readState();
};

export const DEMO_PASSWORD_HINT = DEMO_PASSWORD;
