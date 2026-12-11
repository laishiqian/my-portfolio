import { useCallback, useEffect, useRef, useState } from "react";
import ScrollReveal from "./ScrollReveal";
import GradientASCII from "./GradientASCII";

const A = "/assets/";
const asset = (name) => `${A}${name}`;

const projects = [
  { id: "01", title: "金融银行网站改版", category: "金融科技 · 产品体验", image: "f84e53a10e7a5fe8.png", folder: "Banking Website Redesign", media: ["01.png", "02.png", "03.png", "04.png", "05.mp4", "06.png", "07.mp4", "08.png", "09.png", "10.png"] },
  { id: "02", title: "合约交易｜重构专业交易体验", category: "数字资产 · 交易平台", image: "d47059ec9773eaeb.png", folder: "Contract Trading | Enhanced Trading Experience", media: Array.from({ length: 12 }, (_, index) => `${String(index + 1).padStart(2, "0")}.png`) },
  { id: "03", title: "Web3.0 钱包首页", category: "Web3 · 品牌与产品", image: "184b3cda675f5e5d.png", folder: "Web3 Digital Finance Brand Website Visual Redesign", media: ["封面图.png", "01.mp4", ...Array.from({ length: 7 }, (_, index) => `${String(index + 2).padStart(2, "0")}.png`)] },
  { id: "04", title: "让金融产品动起来", category: "数字金融 · 交互体验", image: "9333b054ad3dbadf.png", folder: "Bringing Financial Products to Life", media: ["封面图.png", "网站预览.mp4", "交易所demo.mp4", "卡片动效 1.mp4"] },
  { id: "05", title: "VIP 页面设计", category: "数字金融 · 视觉设计", image: "149fa854f680717d.png", folder: "VIP Page Design", media: Array.from({ length: 9 }, (_, index) => `${String(index + 1).padStart(2, "0")}.png`) },
];

const brandProjects = [
  { id: "brand-duck-life", title: "DUCK LIFE 角色 IP 设计", category: "品牌视觉 · 角色 IP", image: "/DUCK LIFE Character IP/1.png", folder: "DUCK LIFE Character IP", media: Array.from({ length: 21 }, (_, index) => `${index + 1}.png`) },
  { id: "brand-farm", title: "Farm Management 游戏设计", category: "品牌视觉 · 游戏体验", image: "/Farm Management Game Project/01.jpg", folder: "Farm Management Game Project", media: ["01.jpg", ...Array.from({ length: 9 }, (_, index) => `${String(index + 2).padStart(2, "0")}.png`)] },
  { id: "brand-motion", title: "让金融产品动起来", category: "品牌视觉 · 动态设计", image: "/Bringing Financial Products to Life/封面图.png", folder: "Bringing Financial Products to Life", media: ["封面图.png", "网站预览.mp4", "交易所demo.mp4", "卡片动效 1.mp4"] },
];

const saasProject = {
  id: "saas", title: "Klick! ONE 企业数字金融平台", category: "企业 SaaS · 全球资金管理",
  folder: "Enterprise Digital Finance Platform Design",
  media: Array.from({ length: 15 }, (_, index) => `${String(index + 1).padStart(2, "0")}.png`),
};

