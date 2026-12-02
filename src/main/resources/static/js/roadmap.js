/**
 * Career Compass — Interactive Roadmap & Task Scheduling Engine
 */

document.addEventListener('DOMContentLoaded', function () {
  // Instant render from session cache if available (0ms perceived load)
  if (window.ccCache) {
    const cached = window.ccCache.get('roadmap_current');
    if (cached) {
      const hasAssessed = cached.assessedSkillCount == null || cached.assessedSkillCount > 0;
      if (cached.hasRoadmap && hasAssessed) {
        renderRoadmap(cached);
      } else {
        const loadingState = document.getElementById('roadmap-loading-state');
        const emptyState = document.getElementById('roadmap-empty-state');
        if (loadingState) loadingState.style.display = 'none';
        if (emptyState) emptyState.style.display = 'block';
      }
    }
  }

  loadRoadmapData();

  async function loadRoadmapData() {
    const loadingState = document.getElementById('roadmap-loading-state');
    const emptyState = document.getElementById('roadmap-empty-state');
    const content = document.getElementById('roadmap-main-content');
    const headerActions = document.getElementById('roadmap-header-actions');

    try {
      const roadmapRes = await fetch('/api/roadmaps/current');
      const data = roadmapRes.ok ? await roadmapRes.json() : null;
      if (data && window.ccCache) window.ccCache.set('roadmap_current', data);
      const hasAssessedSkills = data && (data.assessedSkillCount == null || data.assessedSkillCount > 0);

      if (loadingState) loadingState.style.display = 'none';

      if (data && data.hasRoadmap && hasAssessedSkills) {
        renderRoadmap(data);
      } else {
        if (emptyState) emptyState.style.display = 'block';
        if (content) content.style.display = 'none';
        if (headerActions) headerActions.style.display = 'none';
      }
    } catch (err) {
      console.warn('Could not load roadmap data from API:', err);
      if (loadingState) loadingState.style.display = 'none';
      if (emptyState) emptyState.style.display = 'block';
    }
  }

  function renderRoadmap(data) {
    const loadingState = document.getElementById('roadmap-loading-state');
    const emptyState = document.getElementById('roadmap-empty-state');
    const content = document.getElementById('roadmap-main-content');
    const headerActions = document.getElementById('roadmap-header-actions');
    if (loadingState) loadingState.style.display = 'none';
    if (emptyState) emptyState.style.display = 'none';
    if (content) content.style.display = 'block';
    if (headerActions) headerActions.style.display = 'flex';

    const titleEl = document.getElementById('roadmap-title');
    if (titleEl) titleEl.textContent = data.title;

    const roleEl = document.getElementById('roadmap-role-badge');
    if (roleEl) {
      roleEl.textContent = data.careerPathName || 'Career Track';
    }

    const companyEl = document.getElementById('roadmap-company-badge');
    if (companyEl) {
      const compLabel = data.companyName ? data.companyName : 'General Track';
      companyEl.innerHTML = `<i class="fas fa-building me-1"></i> Target Company: ${escapeHtml(compLabel)}`;
    }

    const companySelect = document.getElementById('custom-company-select');
    if (companySelect) {
      companySelect.value = data.companyName || '';
    }

    const tasksList = document.getElementById('weekly-tasks-list');
    if (tasksList && data.tasks) {
      tasksList.innerHTML = '';
      data.tasks.forEach(task => {
        const isDone = task.status === 'COMPLETED';
        const card = document.createElement('div');
        card.className = `card card-elevated mb-3 ${isDone ? 'opacity-75' : ''}`;
        card.style.borderLeft = isDone ? '4px solid var(--color-success)' : '4px solid var(--accent-primary)';

        const gapBadge = task.skillGap !== undefined
          ? `<span class="badge ${task.skillGap >= 3 ? 'badge-red' : (task.skillGap >= 1 ? 'badge-yellow' : 'badge-green')}">Gap: ${task.skillGap} (Lvl ${task.currentLevel || 0} → ${task.requiredLevel || 4})</span>`
          : '';

        const priorityBadge = task.priorityScore !== undefined
          ? `<span class="badge badge-blue" title="Priority = (gap × 3) + importance + company bonus">Priority: ${task.priorityLabel || 'Medium'} (${task.priorityScore} pts / ${task.weightedPriorityPercent || 0}%)</span>`
          : '';

        const importanceBadge = task.importance !== undefined
          ? `<span class="badge badge-gray">Importance: ${task.importance}/5</span>`
          : '';

        const prereqBadge = task.prerequisiteSkillName
          ? `<span class="badge badge-gray"><i class="fas fa-diagram-project me-1"></i> Prereq: ${escapeHtml(task.prerequisiteSkillName)}</span>`
          : '';

        let resourceLinksHtml = '';
        if (task.resources && task.resources.length > 0) {
          resourceLinksHtml = `
            <div style="display: flex; gap: 0.4rem; flex-wrap: wrap; margin-top: 0.5rem;">
              ${task.resources.map(r => `
                <a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline">
                  <i class="fas fa-external-link-alt me-1"></i> ${escapeHtml(r.title)} ${r.provider ? `(${escapeHtml(r.provider)})` : ''}
                </a>
              `).join('')}
            </div>
          `;
        } else if (task.resourceUrl) {
          resourceLinksHtml = `
            <div style="margin-top: 0.5rem;">
              <a href="${escapeHtml(task.resourceUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline">
                <i class="fas fa-external-link-alt me-1"></i> Learning Resource
              </a>
            </div>
          `;
        }

        const practiceLink = task.skillName
          ? `<a href="/question-sets?topic=${encodeURIComponent(task.skillName)}" class="btn btn-sm btn-secondary"><i class="fas fa-book-open me-1"></i> Questions</a>`
          : '';

        card.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap;">
            <div style="flex: 1; min-width: 260px;">
              <div style="display: flex; align-items: center; gap: 0.45rem; margin-bottom: 0.45rem; flex-wrap: wrap;">
                <span class="badge ${isDone ? 'badge-green' : 'badge-purple'}">Week ${task.weekNumber || 1}</span>
                <span class="badge badge-gray"><i class="far fa-clock"></i> ${task.estimatedHours || 2}h</span>
                ${gapBadge}
                ${priorityBadge}
                ${importanceBadge}
                ${prereqBadge}
                <span class="badge ${isDone ? 'badge-green' : 'badge-yellow'}">${task.status}</span>
              </div>
              <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--text-primary); margin-bottom: 0.25rem; text-decoration: ${isDone ? 'line-through' : 'none'};">
                ${escapeHtml(task.title)}
              </h4>
              <p style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 0.35rem;">
                ${escapeHtml(task.description || 'Focus on theory, practice problem solving, and build applied projects.')}
              </p>
              ${resourceLinksHtml}
            </div>
            <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
              ${practiceLink}
              ${!isDone ? `
                <button class="btn btn-sm btn-success mark-task-btn" data-task-id="${task.id}">
                  <i class="fas fa-check"></i> Complete
                </button>
              ` : `
                <span class="badge badge-green p-2"><i class="fas fa-check-double"></i> Done</span>
              `}
            </div>
          </div>
        `;
        tasksList.appendChild(card);
      });

      tasksList.querySelectorAll('.mark-task-btn').forEach(btn => {
        btn.addEventListener('click', async function () {
          const taskId = this.getAttribute('data-task-id');
          this.disabled = true;
          this.innerHTML = '<span class="spinner"></span>';
          try {
            const res = await fetch(`/api/roadmaps/tasks/${taskId}/status`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: 'COMPLETED' })
            });
            if (res.ok) {
              if (window.ccCache) window.ccCache.remove('roadmap_current');
              window.showToast('Task marked as completed!', 'success');
              loadRoadmapData();
            }
          } catch (e) {
            window.showToast('Failed to update task: ' + e.message, 'error');
          }
        });
      });
    }
  }

  const generateBtn = document.getElementById('generate-roadmap-btn');
  if (generateBtn) {
    generateBtn.addEventListener('click', async function () {
      generateBtn.disabled = true;
      generateBtn.innerHTML = '<span class="spinner"></span> Generating Roadmap...';
      try {
        const res = await fetch('/api/roadmaps/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({})
        });
        if (res.ok) {
          window.showToast('Your personalized roadmap has been generated!', 'success');
          loadRoadmapData();
        } else {
          window.showToast('Failed to generate roadmap. Please select a career role in Profile.', 'error');
        }
      } catch (e) {
        window.showToast('Error: ' + e.message, 'error');
      } finally {
        generateBtn.disabled = false;
        generateBtn.innerHTML = '<i class="fas fa-wand-magic-sparkles me-2"></i> Generate My Roadmap';
      }
    });
  }

  const saveCustomizeBtn = document.getElementById('save-customize-roadmap-btn');
  if (saveCustomizeBtn) {
    saveCustomizeBtn.addEventListener('click', async function () {
      const hoursInput = document.getElementById('custom-study-hours');
      const deadlineInput = document.getElementById('custom-deadline');
      const companySelect = document.getElementById('custom-company-select');

      const dailyHours = hoursInput ? parseInt(hoursInput.value, 10) : null;
      const targetDeadline = deadlineInput && deadlineInput.value ? deadlineInput.value : null;
      const companyName = companySelect && companySelect.value ? companySelect.value : null;

      saveCustomizeBtn.disabled = true;
      try {
        if (dailyHours && dailyHours > 0) {
          await fetch('/api/user/profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dailyAvailableHours: dailyHours })
          });
        }

        const genRes = await fetch('/api/roadmaps/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ companyName, targetDeadline })
        });

        if (genRes.ok) {
          if (window.ccCache) window.ccCache.remove('roadmap_current');
          window.closeModal('customize-roadmap-modal');
          window.showToast('Personalized roadmap updated!', 'success');
          loadRoadmapData();
        } else {
          window.showToast('Could not update roadmap.', 'error');
        }
      } catch (e) {
        window.showToast('Error: ' + e.message, 'error');
      } finally {
        saveCustomizeBtn.disabled = false;
      }
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
});
