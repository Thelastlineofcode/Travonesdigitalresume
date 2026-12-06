import { Component, ChangeDetectionStrategy, signal, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  description: string;
  achievements: string[];
  tech?: string[];
}

interface ProjectItem {
  name: string;
  status?: string;
  link?: string;
  repo?: string;
  description: string;
  highlights: string[];
  tech?: string;
}

interface SkillCategory {
  category: string;
  items: string[];
  icon: string;
}

interface Agent {
  id: string;
  name: string;
  role: string;
  icon: string;
  color: string;
  ringColor: string;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule],
  templateUrl: './app.component.html',
  styleUrls: [],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent implements AfterViewInit, OnDestroy {
  @ViewChild('terminalContainer') private terminalContainer!: ElementRef;

  // Navigation State
  activeSection = signal<string>('overview');

  // Console State (Engineering Audit)
  demoPrompt = signal('Audit the architecture of a real-time chat application with focus on scaling and security.');
  isSimulating = signal(false);
  activeAgentId = signal<string | null>(null);
  simulationLogs = signal<{ agent: string, message: string, type?: 'info' | 'success' | 'warning' }[]>([]);

  private readonly agentEndpoint = '/api/agent';
  private readonly systemInstruction = `You are an Engineering Assistant Audit Tool.
          Your Core Rules:
          1. Respond with a single-line technical brief (no line breaks).
          2. Provide 3 compact implementation steps (use "1) 2) 3)").
          3. Tone: professional, technical, optimized.
          4. Context: You are responding in a development console on a software engineer's digital resume.
          5. Keep it concise (under 70 words).
          6. Highlight best practices, efficiency, and clean code.`;

  profileImage = "assets/photos/nano-banana-2025-11-24T23-49-38.png";
  lifestyleImage = "assets/photos/IMG_6172.JPG";

  agents: Agent[] = [
    { id: 'architect', name: 'Architect', role: 'System Design', icon: 'server', color: 'text-amber-400', ringColor: 'border-amber-500' },
    { id: 'debugger', name: 'Debugger', role: 'Logic Optimization', icon: 'code', color: 'text-cyan-400', ringColor: 'border-cyan-500' },
    { id: 'frontend', name: 'Frontend', role: 'UI/UX Interface', icon: 'layout', color: 'text-emerald-400', ringColor: 'border-emerald-500' },
    { id: 'security', name: 'Security', role: 'Audit & Guardrails', icon: 'shield', color: 'text-purple-400', ringColor: 'border-purple-500' }
  ];

  // Studio Data
  profile = {
    name: 'TRAVONE BUTLER',
    title: 'Frontend Developer & Cybersecurity Analyst in training',
    location: 'Houston, TX',
    email: 'travone.butler@gmail.com',
    site: 'github.com/Thelastlineofcode',
    summary: `Frontend Developer and Cybersecurity Analyst in training with hands-on experience building and maintaining web applications, backend services, and automation scripts using JavaScript, Python, Rust, and modern frameworks. Strong foundation in writing clean, testable code, working within existing systems, and learning quickly in team-based environments.`
  };

  skills: SkillCategory[] = [
    {
      category: 'Languages',
      icon: 'code',
      items: ['JavaScript', 'Python', 'Rust', 'SQL']
    },
    {
      category: 'Frontend & UI',
      icon: 'layout',
      items: ['HTML', 'CSS', 'React', 'Tailwind CSS']
    },
    {
      category: 'Backend & Data',
      icon: 'server',
      items: ['Node.js', 'REST APIs', 'PostgreSQL', 'NoSQL']
    },
    {
      category: 'Tools & Concepts',
      icon: 'cpu',
      items: ['Git/GitHub', 'Debugging', 'API Integration', 'Automation Scripts', 'AI-assisted Development']
    }
  ];

  experience: ExperienceItem[] = [
    {
      company: 'Independent Software Projects',
      role: 'Junior Developer',
      period: '2023 – 2025',
      description: 'Built and maintained web applications and automation tools following defined requirements.',
      achievements: [
        'Developed backend endpoints and integrated APIs for data management.',
        'Wrote automation scripts in Python and Rust to improve workflow efficiency.',
        'Debugged complex frontend and backend issues to ensure high reliability.',
        'Managed version control using Git and collaborative PR workflows.'
      ]
    },
    {
      company: 'Technical Support / Systems Assistance',
      role: 'Support Specialist',
      period: '2022 – 2023',
      description: 'Assisted with software setup, configuration, and troubleshooting.',
      achievements: [
        'Resolved software issues following established documentation and escalation protocols.',
        'Provided guidance on application configuration and systems optimization.'
      ]
    }
  ];

  aiAchievements = [
    {
      title: '7+ Projects',
      desc: 'Successfully delivered functional web and automation solutions.'
    },
    {
      title: 'Clean Code',
      desc: 'Expertise in modular architecture and testable patterns.'
    },
    {
      title: 'AI Native',
      desc: 'Leveraging agentic workflows for accelerated development cycles.'
    }
  ];

  projects: ProjectItem[] = [
    {
      name: 'Dynamic Digital Resume',
      status: 'Live',
      link: 'https://travone-resume.vercel.app',
      description: 'An interactive, AI-enhanced resume built with Angular 21 and Tailwind CSS.',
      highlights: [
        'Zoneless Angular',
        'Interactive AI Agents',
        'Responsive Design'
      ]
    },
    {
      name: 'Automated Workflow Engine',
      status: 'Stable',
      description: 'Python/Rust scripts for automated task management and data processing.',
      highlights: [
        'Performance Optimized',
        'Error Resilience',
        'Cross-platform'
      ]
    },
    {
      name: 'REST API Integration Layer',
      status: 'Production',
      description: 'Scalable backend services for centralized data retrieval and cross-app communication.',
      highlights: [
        'JWT Auth',
        'Rate Limiting',
        'Structured Logging'
      ]
    }
  ];

  // ---- POINTER PARALLAX START ----
  // MengTo "add-mouse-driven-orbit" skill, adapted from Three.js to the DOM:
  // record normalized pointer intent only, damp it in one rAF loop
  // (0.055 @ 60 Hz, dt clamped to 1/30 s), and split it across the background
  // orb layers with opposing signs and unequal depths so the backdrop pivots
  // instead of sliding as one slab. Style writes stop once the value settles.
  private parallaxLayers: { el: HTMLElement; depth: number; dirX: number; dirY: number }[] = [];
  private parallaxTarget = { x: 0, y: 0 };
  private parallaxSmooth = { x: 0, y: 0 };
  private parallaxPublished = { x: NaN, y: NaN };
  private parallaxRaf: number | null = null;
  private parallaxLastTs = 0;
  private parallaxDirs = [
    { dirX: -1, dirY: 1 },
    { dirX: 1, dirY: -1 },
    { dirX: -1, dirY: 1 }
  ];

  private onParallaxPointerMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return; // coarse pointers keep the authored center pose
    this.parallaxTarget.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.parallaxTarget.y = (event.clientY / window.innerHeight) * 2 - 1;
    this.startParallaxLoop();
  };

  private onParallaxPointerLeave = () => {
    this.parallaxTarget.x = 0;
    this.parallaxTarget.y = 0;
    this.startParallaxLoop();
  };

  ngAfterViewInit() {
    const layerEls = document.querySelectorAll<HTMLElement>('[data-parallax]');
    layerEls.forEach((el, i) => {
      const dirs = this.parallaxDirs[i % this.parallaxDirs.length];
      this.parallaxLayers.push({
        el,
        depth: parseFloat(el.dataset['parallax'] || '1'),
        dirX: dirs.dirX,
        dirY: dirs.dirY
      });
    });
    if (this.parallaxLayers.length === 0) return;

    // Reduced motion: render the designed still once, attach no listeners.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.publishParallax(0.28, -0.12);
      return;
    }
    // Passive orbit is a fine-pointer enhancement only.
    if (!window.matchMedia('(pointer: fine)').matches) return;

    window.addEventListener('pointermove', this.onParallaxPointerMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', this.onParallaxPointerLeave);
  }

  ngOnDestroy() {
    window.removeEventListener('pointermove', this.onParallaxPointerMove);
    document.documentElement.removeEventListener('mouseleave', this.onParallaxPointerLeave);
    if (this.parallaxRaf !== null) {
      cancelAnimationFrame(this.parallaxRaf);
      this.parallaxRaf = null;
    }
  }

  private startParallaxLoop() {
    if (this.parallaxRaf !== null) return;
    this.parallaxLastTs = performance.now();
    const tick = (ts: number) => {
      const dt = Math.min((ts - this.parallaxLastTs) / 1000, 1 / 30);
      this.parallaxLastTs = ts;
      const alpha = 1 - Math.pow(1 - 0.055, dt * 60);
      this.parallaxSmooth.x += (this.parallaxTarget.x - this.parallaxSmooth.x) * alpha;
      this.parallaxSmooth.y += (this.parallaxTarget.y - this.parallaxSmooth.y) * alpha;
      this.publishParallax(this.parallaxSmooth.x, this.parallaxSmooth.y);
      const settled =
        Math.abs(this.parallaxTarget.x - this.parallaxSmooth.x) < 0.001 &&
        Math.abs(this.parallaxTarget.y - this.parallaxSmooth.y) < 0.001;
      if (settled) {
        this.parallaxRaf = null;
        return;
      }
      this.parallaxRaf = requestAnimationFrame(tick);
    };
    this.parallaxRaf = requestAnimationFrame(tick);
  }

  private publishParallax(x: number, y: number) {
    const rx = Math.round(x * 1000) / 1000;
    const ry = Math.round(y * 1000) / 1000;
    if (rx === this.parallaxPublished.x && ry === this.parallaxPublished.y) return;
    this.parallaxPublished = { x: rx, y: ry };
    for (const layer of this.parallaxLayers) {
      layer.el.style.transform =
        `translate3d(${rx * 24 * layer.depth * layer.dirX}px, ${ry * 16 * layer.depth * layer.dirY}px, 0)`;
    }
  }
  // ---- POINTER PARALLAX END ----

  scrollToSection(sectionId: string) {
    this.activeSection.set(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  printChart() {
    window.print();
  }

  // Helper to scroll terminal to bottom
  private scrollToBottom() {
    requestAnimationFrame(() => {
      if (this.terminalContainer) {
        this.terminalContainer.nativeElement.scrollTop = this.terminalContainer.nativeElement.scrollHeight;
      }
    });
  }

  // ---- AGENT CONSOLE LOGIC START ----

  // 1. Random Generator for Fallback (ensures variety even without API)
  private getRandomEngineeringResponse(prompt: string): string {
    const focuses = ['architecture', 'performance', 'security', 'data flow', 'error handling', 'testability'];
    const modes = ['sketch the component boundaries', 'map the request lifecycle', 'profile the hot paths', 'surface the failure modes'];
    const focus = focuses[Math.floor(Math.random() * focuses.length)];
    const mode = modes[Math.floor(Math.random() * modes.length)];

    const templates = [
      `Engineering brief for "${prompt}": 1) Break the problem down by ${focus}. 2) ${mode} before writing code. 3) Ship the smallest working slice, then measure and iterate.`,
      `Architecture note for "${prompt}": 1) Define interfaces and data contracts first. 2) Keep state predictable and side effects at the edges. 3) Test the riskiest paths.`,
      `Implementation plan for "${prompt}": 1) Build a vertical slice end to end. 2) Validate inputs and guard failure modes early. 3) Log, measure, and tighten performance bounds.`,
      `Audit summary for "${prompt}": 1) Identify the primary ${focus} risks. 2) Apply secure defaults and least privilege. 3) Document trade-offs and next steps.`
    ];

    return templates[Math.floor(Math.random() * templates.length)];
  }

  // 2. Service-account-backed agent call (no client API keys)
  private async fetchAgentResponse(userPrompt: string): Promise<string> {
    try {
      const response = await fetch(this.agentEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: userPrompt,
          systemInstruction: this.systemInstruction
        })
      });
      if (!response.ok) {
        throw new Error(`Agent API error: ${response.status}`);
      }

      const data = await response.json() as { text?: string };
      if (!data?.text) {
        throw new Error('Agent API response missing text');
      }

      return data.text.trim();
    } catch (err) {
      console.warn('Agent fetch failed, using fallback engine.', err);
      return this.getRandomEngineeringResponse(userPrompt);
    }
  }

  // 3. Main Orchestration
  async runEngineeringSimulation(promptValue: string) {
    if (this.isSimulating() || !promptValue.trim()) return;

    this.demoPrompt.set(promptValue);
    this.isSimulating.set(true);
    this.simulationLogs.set([]);
    this.activeAgentId.set(null);

    // Start fetching agent response in background (Parallel Execution)
    const aiPromise = this.fetchAgentResponse(promptValue);

    // Determine context for "fake" logs while waiting
    const lower = promptValue.toLowerCase();
    let scanTarget = 'Codebase Audit';
    if (lower.includes('ui') || lower.includes('frontend') || lower.includes('interface')) {
      scanTarget = 'Frontend Logic';
    } else if (lower.includes('api') || lower.includes('backend') || lower.includes('server')) {
      scanTarget = 'Backend Architecture';
    } else if (lower.includes('security') || lower.includes('audit')) {
      scanTarget = 'Security Guardrails';
    } else if (lower.includes('sql') || lower.includes('database')) {
      scanTarget = 'Data Schema';
    }

    // Animation Steps
    const steps = [
      { agent: 'architect', msg: `Architect: Analyzing requirements for [${scanTarget}]`, type: 'info' },
      { agent: 'debugger', msg: 'Debugger: Validating core logic and dependency tree...', type: 'info' },
      { agent: 'frontend', msg: 'Frontend: Optimizing interface hooks and user flow...', type: 'warning' },
      { agent: 'security', msg: 'Security: Auditing guardrails and performance bounds...', type: 'warning' },
    ];

    // Execute Animation
    for (const step of steps) {
      this.activeAgentId.set(step.agent);
      await new Promise(r => setTimeout(r, 800)); // Visual delay

      this.simulationLogs.update(logs => [...logs, {
        agent: this.agents.find(a => a.id === step.agent)!.name,
        message: step.msg,
        type: step.type as any
      }]);
      this.scrollToBottom();
    }

    // Wait for real agent response (or fallback)
    this.activeAgentId.set('security');
    const finalResponse = await aiPromise;

    // Synthesize Step
    this.simulationLogs.update(logs => [...logs, {
      agent: this.agents.find(a => a.id === 'security')!.name,
      message: 'Security: Finalizing implementation brief...',
      type: 'info'
    }]);
    this.scrollToBottom();
    await new Promise(r => setTimeout(r, 600));

    // Show Result
    this.simulationLogs.update(logs => [...logs, {
      agent: this.agents.find(a => a.id === 'architect')!.name,
      message: finalResponse,
      type: 'success'
    }]);
    this.scrollToBottom();

    this.activeAgentId.set(null);
    this.isSimulating.set(false);
  }
}