function ProjectDetail({ project, onBack, onOpenProject }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const timer = window.setTimeout(() => setVisible(true), 20);
    return () => window.clearTimeout(timer);
  }, [project.id]);
  const projectsList = [...projects, ...brandProjects, saasProject];
  const index = projectsList.findIndex((item) => item.id === project.id);
  const previous = projectsList[(index - 1 + projectsList.length) % projectsList.length];
  const next = projectsList[(index + 1) % projectsList.length];
  return (
    <main className={`project-detail ${visible ? "project-detail--visible" : ""}`}>
      <header className="detail-header">
        <a className="brand-mark" href="/#top" aria-label="Mojie 首页"><img src={asset("9692f6f6447dfa8b.svg")} alt="mojie" /></a>
        <div className="detail-heading"><span>[{project.id === "saas" ? "SaaS" : project.id}] · {project.category}</span><h1>{project.title}</h1></div>
        <button className="detail-close" onClick={onBack} aria-label="返回作品集">×</button>
      </header>
      <div className="detail-contents">{project.media.map((file, index) => {
        const src = `/${encodeURIComponent(project.folder)}/${encodeURIComponent(file)}`;
        const motion = { "--enter-delay": `${Math.min(index, 5) * 55}ms` };
        if (file.toLowerCase().endsWith(".mp4")) return <figure className="detail-media detail-video reveal-on-scroll" style={motion} key={file}><video src={src} controls playsInline preload="metadata" aria-label={`${project.title} 项目视频 ${index + 1}`} /></figure>;
        return <figure className="detail-media reveal-on-scroll" style={motion} key={file}><img src={src} alt={`${project.title} 项目设计图 ${index + 1}`} loading={index > 0 ? "lazy" : "eager"} /></figure>;
      })}</div>
      <nav className="detail-pagination" aria-label="相邻项目">
        <button onClick={() => onOpenProject(previous)}>← <span>上一个项目</span><strong>{previous.title}</strong></button>
        <button onClick={() => onOpenProject(next)}><span>下一个项目</span><strong>{next.title}</strong> →</button>
      </nav>
    </main>
  );
}

const navItems = [
  ["关于我", "about"],
  ["品牌视觉与动态设计", "brand"],
  ["产品与体验设计", "projects"],
  ["企业 SaaS", "saas"],
  ["与我联系", "contact"],
];

function Arrow({ direction = "right" }) {
  return <img className={`arrow-icon arrow-icon--${direction}`} src={asset("b0f95e02782e9d4b.svg")} alt="" aria-hidden="true" />;
}

