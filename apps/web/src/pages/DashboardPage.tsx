import { useEffect, useState } from 'react';
import { useAuth } from '../lib/auth';
import { useNavigate } from 'react-router-dom';

interface Project {
  id: string;
  name: string;
  description?: string;
  _count?: { tasks: number };
}

interface Tenant {
  id: string;
  name: string;
  slug: string;
  _count?: {
    projects: number;
    tasks: number;
    users: number;
  };
}

export default function DashboardPage() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState<Project[]>([]);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [error, setError] = useState('');

  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  const loadData = async () => {
    if (!token) return;
    try {
      const [tenantRes, projectsRes] = await Promise.all([
        fetch('/api/v1/tenants/me', { headers }),
        fetch('/api/v1/projects', { headers }),
      ]);

      const tenantData = await tenantRes.json();
      const projectsData = await projectsRes.json();

      if (tenantRes.ok) setTenant(tenantData);
      if (projectsRes.ok) setProjects(Array.isArray(projectsData) ? projectsData : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.name.trim()) return;

    setCreating(true);
    setError('');

    try {
      const res = await fetch('/api/v1/projects', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: newProject.name.trim(),
          description: newProject.description.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create project');

      setProjects((prev) => [data, ...prev]);
      setNewProject({ name: '', description: '' });
      setShowForm(false);

      const tenantRes = await fetch('/api/v1/tenants/me', { headers });
      if (tenantRes.ok) setTenant(await tenantRes.json());
    } catch (err: any) {
      setError(err.message || 'Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return <div className="loading">Loading workspace...</div>;
  }

  return (
    <div className="dashboard">
      <header className="topbar">
        <div className="brand">Atlas</div>
        <div className="user-area">
          <span className="user-name">{user?.name}</span>
          <button onClick={handleLogout} className="btn-secondary">
            Sign out
          </button>
        </div>
      </header>

      <main className="content">
        <section className="welcome">
          <h1>Welcome back, {user?.name}</h1>
          {tenant && (
            <p className="tenant-info">
              Workspace: <strong>{tenant.name}</strong>
            </p>
          )}
        </section>

        <section className="stats">
          <div className="stat-card">
            <div className="stat-value">{tenant?._count?.projects ?? projects.length}</div>
            <div className="stat-label">Projects</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{tenant?._count?.tasks ?? 0}</div>
            <div className="stat-label">Tasks</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{tenant?._count?.users ?? 1}</div>
            <div className="stat-label">Members</div>
          </div>
        </section>

        <section className="projects">
          <div className="section-header">
            <h2>Projects</h2>
            <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ New Project'}
            </button>
          </div>

          {showForm && (
            <form className="create-form" onSubmit={handleCreateProject}>
              {error && <div className="error">{error}</div>}
              <input
                type="text"
                placeholder="Project name"
                value={newProject.name}
                onChange={(e) => setNewProject((p) => ({ ...p, name: e.target.value }))}
                required
                autoFocus
              />
              <input
                type="text"
                placeholder="Description (optional)"
                value={newProject.description}
                onChange={(e) => setNewProject((p) => ({ ...p, description: e.target.value }))}
              />
              <button type="submit" className="btn-primary" disabled={creating}>
                {creating ? 'Creating...' : 'Create Project'}
              </button>
            </form>
          )}

          {projects.length === 0 ? (
            <p className="empty">No projects yet. Create your first project to get started.</p>
          ) : (
            <div className="project-grid">
              {projects.map((p) => (
                <div key={p.id} className="project-card">
                  <h3>{p.name}</h3>
                  {p.description && <p>{p.description}</p>}
                  <div className="meta">{p._count?.tasks ?? 0} tasks</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
