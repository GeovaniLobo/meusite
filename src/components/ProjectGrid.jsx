import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabase';

const HIGHLIGHTS = [
  {
    id: 'frontend',
    label: 'Front-End',
    badge: 'INTERFACES & UI',
    title: 'Front-End Moderno',
    description:
      'Desenvolvimento de interfaces responsivas, rápidas e em dark mode com foco em usabilidade, performance e componentização limpa.',
    tags: ['React', 'Vite', 'JavaScript', 'Tailwind CSS', 'HTML5', 'CSS3'],
  },
  {
    id: 'fullstack',
    label: 'Full-Stack',
    badge: 'APIs & BANCO DE DADOS',
    title: 'Aplicações & Integrações',
    description:
      'Construção de aplicações web completas com autenticação, persistência em banco relacional/NoSQL e deploy contínuo.',
    tags: ['Node.js', 'Express', 'Supabase', 'SQL', 'Git & GitHub'],
  },
  {
    id: 'design',
    label: 'UI & Visual',
    badge: 'IDENTIDADE & MODELAGEM',
    title: 'Design & Conceitos Visuais',
    description:
      'Criação de layouts, peças gráficas, protótipos e modelos visuais que ajudam a tirar ideias do papel com clareza.',
    tags: ['UI/UX', 'Photoshop', 'CorelDRAW', 'SketchUp', '3D'],
  },
  {
    id: 'perfil',
    label: 'Geovani',
    badge: 'BELÉM, PA',
    title: 'Sobre Geovani Lobo',
    description:
      'Desenvolvedor focado em transformar ideias em produtos web reais, unindo código, estética e aprendizado constante.',
    tags: ['Dev Jr.', 'React Builder', 'Aberto a Oportunidades'],
  },
];

const SERVICES = [
  {
    title: 'Landing Pages & Sites Institucionais',
    desc: 'Páginas modernas, responsivas e otimizadas para apresentar negócios, marcas pessoais ou produtos.',
    stack: ['React', 'Tailwind CSS', 'SEO Básico'],
  },
  {
    title: 'Web Apps & Dashboards',
    desc: 'Aplicações interativas com formulários, modais, filtros e integração com banco de dados em tempo real.',
    stack: ['JavaScript', 'React', 'Supabase'],
  },
  {
    title: 'APIs & Back-End Web',
    desc: 'Criação de rotas, regras de negócio e integração de serviços para aplicações web.',
    stack: ['Node.js', 'Express', 'REST API'],
  },
  {
    title: 'Redesign & Manutenção Front-End',
    desc: 'Melhoria visual, padronização de componentes, correção de bugs e responsividade em sites existentes.',
    stack: ['Tailwind', 'HTML/CSS', 'Git'],
  },
];

const TECH_STACK = [
  'JavaScript',
  'React',
  'Vite',
  'Tailwind CSS',
  'Node.js',
  'Express',
  'Supabase',
  'HTML5 & CSS3',
  'Git / GitHub',
];

const emptyForm = {
  title: '',
  image: '',
  description: '',
  project_url: '',
  category: 'Web App',
};