function App() {
  const [current, setCurrent] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(window.innerWidth);
  const [showQr, setShowQr] = useState(false);
  const [toast, setToast] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [route, setRoute] = useState(window.location.pathname);
  const drag = useRef(null);
  const wheelLock = useRef(0);
  const toastTimer = useRef(null);

  const openProject = useCallback((project) => {
    const pathname = `/project/${project.id}`;
    window.history.pushState({}, "", pathname);
    setRoute(pathname);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const backToPortfolio = useCallback(() => {
    window.history.pushState({}, "", "/#projects");
    setRoute("/");
    window.requestAnimationFrame(() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" }));
  }, []);

  const move = useCallback((amount) => {
    setCurrent((index) => (index + amount + projects.length) % projects.length);
  }, []);

  useEffect(() => {
    if (paused || showQr || route.startsWith("/project/") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => move(1), 3900);
    return () => window.clearInterval(timer);
  }, [paused, showQr, route, move]);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    const onVisibility = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      setRoute(window.location.pathname);
      window.requestAnimationFrame(() => {
        const anchor = window.location.pathname === "/" && window.location.hash ? document.getElementById(decodeURIComponent(window.location.hash.slice(1))) : null;
        if (anchor) anchor.scrollIntoView({ behavior: "instant" });
        else window.scrollTo({ top: 0, behavior: "instant" });
      });
    };
    window.addEventListener("popstate", syncRoute);
    return () => window.removeEventListener("popstate", syncRoute);
  }, []);

  useEffect(() => {
    const targets = document.querySelectorAll(".reveal-on-scroll");
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      entry.target.classList.toggle("is-visible", entry.isIntersecting);
    }), { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [route]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") setShowQr(false);
      if (showQr) return;
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showQr, move]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("564948403@qq.com");
      setToast("邮箱已复制");
    } catch {
      window.location.href = "mailto:564948403@qq.com";
      setToast("正在打开邮件");
    }
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2200);
  };

  const showLanguageStatus = () => {
    setToast("英文版正在整理中");
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2200);
  };

  const onWheel = (event) => {
    if (Math.abs(event.deltaY) < 22 && Math.abs(event.deltaX) < 22) return;
    event.preventDefault();
    const now = Date.now();
    if (now - wheelLock.current < 620) return;
    wheelLock.current = now;
    move((event.deltaX || event.deltaY) > 0 ? 1 : -1);
  };

  const closeMenu = () => setMenuOpen(false);

  const routeId = route.split("/").filter(Boolean)[1];
  const detailProject = routeId === "saas" ? saasProject : [...projects, ...brandProjects].find((project) => project.id === routeId);
  if (detailProject) return <ProjectDetail project={detailProject} onBack={backToPortfolio} onOpenProject={openProject} />;

  return (
    <main>
      <header className={`site-header ${scrolled ? "site-header--scrolled" : ""}`}>
        <a className="brand-mark" href="#top" aria-label="Mojie 首页"><img src={asset("9692f6f6447dfa8b.svg")} alt="mojie" /></a>
        <nav className={`main-nav ${menuOpen ? "main-nav--open" : ""}`} aria-label="主导航">
          {navItems.map(([label, id]) => <a key={id} href={`#${id}`} onClick={closeMenu}>{label}</a>)}
        </nav>
        <div className="header-actions">
          <button className="language-button" aria-label="切换语言" title="中文 / English" onClick={showLanguageStatus}><img src={asset("768a7d8bd8a9e542.svg")} alt="" /></button>
          <a className="pill-button pill-button--light" href="#projects">个人作品集 <Arrow /></a>
        </div>
        <button className="menu-toggle" aria-expanded={menuOpen} aria-label={menuOpen ? "关闭导航" : "打开导航"} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
      </header>

      <section className="hero reveal-on-scroll" id="top" aria-labelledby="hero-title">
        <GradientASCII
          className="hero-gradient"
          colors={["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"]}
          shape="horizon"
          characters=" =+xX0S8#@"
          cellSize={12}
          density={0.2}
          glyphOpacity={0.5}
          gradientOpacity={0.84}
          glow={0.22}
          softness={0.58}
          scale={0.82}
          speed={0.24}
          mouseInteraction
          scrambleRadius={0.1}
          clickEffect="wave"
        />
        <img className="hero-emblem-image" src={asset("0aad544c4ff45f99.png")} alt="Portfolio 2026" />
        <h1 id="hero-title">让数字体验设计<br />创造真正的价值</h1>
        <p>专注于数字金融、金融科技及复杂业务场景的产品体验设计</p>
        <a className="scroll-cue" href="#about" aria-label="向下浏览"><span />向下探索</a>
      </section>

      <section className="about-section reveal-on-scroll" id="about">
        <div className="about-tools" aria-label="设计工具"><span>PS</span><span>AI</span><span>Figma</span><span>AE</span></div>
        <p className="about-location">中国 · 深圳 <a href="#contact">与我联系 <Arrow /></a></p>
        <img className="about-title-art" src={asset("UX Design.png")} alt="" aria-hidden="true" />
        <img className="about-portrait" src={asset("profile-avatar.png")} alt="Mojie，产品体验设计师" />
        <img className="about-app-icons" src={asset("images.png")} alt="常用设计软件图标" />
        <div className="about-copy"><span className="eyebrow">● 个人简介</span><p>拥有7年 UI/UX 设计经验，主导多个产品从0到1落地，专注于移动端、Web端及品牌体验设计。善于结合用户需求与业务目标，通过策略、交互与视觉设计，打造高效且有价值的数字产品。</p><a className="pill-button pill-button--white" href="#projects"><img className="mini-avatar" src={asset("profile-avatar 2.png")} alt="" />个人作品集 <Arrow /></a></div>
        <div className="about-skills"><span className="eyebrow">专业技能</span><ul><li>UX/UI设计</li><li>媒体设计</li><li>标志设计</li><li>印刷媒体</li></ul></div>
        <div className="about-proof"><div className="proof-item"><strong>7+</strong><span>经验</span></div><div className="proof-item"><strong>20+</strong><span>落地项目</span></div><div className="proof-item"><strong>5000+</strong><span>项目页面</span></div></div>
        <div className="about-cards"><article><small>超越像素，创造更好的数字体验</small><strong>7+</strong><span>专注数字产品与用户体验设计</span></article><article><small>软技能 / 综合能力</small><div className="soft-skill-grid">{[["Icon.png", "产品思维"], ["Icon2.png", "系统化设计"], ["Icon3.png", "多端设计"], ["Icon4.png", "AI设计探索"]].map(([icon, label]) => <span key={label}><img src={asset(icon)} alt="" />{label}</span>)}</div></article></div>
        <a className="featured-card" href="/project/saas" onClick={(event) => { event.preventDefault(); openProject(saasProject); }}><span>企业 SaaS</span><strong>企业数字金融 UI/UX 网站项目设计</strong><img src={asset("project-images11.png")} alt="数字金融平台项目预览" /></a>
      </section>

      <section className="manifesto reveal-on-scroll" id="brand">
        <div className="manifesto-copy"><span className="eyebrow">DESIGN PHILOSOPHY / 设计理念</span><ScrollReveal containerClassName="manifesto-title" mode="enter" splitBy="chars" effect="fade" stagger={0.01} duration={0.8} smoothing={0} baseOpacity={0.68} baseRotation={0} enableBlur={false} blurStrength={0}>我们相信，优秀的数字产品体验源于深入的思考与设计策略，而不仅仅是视觉呈现。</ScrollReveal><p>每一个设计细节都围绕用户需求与业务目标展开，将复杂的业务逻辑转化为直观、高效且流畅的交互体验，为用户创造价值，也为产品带来持续增长。</p></div>
        <div className="brand-project-grid">{brandProjects.map((project, index) => <button className="brand-project-card" style={{ "--card-index": index }} key={project.id} onClick={() => openProject(project)} aria-label={`${project.title}，打开项目详情`}><span className="brand-project-image"><img src={project.image.startsWith("/") ? project.image : asset(project.image)} alt="" loading="lazy" /></span><span className="brand-project-meta"><small>0{index + 1} / {project.category}</small><strong>{project.title}</strong><i>查看项目 ↗</i></span></button>)}</div>
      </section>

      <section className="projects-section reveal-on-scroll" id="projects" aria-labelledby="projects-heading">
        <div className="section-heading"><span className="eyebrow">SELECTED WORK / 2024—2026</span><h2 id="projects-heading">产品与体验设计</h2><p>精选金融科技、数字资产与复杂业务场景的体验设计实践</p></div>
        <div className="carousel" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onWheel={onWheel} onPointerDown={(event) => { drag.current = { x: event.clientX, y: event.clientY }; event.target.closest(".project-card")?.setPointerCapture(event.pointerId); }} onPointerUp={(event) => { if (!drag.current) return; const dx = event.clientX - drag.current.x; if (Math.abs(dx) > 48) move(dx < 0 ? 1 : -1); drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
          <div className="carousel-stage" aria-live="polite">
            {projects.map((project, index) => {
              let offset = (index - current + projects.length) % projects.length;
              if (offset > projects.length / 2) offset -= projects.length;
              const depth = Math.abs(offset);
              return <button key={project.id} className={`project-card ${offset === 0 ? "project-card--active" : ""}`} style={{ "--x": `${offset * ((viewportWidth <= 640 ? viewportWidth * .65 : Math.min(Math.max(viewportWidth * .24, 230), 430)) + 70)}px`, "--z": `${depth * -95}px`, "--rotate": `${offset * -20}deg`, "--scale": 1 - depth * .11, "--opacity": 1 - depth * .19, "--depth": depth }} onClick={() => { setCurrent(index); openProject(project); }} aria-label={`${project.title}，打开项目详情`}>
                <span className="project-image"><img src={asset(project.image)} alt="" /></span><span className="project-caption"><small>[{project.id}]</small><strong>{project.title}</strong></span>
              </button>;
            })}
          </div>
          <div className="carousel-controls">
            <span className="browse-label">自由浏览 <i>DRAG OR SCROLL</i></span>
            <div className="progress-track" role="group" aria-label="选择项目">{projects.map((project, index) => <button key={project.id} className={`progress-step ${index === current ? "is-active" : ""}`} aria-label={`第 ${project.id} 个项目`} aria-current={index === current ? "step" : undefined} onClick={() => setCurrent(index)}><span className="step-tick" /><span>{project.id}</span></button>)}</div>
            <div className="carousel-arrows"><button onClick={() => move(-1)} aria-label="上一个项目">←</button><span>{projects[current].id}<i>/</i>05</span><button onClick={() => move(1)} aria-label="下一个项目">→</button></div>
          </div>
        </div>
      </section>

      <section className="saas-section reveal-on-scroll" id="saas">
        <div className="section-heading"><span className="eyebrow">ENTERPRISE · DIGITAL FINANCE</span><h2>企业 SaaS 服务</h2><p>让复杂的全球资金管理，变得清晰而高效</p></div>
        <a className="saas-showcase" href="/project/saas" aria-label="查看数字金融平台项目详情" onClick={(event) => { event.preventDefault(); openProject(saasProject); }}>
          <img className="saas-screen saas-screen--back" src={asset("a70e6aa73e63fb00.png")} alt="企业全球资金管理后台界面" />
          <img className="saas-screen saas-screen--middle" src={asset("project-images10.png")} alt="全球资金管理平台仪表盘" />
          <img className="saas-screen saas-screen--front" src={asset("project-images11.png")} alt="数字金融平台作品封面" />
          <img className="saas-glass saas-glass--left" src={asset("e46d7c73b99e211a.png")} alt="" />
          <img className="saas-glass saas-glass--right" src={asset("80816b9fb83b1ea7.png")} alt="" />
        </a>
      </section>

      <section className="skills-section reveal-on-scroll" aria-label="Core Skills 核心能力">
        <img className="skills-art" src={asset("images 6.png")} alt="Core Skills 核心能力，个人作品、数字金融项目与设计展示" /><img className="skills-app-icons" src={asset("images 8.png")} alt="Photoshop、Illustrator、After Effects、Premiere、Blender 和 Figma 软件图标" />
        <div className="skills-principles">{[["简洁性", "化繁为简，让复杂产品更易使用。"], ["清晰性", "让用户清晰理解每一项操作"], ["一致性", "保持页面与交互体验的统一"], ["以用户为中心", "从用户需求出发，创造更自然、高效的产品体验"]].map(([title, text], index) => <article style={{ "--card-index": index }} key={title}><strong>{title}</strong><p>{text}</p></article>)}</div>
      </section>

      <footer className="contact-section reveal-on-scroll" id="contact">
        <img className="contact-landscape" src={asset("43f805337cbd4059.png")} alt="" />
        <div className="contact-inner"><div className="contact-top"><div><span className="eyebrow">LET'S WORK TOGETHER</span><h2>好的设计，不止于<br />视觉呈现</h2><p>现居深圳宝安，可接受深圳及远程机会</p></div><img className="footer-logo" src={asset("logo 2.png")} alt="Portfolio 2026" /></div>
          <div className="contact-grid">
            <article style={{ "--card-index": 0 }}><span className="eyebrow">[01] EMAIL / 邮箱</span><h3>聊聊工作与合作</h3><a className="contact-link" href="mailto:564948403@qq.com">564948403@qq.com</a><button className="text-action" onClick={copyEmail}>复制邮箱 <span>Copy email</span></button></article>
            <article style={{ "--card-index": 1 }}><span className="eyebrow">[02] WECHAT / 微信</span><h3>从一句你好开始</h3><p>扫一扫，让交流更直接</p><button className="text-action" onClick={() => setShowQr(true)}>查看微信二维码 <span>View QR code</span></button></article>
            <article style={{ "--card-index": 2 }}><span className="eyebrow">[03] RESUME / 简历</span><h3>查看我的完整经历</h3><p>设计背景、经历与实践</p><a className="pill-button pill-button--white" href="mailto:564948403@qq.com?subject=索取作品集与简历">联系获取简历 <Arrow /></a></article>
          </div>
          <div className="footer-bottom"><a href="#top" aria-label="回到首页"><img src={asset("logo.png")} alt="mojie" /></a><span>© 2026 MOJIE · PRODUCT EXPERIENCE DESIGN</span><a href="#top">回到顶部 <Arrow direction="up" /></a></div>
        </div>
      </footer>

      {showQr && <div className="modal-backdrop" role="presentation" onClick={() => setShowQr(false)}><section className="modal" role="dialog" aria-modal="true" aria-label="微信二维码" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setShowQr(false)} aria-label="关闭">×</button><span className="eyebrow">WECHAT / 微信</span><h2>从一句你好开始</h2><p>微信二维码素材暂未提供，欢迎先通过邮箱联系。</p><a className="contact-link" href="mailto:564948403@qq.com">564948403@qq.com</a></section></div>}
      {toast && <div className="toast" role="status">{toast}</div>}
    </main>
  );
}

export { App };
