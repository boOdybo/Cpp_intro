/* ============================================
   موقع تعليم أساسيات C++ - JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  // ===== State =====
  const state = {
    currentChapter: 'intro',
    theme: localStorage.getItem('cpp-theme') || 'dark',
    bookmarks: JSON.parse(localStorage.getItem('cpp-bookmarks') || '[]'),
    completedChapters: JSON.parse(localStorage.getItem('cpp-completed') || '[]'),
    sidebarOpen: false
  };

  // ===== Elements =====
  const body = document.body;
  const sidebar = document.getElementById('sidebar');
  const menuToggle = document.getElementById('menu-toggle');
  const themeToggle = document.getElementById('theme-toggle');
  const progressBar = document.getElementById('progress-bar');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  const progressFill = document.querySelector('.sidebar-progress-fill');
  const progressText = document.getElementById('progress-percent');

  // ===== Theme =====
  function setTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cpp-theme', theme);
    const icon = themeToggle.querySelector('.theme-icon');
    icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  }
  setTheme(state.theme);

  themeToggle.addEventListener('click', () => {
    setTheme(state.theme === 'dark' ? 'light' : 'dark');
  });

  // ===== Sidebar Toggle =====
  menuToggle.addEventListener('click', () => {
    state.sidebarOpen = !state.sidebarOpen;
    sidebar.classList.toggle('open', state.sidebarOpen);
  });

  document.addEventListener('click', (e) => {
    if (state.sidebarOpen && !sidebar.contains(e.target) && e.target !== menuToggle) {
      state.sidebarOpen = false;
      sidebar.classList.remove('open');
    }
  });

  // ===== Navigation =====
  function navigateTo(chapterId) {
    state.currentChapter = chapterId;
    document.querySelectorAll('.chapter').forEach(ch => ch.classList.remove('active'));
    const target = document.getElementById(chapterId);
    if (target) target.classList.add('active');

    document.querySelectorAll('.sidebar-link').forEach(link => {
      link.classList.toggle('active', link.dataset.chapter === chapterId);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
    sidebar.classList.remove('open');
    state.sidebarOpen = false;
    updateProgress();
  }

  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.addEventListener('click', () => navigateTo(link.dataset.chapter));
  });

  // Chapter navigation buttons
  document.querySelectorAll('.chapter-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.chapter));
  });

  // ===== Scroll Progress =====
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = percent + '%';
  });

  // ===== Course Progress =====
  function updateProgress() {
    const totalChapters = document.querySelectorAll('.chapter').length;
    const completed = state.completedChapters.length;
    const percent = Math.round((completed / totalChapters) * 100);
    if (progressFill) progressFill.style.width = percent + '%';
    if (progressText) progressText.textContent = percent + '%';
  }
  updateProgress();

  // ===== Copy Code =====
  document.querySelectorAll('.code-copy').forEach(btn => {
    btn.addEventListener('click', () => {
      const codeBlock = btn.closest('.code-block');
      const codeBody = codeBlock.querySelector('.code-body');
      const lines = codeBody.querySelectorAll('.line');
      let text = '';
      lines.forEach(line => {
        text += line.textContent.replace(/^\d+/, '').trim() + '\n';
      });
      if (!text.trim()) text = codeBody.textContent;
      navigator.clipboard.writeText(text.trim()).then(() => {
        btn.classList.add('copied');
        btn.innerHTML = '✓ تم النسخ';
        setTimeout(() => {
          btn.classList.remove('copied');
          btn.innerHTML = '📋 نسخ';
        }, 2000);
      });
    });
  });

  // ===== Accordion =====
  document.querySelectorAll('.accordion-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const content = trigger.nextElementSibling;
      const isOpen = trigger.classList.contains('active');
      trigger.classList.toggle('active');
      if (isOpen) {
        content.style.maxHeight = null;
      } else {
        content.style.maxHeight = content.scrollHeight + 'px';
      }
    });
  });

  // ===== Solution Toggles =====
  document.querySelectorAll('.solution-toggle button').forEach(btn => {
    btn.addEventListener('click', () => {
      const content = btn.closest('.solution-toggle').querySelector('.solution-content');
      const isShown = content.classList.contains('show');
      content.classList.toggle('show');
      btn.textContent = isShown ? '👁️ عرض الحل' : '🙈 إخفاء الحل';
    });
  });

  // ===== Quizzes =====
  document.querySelectorAll('.quiz-container').forEach(quiz => {
    const options = quiz.querySelectorAll('.quiz-option');
    const submitBtn = quiz.querySelector('.quiz-submit');
    const feedback = quiz.querySelector('.quiz-feedback');
    const correct = quiz.dataset.correct;
    let selected = null;

    options.forEach(opt => {
      opt.addEventListener('click', () => {
        if (quiz.classList.contains('answered')) return;
        options.forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        selected = opt.dataset.value;
        if (submitBtn) submitBtn.disabled = false;
      });
    });

    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        if (!selected || quiz.classList.contains('answered')) return;
        quiz.classList.add('answered');

        options.forEach(opt => {
          if (opt.dataset.value === correct) {
            opt.classList.add('correct');
          } else if (opt.classList.contains('selected') && opt.dataset.value !== correct) {
            opt.classList.add('wrong');
          }
        });

        if (feedback) {
          feedback.classList.add('show');
          if (selected === correct) {
            feedback.classList.add('correct');
            feedback.innerHTML = '✅ إجابة صحيحة! أحسنت!';
          } else {
            feedback.classList.add('wrong');
            const correctText = quiz.querySelector(`[data-value="${correct}"]`).textContent.trim();
            feedback.innerHTML = `❌ إجابة خاطئة. الإجابة الصحيحة: ${correctText}`;
          }
        }
        submitBtn.disabled = true;
      });
    }
  });

  // ===== Search =====
  const searchableContent = [];
  document.querySelectorAll('.chapter').forEach(chapter => {
    const title = chapter.querySelector('.chapter-title')?.textContent || '';
    const id = chapter.id;
    const headings = chapter.querySelectorAll('h2, h3, h4');
    headings.forEach(h => {
      searchableContent.push({
        title: h.textContent,
        chapter: title,
        chapterId: id,
        element: h
      });
    });
    const paragraphs = chapter.querySelectorAll('p');
    paragraphs.forEach(p => {
      if (p.textContent.length > 20) {
        searchableContent.push({
          title: p.textContent.substring(0, 80) + '...',
          chapter: title,
          chapterId: id,
          element: p
        });
      }
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.trim();
      if (query.length < 2) {
        searchResults.classList.remove('show');
        return;
      }
      const results = searchableContent.filter(item =>
        item.title.includes(query) || item.chapter.includes(query)
      ).slice(0, 10);

      if (results.length > 0) {
        searchResults.innerHTML = results.map(r => `
          <div class="search-result-item" data-chapter="${r.chapterId}">
            <div class="search-result-title">${r.title.replace(new RegExp(query, 'g'), `<mark>${query}</mark>`)}</div>
            <div class="search-result-chapter">${r.chapter}</div>
          </div>
        `).join('');
        searchResults.classList.add('show');

        searchResults.querySelectorAll('.search-result-item').forEach(item => {
          item.addEventListener('click', () => {
            navigateTo(item.dataset.chapter);
            searchResults.classList.remove('show');
            searchInput.value = '';
          });
        });
      } else {
        searchResults.innerHTML = '<div class="search-result-item"><div class="search-result-title">لا توجد نتائج</div></div>';
        searchResults.classList.add('show');
      }
    });

    document.addEventListener('click', (e) => {
      if (!searchResults.contains(e.target) && e.target !== searchInput) {
        searchResults.classList.remove('show');
      }
    });
  }

  // ===== Console Simulation =====
  document.querySelectorAll('.console-sim').forEach(console_el => {
    const input = console_el.querySelector('.console-sim-input');
    const sendBtn = console_el.querySelector('.console-sim-send');
    const outputArea = console_el.querySelector('.console-output');
    const steps = JSON.parse(console_el.dataset.steps || '[]');
    let stepIndex = 0;

    function processInput() {
      if (!input || stepIndex >= steps.length) return;
      const userInput = input.value.trim();
      if (!userInput) return;

      const step = steps[stepIndex];
      outputArea.innerHTML += `<div class="input-line">${userInput}</div>`;

      if (step.response) {
        const response = step.response.replace('{input}', userInput);
        outputArea.innerHTML += `<div class="output-line">${response}</div>`;
      }
      stepIndex++;
      input.value = '';

      if (stepIndex >= steps.length) {
        input.disabled = true;
        if (sendBtn) sendBtn.disabled = true;
      }
    }

    if (sendBtn) sendBtn.addEventListener('click', processInput);
    if (input) input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') processInput();
    });
  });

  // ===== Compilation Animation =====
  document.querySelectorAll('.compile-animation').forEach(anim => {
    const steps = anim.querySelectorAll('.compile-step-icon');
    const runBtn = anim.querySelector('.compile-run-btn');
    let running = false;

    function runAnimation() {
      if (running) return;
      running = true;
      steps.forEach(s => s.classList.remove('active'));

      let i = 0;
      const interval = setInterval(() => {
        if (i > 0) steps[i - 1].classList.remove('active');
        if (i < steps.length) {
          steps[i].classList.add('active');
          steps[i].style.background = 'linear-gradient(135deg, var(--primary), var(--secondary))';
          steps[i].style.color = '#fff';
          i++;
        } else {
          clearInterval(interval);
          running = false;
        }
      }, 800);
    }

    if (runBtn) runBtn.addEventListener('click', runAnimation);
    // Also run on first view
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setTimeout(runAnimation, 500);
        observer.disconnect();
      }
    });
    observer.observe(anim);
  });

  // ===== Scroll Animations =====
  const animateElements = document.querySelectorAll('.animate-on-scroll');
  const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
        scrollObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  animateElements.forEach(el => scrollObserver.observe(el));

  // ===== Bookmarks =====
  document.querySelectorAll('.bookmark-btn').forEach(btn => {
    const chId = btn.dataset.chapter;
    if (state.bookmarks.includes(chId)) btn.classList.add('active');

    btn.addEventListener('click', () => {
      if (state.bookmarks.includes(chId)) {
        state.bookmarks = state.bookmarks.filter(b => b !== chId);
        btn.classList.remove('active');
      } else {
        state.bookmarks.push(chId);
        btn.classList.add('active');
      }
      localStorage.setItem('cpp-bookmarks', JSON.stringify(state.bookmarks));
    });
  });

  // ===== Interactive Playground =====
  document.querySelectorAll('.playground').forEach(pg => {
    const editor = pg.querySelector('.playground-editor textarea');
    const output = pg.querySelector('.playground-output');
    const runBtn = pg.querySelector('.playground-run');
    const expectedOutputs = JSON.parse(pg.dataset.outputs || '{}');

    if (runBtn) {
      runBtn.addEventListener('click', () => {
        const code = editor.value;
        output.innerHTML = '<span class="output-success">⏳ جاري التشغيل...</span>\n';

        setTimeout(() => {
          // Simple C++ output simulation
          let result = simulateCpp(code);
          output.innerHTML = result;
        }, 800);
      });
    }
  });

  // ===== Simple C++ Simulator =====
  function simulateCpp(code) {
    try {
      let outputLines = [];
      const lines = code.split('\n');
      const vars = {};
      let inMain = false;

      for (let line of lines) {
        line = line.trim();
        if (line.includes('int main')) { inMain = true; continue; }
        if (!inMain) continue;
        if (line === '{' || line === '}' || line === 'return 0;' || line.startsWith('//')) continue;

        // Variable declarations
        const intMatch = line.match(/int\s+(\w+)\s*=\s*(.+?);/);
        if (intMatch) { vars[intMatch[1]] = eval(resolveVars(intMatch[2], vars)); continue; }
        const doubleMatch = line.match(/double\s+(\w+)\s*=\s*(.+?);/);
        if (doubleMatch) { vars[doubleMatch[1]] = eval(resolveVars(doubleMatch[2], vars)); continue; }
        const strMatch = line.match(/string\s+(\w+)\s*=\s*"(.+?)";/);
        if (strMatch) { vars[strMatch[1]] = strMatch[2]; continue; }

        // cout
        if (line.includes('cout')) {
          let output = parseCout(line, vars);
          outputLines.push(output);
        }
      }

      if (outputLines.length === 0) {
        return '<span class="output-success">✅ البرنامج تم تنفيذه بنجاح (لا يوجد مخرجات)</span>';
      }
      return outputLines.map(l => `<div>${l}</div>`).join('');
    } catch (e) {
      return `<span class="output-error">❌ خطأ: ${e.message}</span>`;
    }
  }

  function resolveVars(expr, vars) {
    for (let [name, value] of Object.entries(vars)) {
      expr = expr.replace(new RegExp('\\b' + name + '\\b', 'g'), value);
    }
    return expr;
  }

  function parseCout(line, vars) {
    let parts = line.replace('cout', '').replace(';', '');
    let output = '';
    let segments = parts.split('<<').map(s => s.trim()).filter(s => s);
    for (let seg of segments) {
      if (seg === 'endl') { output += '\n'; }
      else if (seg.startsWith('"') && seg.endsWith('"')) {
        let str = seg.slice(1, -1);
        str = str.replace(/\\n/g, '\n').replace(/\\t/g, '\t');
        output += str;
      }
      else if (vars[seg] !== undefined) { output += vars[seg]; }
      else { try { output += eval(seg); } catch { output += seg; } }
    }
    return output;
  }

  // ===== Syntax Highlighting =====
  function highlightCpp(code) {
    const keywords = ['int', 'float', 'double', 'char', 'bool', 'string', 'void', 'auto',
      'short', 'long', 'const', 'unsigned', 'signed', 'return', 'if', 'else', 'for',
      'while', 'do', 'switch', 'case', 'break', 'continue', 'default', 'struct',
      'class', 'public', 'private', 'protected', 'namespace', 'using', 'new', 'delete',
      'true', 'false', 'nullptr', 'sizeof'];
    const types = ['int', 'float', 'double', 'char', 'bool', 'string', 'void', 'auto', 'short', 'long'];

    let result = code
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Comments
    result = result.replace(/(\/\/.*)/g, '<span class="syn-comment">$1</span>');

    // Strings
    result = result.replace(/("(?:[^"\\]|\\.)*")/g, '<span class="syn-string">$1</span>');

    // Includes
    result = result.replace(/(#include)\s*(&lt;.*?&gt;)/g,
      '<span class="syn-include">$1</span> <span class="syn-header">$2</span>');

    // Numbers
    result = result.replace(/\b(\d+\.?\d*)\b/g, '<span class="syn-number">$1</span>');

    // Keywords
    keywords.forEach(kw => {
      const re = new RegExp('\\b(' + kw + ')\\b(?![^<]*>)', 'g');
      if (types.includes(kw)) {
        result = result.replace(re, '<span class="syn-type">$1</span>');
      } else if (['true', 'false', 'nullptr'].includes(kw)) {
        result = result.replace(re, '<span class="syn-bool">$1</span>');
      } else {
        result = result.replace(re, '<span class="syn-keyword">$1</span>');
      }
    });

    // Functions
    result = result.replace(/\b(\w+)\s*\(/g, '<span class="syn-func">$1</span>(');

    // Special: cout, cin, endl
    result = result.replace(/\b(cout|cin|endl|getline)\b(?![^<]*>)/g, '<span class="syn-func">$1</span>');

    return result;
  }

  // Apply syntax highlighting to all code blocks
  document.querySelectorAll('.code-body').forEach(block => {
    const raw = block.textContent;
    const lines = raw.split('\n').filter((l, i, arr) => !(i === arr.length - 1 && l.trim() === ''));
    block.innerHTML = lines.map(line =>
      `<span class="line">${highlightCpp(line)}</span>`
    ).join('\n');
  });

  // ===== Initialize =====
  navigateTo('intro');
});