export default function ProjectGrid() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('projects'); // 'projects' | 'about' | 'services'
  const [activeHighlight, setActiveHighlight] = useState(null);

  const [avatarUrl, setAvatarUrl] = useState(() => {
    return localStorage.getItem('geolobo_avatar_url') || '';
  });
  const [avatarDraft, setAvatarDraft] = useState('');
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);

  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isPostOpen, setIsPostOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [password, setPassword] = useState('');

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [selectedProject, setSelectedProject] = useState(null);
  const [likedIds, setLikedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('geolobo_liked_projects') || '[]');
    } catch {
      return [];
    }
  });

  const ADMIN_SECRET = 'geolobo2026';

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    localStorage.setItem('geolobo_liked_projects', JSON.stringify(likedIds));
  }, [likedIds]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('id', { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Erro ao buscar projetos:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === ADMIN_SECRET) {
      setIsAdmin(true);
      setIsLoginOpen(false);
      setPassword('');
    } else {
      alert('Senha incorreta!');
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setIsPostOpen(false);
    setIsProfileEditOpen(false);
    setEditingId(null);
  };

  const openNewPostModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setIsPostOpen(true);
  };

  const openEditPostModal = (project, e) => {
    if (e) e.stopPropagation();
    setEditingId(project.id);
    setForm({
      title: project.title || '',
      image: project.image || '',
      description: project.description || '',
      project_url: project.project_url || '',
      category: project.category || 'Web App',
    });
    setSelectedProject(null);
    setIsPostOpen(true);
  };

  const handleSavePost = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.image.trim()) return;

    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        image: form.image.trim(),
        description: form.description.trim(),
        project_url: form.project_url.trim() || null,
      };

      if (editingId) {
        const { data, error } = await supabase
          .from('projects')
          .update(payload)
          .eq('id', editingId)
          .select();

        if (error) throw error;

        const updated = data?.[0] || { ...payload, id: editingId };
        setProjects((prev) => prev.map((item) => (item.id === editingId ? { ...item, ...updated } : item)));
      } else {
        const { data, error } = await supabase
          .from('projects')
          .insert([{ ...payload, likes: 1 }])
          .select();

        if (error) throw error;

        if (data?.[0]) {
          setProjects((prev) => [data[0], ...prev]);
        } else {
          await fetchProjects();
        }
      }

      setForm(emptyForm);
      setEditingId(null);
      setIsPostOpen(false);
    } catch (error) {
      alert('Erro ao salvar projeto: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProject = async (projectId, e) => {
    if (e) e.stopPropagation();
    const confirmDelete = window.confirm('Deseja realmente excluir este projeto do Supabase?');
    if (!confirmDelete) return;

    try {
      const { error } = await supabase.from('projects').delete().eq('id', projectId);
      if (error) throw error;

      setProjects((prev) => prev.filter((item) => item.id !== projectId));
      if (selectedProject?.id === projectId) {
        setSelectedProject(null);
      }
    } catch (error) {
      alert('Erro ao excluir projeto: ' + error.message);
    }
  };

  const handleLikeProject = async (project, e) => {
    if (e) e.stopPropagation();
    const alreadyLiked = likedIds.includes(project.id);
    const nextLikes = Math.max(0, (project.likes || 0) + (alreadyLiked ? -1 : 1));

    setProjects((prev) =>
      prev.map((item) => (item.id === project.id ? { ...item, likes: nextLikes } : item))
    );
    if (selectedProject?.id === project.id) {
      setSelectedProject((prev) => ({ ...prev, likes: nextLikes }));
    }

    setLikedIds((prev) =>
      alreadyLiked ? prev.filter((id) => id !== project.id) : [...prev, project.id]
    );

    try {
      const { error } = await supabase
        .from('projects')
        .update({ likes: nextLikes })
        .eq('id', project.id);

      if (error) throw error;
    } catch (error) {
      console.error('Erro ao atualizar curtida:', error.message);
    }
  };

  const handleSaveAvatar = (e) => {
    e.preventDefault();
    const cleanUrl = avatarDraft.trim();
    setAvatarUrl(cleanUrl);
    if (cleanUrl) {
      localStorage.setItem('geolobo_avatar_url', cleanUrl);
    } else {
      localStorage.removeItem('geolobo_avatar_url');
    }
    setIsProfileEditOpen(false);
  };

  return (
    <div className="relative min-h-screen bg-zinc-950 text-zinc-100 overflow-x-hidden">
      {/* Glow sutil no topo para dar profundidade ao dark mode */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[680px] h-[260px] bg-sky-500/10 blur-[120px] rounded-full" />

      <div className="relative max-w-4xl mx-auto px-4 py-8">
        {/* HEADER PERFIL */}
        <header className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-10 mb-7">
          {/* Avatar com borda estilo story */}
          <div className="relative group shrink-0">
            <div className="w-28 h-28 md:w-32 md:h-32 rounded-full p-[2.5px] bg-gradient-to-tr from-amber-400 via-fuchsia-500 to-sky-500 shadow-lg shadow-sky-950/40">
              <div className="w-full h-full rounded-full bg-zinc-950 overflow-hidden flex items-center justify-center border-2 border-zinc-950">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Geovani Lobo"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-2xl font-bold tracking-tight bg-gradient-to-tr from-sky-400 to-emerald-400 bg-clip-text text-transparent">
                    GL
                  </span>
                )}
              </div>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setAvatarDraft(avatarUrl);
                  setIsProfileEditOpen(true);
                }}
                className="mt-2 w-full text-[11px] font-medium text-sky-400 hover:text-sky-300 transition"
              >
                Trocar foto
              </button>
            )}
          </div>

          {/* Informações e ações */}
          <div className="flex-1 text-center md:text-left space-y-3">
            <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-3">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">
                geolobo.dev
              </h1>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsContactOpen(true)}
                  className="bg-zinc-900 hover:bg-zinc-800 text-zinc-100 text-xs font-semibold px-4 py-1.5 rounded-lg border border-zinc-800 transition"
                >
                  Contato
                </button>
                <a
                  href="https://github.com/GeovaniLobo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-zinc-900 hover:bg-zinc-800 text-zinc-100 text-xs font-semibold px-4 py-1.5 rounded-lg border border-zinc-800 transition"
                >
                  Repositórios
                </a>
              </div>
            </div>

            {/* Métricas e status ativo */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1.5 text-xs text-zinc-400">
              <span>
                <strong className="text-white font-semibold">{projects.length}</strong>{' '}
                {projects.length === 1 ? 'projeto' : 'projetos'}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Disponível para vagas & freelas
              </span>
              <span>•</span>
              <span className="text-zinc-300">Belém, PA</span>
            </div>

            {/* Bio */}
            <div className="space-y-1">
              <p className="text-sm font-semibold text-zinc-100">
                Geovani Lobo | Desenvolvedor Web Jr.
              </p>
              <p className="text-xs md:text-sm text-zinc-400 max-w-xl leading-relaxed">
                Construindo interfaces modernas, rápidas e funcionais com React, Vite, Tailwind CSS e Supabase. Focado em resolver problemas reais com código limpo.
              </p>
            </div>

            {/* Badges de Stack */}
            <div className="flex flex-wrap justify-center md:justify-start gap-1.5 pt-1">
              {TECH_STACK.slice(0, 6).map((tech) => (
                <span
                  key={tech}
                  className="text-[11px] font-medium bg-zinc-900/90 text-zinc-300 border border-zinc-800/90 px-2.5 py-0.5 rounded-md"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </header>

        {/* DESTAQUES / STORIES INTERATIVOS */}
        <section className="mb-8">
          <div className="flex items-center justify-start sm:justify-center md:justify-start gap-5 overflow-x-auto pb-2">
            {HIGHLIGHTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveHighlight(item)}
                className="group flex flex-col items-center gap-1.5 shrink-0 focus:outline-none"
              >
                <div className="w-16 h-16 rounded-full p-[2px] bg-zinc-800 group-hover:bg-gradient-to-tr group-hover:from-sky-400 group-hover:to-emerald-400 transition duration-300">
                  <div className="w-full h-full rounded-full bg-zinc-950 flex items-center justify-center text-[11px] font-bold tracking-wider text-zinc-200 group-hover:text-white">
                    {item.label.slice(0, 2).toUpperCase()}
                  </div>
                </div>
                <span className="text-[11px] font-medium text-zinc-400 group-hover:text-zinc-200 transition">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* BARRA DE ABAS + BOTÃO ADMIN */}
        <div className="flex flex-wrap justify-between items-center border-t border-zinc-800/80 mb-6 gap-3">
          <div className="flex gap-6 sm:gap-10 text-xs font-semibold tracking-wider text-zinc-500">
            <button
              type="button"
              onClick={() => setActiveTab('projects')}
              className={`py-3.5 border-t-2 -mt-[1px] transition ${
                activeTab === 'projects'
                  ? 'border-white text-white'
                  : 'border-transparent hover:text-zinc-300'
              }`}
            >
              PROJETOS ({projects.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('about')}
              className={`py-3.5 border-t-2 -mt-[1px] transition ${
                activeTab === 'about'
                  ? 'border-white text-white'
                  : 'border-transparent hover:text-zinc-300'
              }`}
            >
              STACK & SOBRE
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('services')}
              className={`py-3.5 border-t-2 -mt-[1px] transition ${
                activeTab === 'services'
                  ? 'border-white text-white'
                  : 'border-transparent hover:text-zinc-300'
              }`}
            >
              SERVIÇOS
            </button>
          </div>

          <div className="flex items-center gap-2 py-2">
            {isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={openNewPostModal}
                  className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition shadow-lg shadow-sky-950/40"
                >
                  + Novo Projeto
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-800 transition"
                >
                  Sair
                </button>
              </>
            ) : (
              <span className="text-xs text-zinc-500">Modo visitante</span>
            )}
          </div>
        </div>

        {/* ABA 1: PROJETOS */}
        {activeTab === 'projects' && (
          <>
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 md:gap-4">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="aspect-square rounded-lg bg-zinc-900/70 border border-zinc-800/70 animate-pulse"
                  />
                ))}
              </div>
            ) : projects.length === 0 ? (
              <div className="text-center py-16 px-4 text-zinc-500 border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/30">
                <p className="text-sm font-medium text-zinc-300">
                  Nenhum projeto publicado ainda.
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  Entre como admin no rodapé para publicar seu primeiro projeto no Supabase.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 md:gap-4">
                {projects.map((project) => {
                  const isLiked = likedIds.includes(project.id);
                  return (
                    <article
                      key={project.id}
                      onClick={() => setSelectedProject(project)}
                      className="group relative aspect-square bg-zinc-900 border border-zinc-800/80 rounded-lg overflow-hidden cursor-pointer"
                    >
                      <img
                        src={project.image}
                        alt={project.title}
                        loading="lazy"
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-500"
                      />

                      {/* Topo sutil */}
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-black/70 text-zinc-200 backdrop-blur-sm border border-white/10">
                          Projeto
                        </span>

                        {isAdmin && (
                          <div className="pointer-events-auto flex gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition">
                            <button
                              type="button"
                              onClick={(e) => openEditPostModal(project, e)}
                              className="bg-zinc-900/90 hover:bg-sky-600 text-white text-[11px] font-semibold px-2 py-1 rounded border border-zinc-700 transition"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteProject(project.id, e)}
                              className="bg-zinc-900/90 hover:bg-rose-600 text-white text-[11px] font-semibold px-2 py-1 rounded border border-zinc-700 transition"
                            >
                              Excluir
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Overlay inferior ao passar o mouse */}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/65 to-transparent p-3.5 pt-8 translate-y-1 group-hover:translate-y-0 transition">
                        <h3 className="text-xs sm:text-sm font-bold text-white truncate">
                          {project.title}
                        </h3>
                        {project.description && (
                          <p className="text-[11px] text-zinc-300 line-clamp-2 mt-0.5">
                            {project.description}
                          </p>
                        )}
                        <div className="flex items-center justify-between mt-2.5 text-[11px]">
                          <button
                            type="button"
                            onClick={(e) => handleLikeProject(project, e)}
                            className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded transition ${
                              isLiked
                                ? 'text-rose-400 bg-rose-500/15'
                                : 'text-zinc-300 hover:text-white bg-white/10'
                            }`}
                          >
                            <span>{isLiked ? '♥' : '♡'}</span>
                            <span>{project.likes ?? 0}</span>
                          </button>

                          {project.project_url && (
                            <span className="text-sky-400 font-semibold">
                              Ver detalhes →
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ABA 2: STACK & SOBRE */}
        {activeTab === 'about' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                Sobre Mim
              </span>
              <h2 className="text-lg font-bold text-white">
                Foco em interfaces limpas e soluções práticas
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Sou Geovani Lobo, desenvolvedor em formação na área de Análise e Desenvolvimento de Sistemas em Belém (PA). Gosto de construir aplicações web com visual bem cuidado, navegação direta e persistência real de dados.
              </p>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Tenho experiência prática montando projetos do zero com React, Vite, Tailwind CSS e Supabase, além de trabalhar com versionamento no Git/GitHub e deploy contínuo.
              </p>
            </div>

            <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                Tecnologias & Ferramentas
              </span>
              <h2 className="text-lg font-bold text-white">Stack principal</h2>
              <div className="flex flex-wrap gap-2">
                {TECH_STACK.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs font-medium bg-zinc-950 text-zinc-200 border border-zinc-800 px-3 py-1.5 rounded-lg"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ABA 3: SERVIÇOS */}
        {activeTab === 'services' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SERVICES.map((service) => (
              <div
                key={service.title}
                className="bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700 rounded-2xl p-5 flex flex-col justify-between gap-4 transition"
              >
                <div className="space-y-2">
                  <h3 className="text-base font-bold text-white">{service.title}</h3>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    {service.desc}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-800/80">
                  <div className="flex flex-wrap gap-1.5">
                    {service.stack.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-medium bg-zinc-950 text-zinc-300 border border-zinc-800 px-2 py-0.5 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsContactOpen(true)}
                    className="text-xs font-semibold text-sky-400 hover:text-sky-300 transition"
                  >
                    Solicitar →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* RODAPÉ + ACESSO ADMIN */}
        <footer className="mt-16 pt-6 border-t border-zinc-900 text-center space-y-2">
          <button
            type="button"
            onClick={() => setIsLoginOpen(true)}
            className="text-[11px] text-zinc-600 hover:text-zinc-400 transition tracking-widest uppercase"
          >
            geolobo.dev © 2026 • Admin Access
          </button>
        </footer>
      </div>

      {/* MODAL DESTAQUE / STORY */}
      {activeHighlight && (
        <div
          onClick={() => setActiveHighlight(null)}
          className="fixed inset-0 bg-black/85 backdrop-blur-xs flex items-center justify-center z-50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 text-zinc-100 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-400 border border-sky-500/25">
                {activeHighlight.badge}
              </span>
              <button
                type="button"
                onClick={() => setActiveHighlight(null)}
                className="text-xs text-zinc-400 hover:text-white"
              >
                ✕ Fechar
              </button>
            </div>

            <h3 className="text-xl font-bold text-white">{activeHighlight.title}</h3>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {activeHighlight.description}
            </p>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeHighlight.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] font-medium bg-zinc-950 text-zinc-300 border border-zinc-800 px-2.5 py-1 rounded-md"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="pt-3 border-t border-zinc-800 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setActiveHighlight(null);
                  setIsContactOpen(true);
                }}
                className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
              >
                Falar sobre um projeto
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONTATO */}
      {isContactOpen && (
        <div
          onClick={() => setIsContactOpen(false)}
          className="fixed inset-0 bg-black/85 backdrop-blur-xs flex items-center justify-center z-50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-sm w-full p-6 text-zinc-100 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Contato</h3>
              <button
                type="button"
                onClick={() => setIsContactOpen(false)}
                className="text-xs text-zinc-400 hover:text-white"
              >
                ✕ Fechar
              </button>
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed">
              Tem uma vaga de desenvolvedor júnior, estágio ou projeto web em mente? Escolha um canal abaixo:
            </p>

            <div className="space-y-2.5">
              <a
                href="https://github.com/GeovaniLobo"
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold py-2.5 rounded-lg border border-zinc-700 transition"
              >
                GitHub (@GeovaniLobo) ↗
              </a>
              <a
                href="mailto:contato@geolobo.dev"
                className="block w-full text-center bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold py-2.5 rounded-lg transition"
              >
                Enviar E-mail (contato@geolobo.dev)
              </a>
            </div>
          </div>
        </div>
      )}

      {/* MODAL LOGIN ADMIN */}
      {isLoginOpen && (
        <div
          onClick={() => setIsLoginOpen(false)}
          className="fixed inset-0 bg-black/85 backdrop-blur-xs flex items-center justify-center z-50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-sm w-full p-6 text-zinc-100 shadow-2xl"
          >
            <h3 className="text-lg font-bold mb-1">Acesso Restrito</h3>
            <p className="text-xs text-zinc-400 mb-4">
              Digite a senha de administrador para gerenciar projetos.
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Senha de acesso"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsLoginOpen(false)}
                  className="bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold px-3 py-2 rounded-lg transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-sky-600 hover:bg-sky-500 text-xs font-semibold px-4 py-2 rounded-lg transition"
                >
                  Entrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDITAR FOTO DE PERFIL */}
      {isProfileEditOpen && isAdmin && (
        <div
          onClick={() => setIsProfileEditOpen(false)}
          className="fixed inset-0 bg-black/85 backdrop-blur-xs flex items-center justify-center z-50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 text-zinc-100 shadow-2xl"
          >
            <h3 className="text-lg font-bold mb-1">Foto de Perfil</h3>
            <p className="text-xs text-zinc-400 mb-4">
              Cole a URL direta de uma imagem (ex.: Imgur ou GitHub). Deixe vazio para usar o monograma GL.
            </p>

            <form onSubmit={handleSaveAvatar} className="space-y-4">
              <input
                type="url"
                value={avatarDraft}
                onChange={(e) => setAvatarDraft(e.target.value)}
                placeholder="https://i.imgur.com/..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsProfileEditOpen(false)}
                  className="bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold px-3 py-2 rounded-lg transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-sky-600 hover:bg-sky-500 text-xs font-semibold px-4 py-2 rounded-lg transition"
                >
                  Salvar foto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CRIAR / EDITAR PROJETO */}
      {isPostOpen && isAdmin && (
        <div
          onClick={() => {
            setIsPostOpen(false);
            setEditingId(null);
          }}
          className="fixed inset-0 bg-black/85 backdrop-blur-xs flex items-center justify-center z-50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-6 text-zinc-100 shadow-2xl"
          >
            <h3 className="text-lg font-bold mb-4">
              {editingId ? 'Editar projeto' : 'Nova publicação'}
            </h3>

            <form onSubmit={handleSavePost} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Título do Projeto
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Ex: Jardim de Fios"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  URL da Imagem de Capa
                </label>
                <input
                  type="url"
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  placeholder="https://i.imgur.com/..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Link do Site / Projeto
                </label>
                <input
                  type="url"
                  value={form.project_url}
                  onChange={(e) => setForm({ ...form, project_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Descrição e Tecnologias
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Ex: Feito com React, Tailwind e Supabase..."
                  rows="3"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPostOpen(false);
                    setEditingId(null);
                  }}
                  className="bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold px-4 py-2 rounded-lg transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-xs font-semibold px-4 py-2 rounded-lg transition"
                >
                  {submitting
                    ? 'Salvando...'
                    : editingId
                    ? 'Salvar alterações'
                    : 'Publicar no Supabase'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DETALHES DO PROJETO */}
      {selectedProject && (
        <div
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 bg-black/85 backdrop-blur-xs flex items-center justify-center z-50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-lg w-full p-6 text-zinc-100 shadow-2xl space-y-4"
          >
            <div className="flex justify-between items-center gap-3">
              <h3 className="text-lg font-bold text-white">{selectedProject.title}</h3>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="text-zinc-400 hover:text-white text-xs"
              >
                ✕ Fechar
              </button>
            </div>

            <div className="aspect-video w-full overflow-hidden rounded-xl bg-zinc-950 border border-zinc-800">
              <img
                src={selectedProject.image}
                alt={selectedProject.title}
                className="w-full h-full object-contain"
              />
            </div>

            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {selectedProject.description || 'Sem descrição informada.'}
            </p>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={(e) => handleLikeProject(selectedProject, e)}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition ${
                  likedIds.includes(selectedProject.id)
                    ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                    : 'bg-zinc-800 text-zinc-200 border-zinc-700 hover:bg-zinc-700'
                }`}
              >
                <span>{likedIds.includes(selectedProject.id) ? '♥' : '♡'}</span>
                <span>{selectedProject.likes ?? 0} curtidas</span>
              </button>

              {isAdmin && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEditPostModal(selectedProject)}
                    className="text-xs font-semibold text-sky-400 hover:text-sky-300 px-2.5 py-1.5"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProject(selectedProject.id)}
                    className="text-xs font-semibold text-rose-400 hover:text-rose-300 px-2.5 py-1.5"
                  >
                    Excluir
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-3 border-t border-zinc-800">
              <a
                href={selectedProject.image}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold py-2.5 rounded-lg transition text-zinc-200"
              >
                Abrir imagem
              </a>

              {selectedProject.project_url ? (
                <a
                  href={selectedProject.project_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 text-center bg-sky-600 hover:bg-sky-500 text-xs font-semibold py-2.5 rounded-lg transition text-white"
                >
                  Visitar projeto ↗
                </a>
              ) : (
                <span className="flex-1 text-center bg-zinc-800/50 text-zinc-500 text-xs py-2.5 rounded-lg cursor-not-allowed">
                  Link indisponível
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}