/* app.js */

document.addEventListener('DOMContentLoaded', () => {
  // --- STATE ---
  let currentSectionIndex = 0;
  const sections = [
    'section-a', 'section-b', 'section-c', 'section-d',
    'section-e', 'section-f', 'section-g', 'section-h',
    'section-i', 'section-j', 'section-k', 'section-l',
    'section-m', 'section-n'
  ];
  
  // Track dynamically created items count
  const itemCounters = {
    bearer: 0,
    meeting: 0,
    activity: 0,
    contribution: 0,
    scholarship: 0,
    distinguished: 0
  };

  // Mock list of files uploaded in Section J
  let uploadedFiles = [];

  // --- DOM ELEMENTS ---
  const form = document.getElementById('alumniSurveyForm');
  const sidebarList = document.getElementById('sidebarList');
  const sidebarItems = document.querySelectorAll('.nav-item');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const btnSubmit = document.getElementById('btnSubmit');
  const progressBar = document.getElementById('progressBar');
  const progressPct = document.getElementById('progressPct');
  const currentSectionName = document.getElementById('currentSectionName');

  // Dynamic Lists Containers
  const officeBearersList = document.getElementById('officeBearersList');
  const meetingsList = document.getElementById('meetingsList');
  const activitiesList = document.getElementById('activitiesList');
  const contributionsList = document.getElementById('contributionsList');
  const scholarshipsList = document.getElementById('scholarshipsList');
  const distinguishedAlumniList = document.getElementById('distinguishedAlumniList');

  // Dynamic Add Buttons
  const btnAddBearer = document.getElementById('btnAddBearer');
  const btnAddMeeting = document.getElementById('btnAddMeeting');
  const btnAddActivity = document.getElementById('btnAddActivity');
  const btnAddContribution = document.getElementById('btnAddContribution');
  const btnAddScholarship = document.getElementById('btnAddScholarship');
  const btnAddDistinguished = document.getElementById('btnAddDistinguished');

  // Modals & Popups
  const guideModal = document.getElementById('guideModal');
  const btnGuide = document.getElementById('btnGuide');
  const btnCloseGuide = document.getElementById('btnCloseGuide');
  const btnCloseGuideBtn = document.getElementById('btnCloseGuideBtn');

  // Action Buttons
  const btnExport = document.getElementById('btnExport');
  const btnImport = document.getElementById('btnImport');
  const btnPrint = document.getElementById('btnPrint');

  // File Upload elements
  const dropzone = document.getElementById('dropzone');
  const fileUploader = document.getElementById('file_uploader');
  const uploadedFilesList = document.getElementById('uploadedFilesList');

  // --- INITIALIZATION ---
  init();

  function init() {
    setupNavigation();
    setupDynamicFieldEvents();
    setupSpecialConditionalFields();
    setupFileUpload();
    setupModalEvents();
    setupExportImportEvents();
    setupPrintEvent();
    
    // Load draft from LocalStorage if exists
    if (!loadDraftState()) {
      // Pre-populate some dynamic fields to make form look friendly initially
      addBearerItem();
      addMeetingItem();
      addActivityItem();
      addContributionItem();
      addScholarshipItem();
      addDistinguishedItem();
    }
    
    updateProgress();
    setupAutoSave();
  }

  // --- STEPPER & NAVIGATION LOGIC ---

  function setupNavigation() {
    // Next Button Click
    btnNext.addEventListener('click', () => {
      if (validateSection(sections[currentSectionIndex])) {
        if (currentSectionIndex < sections.length - 1) {
          goToSection(currentSectionIndex + 1);
        }
      } else {
        scrollToFirstError(sections[currentSectionIndex]);
      }
    });

    // Previous Button Click
    btnPrev.addEventListener('click', () => {
      if (currentSectionIndex > 0) {
        goToSection(currentSectionIndex - 1);
      }
    });

    // Sidebar navigation items click
    sidebarItems.forEach((item, index) => {
      const button = item.querySelector('button');
      button.addEventListener('click', () => {
        // Only allow clicking to other sections if the current one is valid,
        // or if we are navigating backwards
        if (index < currentSectionIndex || validateSection(sections[currentSectionIndex])) {
          goToSection(index);
        } else {
          scrollToFirstError(sections[currentSectionIndex]);
        }
      });
    });

    // Form Submit Action
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (validateSection(sections[currentSectionIndex])) {
        const confirmSubmit = confirm("Are you sure you want to finalize and submit this Alumni Survey form? Ensure all departments details are correct.");
        if (confirmSubmit) {
          alert("Survey responses successfully recorded!\nThank you for completing the University of Calicut Department Alumni Activities Survey.");
          // Clear draft after successful submit
          localStorage.removeItem('calicut_alumni_survey_draft');
          location.reload();
        }
      } else {
        scrollToFirstError(sections[currentSectionIndex]);
      }
    });
  }

  function goToSection(index) {
    // Hide current section
    const currentCard = document.getElementById(sections[currentSectionIndex]);
    currentCard.classList.remove('active');
    sidebarItems[currentSectionIndex].classList.remove('active');

    // Mark previous sections as completed if valid, otherwise error
    updateSectionValidationIcons();

    // Show new section
    currentSectionIndex = index;
    const newCard = document.getElementById(sections[currentSectionIndex]);
    newCard.classList.add('active');
    sidebarItems[currentSectionIndex].classList.add('active');

    // Update buttons
    btnPrev.disabled = (currentSectionIndex === 0);
    
    if (currentSectionIndex === sections.length - 1) {
      btnNext.style.display = 'none';
      btnSubmit.style.display = 'inline-flex';
    } else {
      btnNext.style.display = 'inline-flex';
      btnSubmit.style.display = 'none';
    }

    updateProgress();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    saveDraftState();
  }

  function updateProgress() {
    const total = sections.length;
    const percent = Math.round((currentSectionIndex / (total - 1)) * 100);
    progressBar.style.width = `${percent}%`;
    progressPct.textContent = `${percent}%`;

    // Update header progress text
    const activeItem = sidebarItems[currentSectionIndex];
    const sectionName = activeItem.querySelector('span:last-child').textContent;
    const sectionLetter = activeItem.querySelector('.nav-indicator').textContent;
    currentSectionName.textContent = `Section ${sectionLetter}: ${sectionName}`;
  }

  function updateSectionValidationIcons() {
    sections.forEach((secId, idx) => {
      if (idx === currentSectionIndex) return; // Don't check active section yet
      
      const item = sidebarItems[idx];
      const isCardValid = checkSectionValidityOnly(secId);
      
      const formHasInputs = document.getElementById(secId).querySelectorAll('input, select, textarea').length > 0;
      if (!formHasInputs) return;

      // Update classes for sidebar indicators
      if (isCardValid) {
        item.classList.add('completed');
        item.classList.remove('error');
      } else {
        // If it was touched or we have passed it, mark error
        if (idx < currentSectionIndex) {
          item.classList.add('error');
          item.classList.remove('completed');
        }
      }
    });
  }

  // --- VALIDATION CORE ENGINE ---

  function validateSection(sectionId) {
    const card = document.getElementById(sectionId);
    let isValid = true;

    // Find all required fields
    const requiredInputs = card.querySelectorAll('[required]');
    
    requiredInputs.forEach(input => {
      let isFieldValid = true;

      if (input.type === 'radio') {
        const name = input.name;
        const checkedRadio = card.querySelector(`input[name="${name}"]:checked`);
        if (!checkedRadio) {
          isFieldValid = false;
        }
      } else if (input.type === 'checkbox') {
        const name = input.name;
        if (name) {
          const checkedCheckboxes = card.querySelectorAll(`input[name="${name}"]:checked`);
          if (checkedCheckboxes.length === 0) {
            isFieldValid = false;
          }
        } else {
          // Single standalone checkbox (like declaration)
          if (!input.checked) {
            isFieldValid = false;
          }
        }
      } else {
        // Text, Number, Email, Tel, Select, Textarea
        if (!input.value.trim()) {
          isFieldValid = false;
        }
        
        // Email validation
        if (input.type === 'email' && input.value.trim()) {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(input.value)) {
            isFieldValid = false;
          }
        }

        // 10-digit phone number check
        if (input.type === 'tel' && input.value.trim() && input.pattern) {
          const telRegex = new RegExp(`^${input.pattern}$`);
          if (!telRegex.test(input.value)) {
            isFieldValid = false;
          }
        }
      }

      if (!isFieldValid) {
        input.classList.add('error');
        // If radio or checkbox, find wrapper or container to label error
        if (input.type === 'radio' || input.type === 'checkbox') {
          const groupContainer = input.closest('.form-group');
          if (groupContainer) {
            const errSpan = groupContainer.querySelector('.form-error-msg');
            if (errSpan) errSpan.style.display = 'block';
          }
        }
        isValid = false;
      } else {
        input.classList.remove('error');
        if (input.type === 'radio' || input.type === 'checkbox') {
          const groupContainer = input.closest('.form-group');
          if (groupContainer) {
            const errSpan = groupContainer.querySelector('.form-error-msg');
            if (errSpan) errSpan.style.display = 'none';
          }
        }
      }
    });

    // Save current validation states on sidebar
    const activeNavItem = sidebarItems[currentSectionIndex];
    if (isValid) {
      activeNavItem.classList.add('completed');
      activeNavItem.classList.remove('error');
    } else {
      activeNavItem.classList.add('error');
      activeNavItem.classList.remove('completed');
    }

    return isValid;
  }

  // Quick check without applying UI error styles (used for background indexing)
  function checkSectionValidityOnly(sectionId) {
    const card = document.getElementById(sectionId);
    const requiredInputs = card.querySelectorAll('[required]');
    let isValid = true;

    for (let input of requiredInputs) {
      if (input.type === 'radio') {
        const checked = card.querySelector(`input[name="${input.name}"]:checked`);
        if (!checked) return false;
      } else if (input.type === 'checkbox') {
        if (input.name) {
          const checked = card.querySelectorAll(`input[name="${input.name}"]:checked`);
          if (checked.length === 0) return false;
        } else {
          if (!input.checked) return false;
        }
      } else {
        if (!input.value.trim()) return false;
        if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) return false;
        if (input.type === 'tel' && input.pattern && !new RegExp(`^${input.pattern}$`).test(input.value)) return false;
      }
    }
    return isValid;
  }

  function scrollToFirstError(sectionId) {
    const card = document.getElementById(sectionId);
    const firstError = card.querySelector('.error, .form-group:has(.form-error-msg[style*="block"])');
    if (firstError) {
      firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // If it's a standard text input, focus it
      const input = firstError.querySelector('input, select, textarea') || firstError;
      if (typeof input.focus === 'function') input.focus();
    }
  }

  // --- DYNAMIC CARD HANDLERS ---

  function setupDynamicFieldEvents() {
    // Add Bearer
    btnAddBearer.addEventListener('click', () => addBearerItem());
    // Add Meeting
    btnAddMeeting.addEventListener('click', () => addMeetingItem());
    // Add Activity
    btnAddActivity.addEventListener('click', () => addActivityItem());
    // Add Contribution
    btnAddContribution.addEventListener('click', () => addContributionItem());
    // Add Scholarship
    btnAddScholarship.addEventListener('click', () => addScholarshipItem());
    // Add Distinguished
    btnAddDistinguished.addEventListener('click', () => addDistinguishedItem());

    // Event Delegation for Remove Buttons
    document.addEventListener('click', (e) => {
      if (e.target.closest('.btn-remove-bearer')) {
        removeDynamicItem(e.target.closest('.dynamic-card'), officeBearersList, 'bearer');
      }
      if (e.target.closest('.btn-remove-meeting')) {
        removeDynamicItem(e.target.closest('.dynamic-card'), meetingsList, 'meeting');
      }
      if (e.target.closest('.btn-remove-activity')) {
        removeDynamicItem(e.target.closest('.dynamic-card'), activitiesList, 'activity');
      }
      if (e.target.closest('.btn-remove-contribution')) {
        removeDynamicItem(e.target.closest('.dynamic-card'), contributionsList, 'contribution');
      }
      if (e.target.closest('.btn-remove-scholarship')) {
        removeDynamicItem(e.target.closest('.dynamic-card'), scholarshipsList, 'scholarship');
      }
      if (e.target.closest('.btn-remove-distinguished')) {
        removeDynamicItem(e.target.closest('.dynamic-card'), distinguishedAlumniList, 'distinguished');
      }
    });
  }

  function addBearerItem(data = null) {
    itemCounters.bearer++;
    const template = document.getElementById('tplOfficeBearer');
    const clone = template.content.cloneNode(true);
    const card = clone.querySelector('.dynamic-card');
    
    // Set custom indexing
    card.setAttribute('data-index', itemCounters.bearer);
    card.querySelector('.item-num').textContent = officeBearersList.children.length + 1;
    
    // Set unique names for inputs so they serialize correctly
    const idx = itemCounters.bearer;
    card.querySelectorAll('[name]').forEach(input => {
      const baseName = input.getAttribute('name');
      input.setAttribute('name', `${baseName}_${idx}`);
      
      // Wire input listeners to auto-save on typing
      input.addEventListener('input', saveDraftState);
    });

    if (data) {
      populateDynamicItemData(card, data, idx);
    }

    officeBearersList.appendChild(clone);
    saveDraftState();
  }

  function addMeetingItem(data = null) {
    itemCounters.meeting++;
    const template = document.getElementById('tplMeeting');
    const clone = template.content.cloneNode(true);
    const card = clone.querySelector('.dynamic-card');

    card.setAttribute('data-index', itemCounters.meeting);
    card.querySelector('.item-num').textContent = meetingsList.children.length + 1;

    const idx = itemCounters.meeting;
    card.querySelectorAll('[name]').forEach(input => {
      const baseName = input.getAttribute('name');
      input.setAttribute('name', `${baseName}_${idx}`);
      input.addEventListener('input', saveDraftState);
    });

    if (data) {
      populateDynamicItemData(card, data, idx);
    }

    meetingsList.appendChild(clone);
    saveDraftState();
  }

  function addActivityItem(data = null) {
    itemCounters.activity++;
    const template = document.getElementById('tplActivity');
    const clone = template.content.cloneNode(true);
    const card = clone.querySelector('.dynamic-card');

    card.setAttribute('data-index', itemCounters.activity);
    card.querySelector('.item-num').textContent = activitiesList.children.length + 1;

    const idx = itemCounters.activity;
    card.querySelectorAll('[name]').forEach(input => {
      const baseName = input.getAttribute('name');
      input.setAttribute('name', `${baseName}_${idx}`);
      input.addEventListener('input', saveDraftState);
    });

    if (data) {
      populateDynamicItemData(card, data, idx);
    }

    activitiesList.appendChild(clone);
    saveDraftState();
  }

  function addContributionItem(data = null) {
    itemCounters.contribution++;
    const template = document.getElementById('tplContribution');
    const clone = template.content.cloneNode(true);
    const card = clone.querySelector('.dynamic-card');

    card.setAttribute('data-index', itemCounters.contribution);
    card.querySelector('.item-num').textContent = contributionsList.children.length + 1;

    const idx = itemCounters.contribution;
    card.querySelectorAll('[name]').forEach(input => {
      const baseName = input.getAttribute('name');
      input.setAttribute('name', `${baseName}_${idx}`);
      input.addEventListener('input', saveDraftState);
    });

    if (data) {
      populateDynamicItemData(card, data, idx);
    }

    contributionsList.appendChild(clone);
    saveDraftState();
  }

  function addScholarshipItem(data = null) {
    itemCounters.scholarship++;
    const template = document.getElementById('tplScholarship');
    const clone = template.content.cloneNode(true);
    const card = clone.querySelector('.dynamic-card');

    card.setAttribute('data-index', itemCounters.scholarship);
    card.querySelector('.item-num').textContent = scholarshipsList.children.length + 1;

    const idx = itemCounters.scholarship;
    card.querySelectorAll('[name]').forEach(input => {
      const baseName = input.getAttribute('name');
      input.setAttribute('name', `${baseName}_${idx}`);
      input.addEventListener('input', saveDraftState);
    });

    if (data) {
      populateDynamicItemData(card, data, idx);
    }

    scholarshipsList.appendChild(clone);
    saveDraftState();
  }

  function addDistinguishedItem(data = null) {
    itemCounters.distinguished++;
    const template = document.getElementById('tplDistinguished');
    const clone = template.content.cloneNode(true);
    const card = clone.querySelector('.dynamic-card');

    card.setAttribute('data-index', itemCounters.distinguished);
    card.querySelector('.item-num').textContent = distinguishedAlumniList.children.length + 1;

    const idx = itemCounters.distinguished;
    card.querySelectorAll('[name]').forEach(input => {
      const baseName = input.getAttribute('name');
      input.setAttribute('name', `${baseName}_${idx}`);
      input.addEventListener('input', saveDraftState);
    });

    if (data) {
      populateDynamicItemData(card, data, idx);
    }

    distinguishedAlumniList.appendChild(clone);
    saveDraftState();
  }

  function removeDynamicItem(cardElement, parentContainer, typeKey) {
    if (!cardElement) return;
    
    // Animate removal
    cardElement.style.opacity = '0';
    cardElement.style.transform = 'scale(0.9)';
    
    setTimeout(() => {
      cardElement.remove();
      // Recalculate item indices numbers
      Array.from(parentContainer.children).forEach((card, idx) => {
        card.querySelector('.item-num').textContent = idx + 1;
      });
      saveDraftState();
    }, 250);
  }

  function populateDynamicItemData(card, data, idx) {
    Object.keys(data).forEach(key => {
      // Find field ignoring the `_idx` suffix
      const field = card.querySelector(`[name="${key}_${idx}"]`);
      if (field) {
        if (field.type === 'checkbox' || field.type === 'radio') {
          field.checked = (field.value === data[key]);
        } else {
          field.value = data[key];
        }
      }
    });
  }

  // --- SPECIAL CONDITIONAL FIELD INTERACTIONS ---

  function setupSpecialConditionalFields() {
    // Section A: Hide/Show Registration number
    const regRadios = document.querySelectorAll('input[name="is_registered"]');
    const regWrapper = document.getElementById('reg_num_wrapper');
    const regInput = document.getElementById('reg_number');

    regRadios.forEach(radio => {
      radio.addEventListener('change', (e) => {
        if (e.target.value === 'Yes') {
          regWrapper.style.display = 'flex';
          regInput.setAttribute('required', 'true');
          const lbl = regWrapper.querySelector('label');
          if (lbl && !lbl.querySelector('.required-star')) {
            lbl.innerHTML += ' <span class="required-star">*</span>';
          }
        } else {
          regWrapper.style.display = 'none';
          regInput.removeAttribute('required');
          regInput.value = '';
          const star = regWrapper.querySelector('.required-star');
          if (star) star.remove();
        }
        saveDraftState();
      });
    });

    // Section G: Toggle description boxes for Student Support Initiatives
    const supportCheckboxes = document.querySelectorAll('input[name="support_initiatives"]');
    supportCheckboxes.forEach(chk => {
      chk.addEventListener('change', (e) => {
        const targetId = e.target.getAttribute('data-target');
        const descBox = document.getElementById(targetId);
        if (descBox) {
          if (e.target.checked) {
            descBox.style.display = 'flex';
            const textarea = descBox.querySelector('textarea');
            if (textarea) textarea.setAttribute('required', 'true');
          } else {
            descBox.style.display = 'none';
            const textarea = descBox.querySelector('textarea');
            if (textarea) {
              textarea.removeAttribute('required');
              textarea.value = '';
            }
          }
        }
        saveDraftState();
      });
    });

    // Section I: Toggle Publications inputs
    const publicationChecks = document.querySelectorAll('input[name^="pub_"]');
    publicationChecks.forEach(chk => {
      chk.addEventListener('change', (e) => {
        const targetPrefix = e.target.getAttribute('data-target');
        const freqBox = document.getElementById(`${targetPrefix}_freq`);
        const linkBox = document.getElementById(`${targetPrefix}_link`);

        if (e.target.checked) {
          if (freqBox) {
            freqBox.style.visibility = 'visible';
            const input = freqBox.querySelector('input');
            if (input) input.setAttribute('required', 'true');
          }
          if (linkBox) {
            linkBox.style.visibility = 'visible';
            const input = linkBox.querySelector('input');
            if (input) input.setAttribute('required', 'true');
          }
        } else {
          if (freqBox) {
            freqBox.style.visibility = 'hidden';
            const input = freqBox.querySelector('input');
            if (input) {
              input.removeAttribute('required');
              input.value = '';
            }
          }
          if (linkBox) {
            linkBox.style.visibility = 'hidden';
            const input = linkBox.querySelector('input');
            if (input) {
              input.removeAttribute('required');
              input.value = '';
            }
          }
        }
        saveDraftState();
      });
    });
  }

  // --- FILE UPLOADS (MOCKED LOGIC) ---

  function setupFileUpload() {
    dropzone.addEventListener('click', () => fileUploader.click());

    // Drag-over styling
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.style.borderColor = 'var(--color-primary)';
      dropzone.style.backgroundColor = 'var(--color-primary-lightest)';
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.style.borderColor = 'var(--color-border)';
      dropzone.style.backgroundColor = '#fafbfd';
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.style.borderColor = 'var(--color-border)';
      dropzone.style.backgroundColor = '#fafbfd';
      
      if (e.dataTransfer.files.length > 0) {
        handleUploadedFiles(e.dataTransfer.files);
      }
    });

    fileUploader.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        handleUploadedFiles(e.target.files);
      }
    });
  }

  function handleUploadedFiles(filesList) {
    Array.from(filesList).forEach(file => {
      // Mock upload process
      const fileData = {
        name: file.name,
        size: formatBytes(file.size),
        type: file.type,
        lastModified: file.lastModified
      };
      
      uploadedFiles.push(fileData);
      renderFileItem(fileData);
    });
    saveDraftState();
  }

  function renderFileItem(file) {
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';
    fileItem.innerHTML = `
      <span class="file-item-name">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        <span>${file.name} (${file.size})</span>
      </span>
      <button type="button" class="btn-remove-file" title="Remove file">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    `;

    // Remove file listener
    fileItem.querySelector('.btn-remove-file').addEventListener('click', () => {
      uploadedFiles = uploadedFiles.filter(f => f.name !== file.name);
      fileItem.remove();
      saveDraftState();
    });

    uploadedFilesList.appendChild(fileItem);
  }

  function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  // --- MODALS EVENTS ---

  function setupModalEvents() {
    btnGuide.addEventListener('click', () => guideModal.classList.add('active'));
    btnCloseGuide.addEventListener('click', () => guideModal.classList.remove('active'));
    btnCloseGuideBtn.addEventListener('click', () => guideModal.classList.remove('active'));

    // Close on click outside modal card
    guideModal.addEventListener('click', (e) => {
      if (e.target === guideModal) guideModal.classList.remove('active');
    });
  }

  // --- EXPORT & IMPORT ENGINE ---

  function setupExportImportEvents() {
    // Export JSON Action
    btnExport.addEventListener('click', () => {
      const data = collectFormData();
      const deptName = data.dept_name || 'department';
      const cleanDeptName = deptName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const dateString = new Date().toISOString().split('T')[0];
      const filename = `calicut_alumni_survey_${cleanDeptName}_${dateString}.json`;

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });

    // Import JSON Action
    btnImport.addEventListener('click', () => {
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = '.json';
      
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
          try {
            const importedData = JSON.parse(evt.target.result);
            populateFormFromData(importedData);
            alert("Survey responses successfully imported and restored!");
            saveDraftState();
          } catch (err) {
            alert("Error parsing the JSON file. Ensure you uploaded a valid University of Calicut Alumni Survey backup file.");
          }
        };
        reader.readAsText(file);
      });

      fileInput.click();
    });
  }

  // Collect all elements value into a single structured object
  function collectFormData() {
    const formData = {};

    // 1. Regular inputs
    const normalInputs = form.querySelectorAll(
      'input[type="text"]:not([name*="_"]), input[type="number"]:not([name*="_"]), input[type="email"]:not([name*="_"]), input[type="tel"]:not([name*="_"]), input[type="url"]:not([name*="_"]), input[type="date"]:not([name*="_"]), textarea:not([name*="_"]), select:not([name*="_"])'
    );
    
    normalInputs.forEach(input => {
      formData[input.name] = input.value;
    });

    // 2. Radio Groups
    const radios = form.querySelectorAll('input[type="radio"]');
    const checkedRadioNames = new Set();
    radios.forEach(r => {
      if (r.name && !checkedRadioNames.has(r.name)) {
        checkedRadioNames.add(r.name);
        const checked = form.querySelector(`input[name="${r.name}"]:checked`);
        formData[r.name] = checked ? checked.value : '';
      }
    });

    // 3. Checkboxes
    const checkboxes = form.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(chk => {
      if (chk.name) {
        if (!formData[chk.name]) {
          formData[chk.name] = [];
        }
        if (chk.checked) {
          formData[chk.name].push(chk.value);
        }
      }
    });

    // 4. Dynamic Lists arrays
    formData.office_bearers = getDynamicListValues(officeBearersList, 'bearer');
    formData.meetings = getDynamicListValues(meetingsList, 'meeting');
    formData.activities = getDynamicListValues(activitiesList, 'activity');
    formData.contributions = getDynamicListValues(contributionsList, 'contribution');
    formData.scholarships = getDynamicListValues(scholarshipsList, 'scholarship');
    formData.distinguished_alumni = getDynamicListValues(distinguishedAlumniList, 'distinguished');

    // 5. Uploaded files metadata list
    formData.uploaded_files = uploadedFiles;

    return formData;
  }

  function getDynamicListValues(container, keyPrefix) {
    const items = [];
    const cards = container.querySelectorAll('.dynamic-card');
    
    cards.forEach(card => {
      const itemIndex = card.getAttribute('data-index');
      const itemData = {};
      const inputs = card.querySelectorAll('[name]');
      
      inputs.forEach(input => {
        // Strip out the trailing index suffix (e.g. `bearer_name_2` -> `bearer_name`)
        const regex = new RegExp(`_${itemIndex}$`);
        const baseName = input.name.replace(regex, '');
        
        if (input.type === 'checkbox' || input.type === 'radio') {
          if (input.checked) {
            itemData[baseName] = input.value;
          }
        } else {
          itemData[baseName] = input.value;
        }
      });
      items.push(itemData);
    });

    return items;
  }

  // Populate Form from JSON
  function populateFormFromData(data) {
    if (!data) return;

    // Reset current dynamic arrays
    officeBearersList.innerHTML = '';
    meetingsList.innerHTML = '';
    activitiesList.innerHTML = '';
    contributionsList.innerHTML = '';
    scholarshipsList.innerHTML = '';
    distinguishedAlumniList.innerHTML = '';
    uploadedFilesList.innerHTML = '';
    uploadedFiles = [];

    // Reset counters
    Object.keys(itemCounters).forEach(key => itemCounters[key] = 0);

    // 1. Regular fields
    Object.keys(data).forEach(key => {
      const inputs = form.querySelectorAll(`[name="${key}"]`);
      if (inputs.length > 0) {
        const first = inputs[0];
        if (first.type === 'radio') {
          inputs.forEach(r => {
            r.checked = (r.value === data[key]);
          });
          // Dispatch change event to toggle conditional dependencies
          first.dispatchEvent(new Event('change'));
        } else if (first.type === 'checkbox') {
          // If it's a checkbox array
          if (Array.isArray(data[key])) {
            inputs.forEach(c => {
              c.checked = data[key].includes(c.value);
              c.dispatchEvent(new Event('change'));
            });
          } else {
            first.checked = (data[key] === 'Yes' || data[key] === true);
            first.dispatchEvent(new Event('change'));
          }
        } else {
          first.value = data[key] || '';
          first.dispatchEvent(new Event('change'));
        }
      }
    });

    // 2. Rebuild Dynamic Lists
    if (Array.isArray(data.office_bearers)) {
      data.office_bearers.forEach(item => addBearerItem(item));
    }
    if (Array.isArray(data.meetings)) {
      data.meetings.forEach(item => addMeetingItem(item));
    }
    if (Array.isArray(data.activities)) {
      data.activities.forEach(item => addActivityItem(item));
    }
    if (Array.isArray(data.contributions)) {
      data.contributions.forEach(item => addContributionItem(item));
    }
    if (Array.isArray(data.scholarships)) {
      data.scholarships.forEach(item => addScholarshipItem(item));
    }
    if (Array.isArray(data.distinguished_alumni)) {
      data.distinguished_alumni.forEach(item => addDistinguishedItem(item));
    }

    // 3. Files restore
    if (Array.isArray(data.uploaded_files)) {
      data.uploaded_files.forEach(file => {
        uploadedFiles.push(file);
        renderFileItem(file);
      });
    }

    // Force validation update
    updateSectionValidationIcons();
  }

  // --- LOCAL STORAGE AUTO-SAVE ---

  function setupAutoSave() {
    // Listen for any input changes inside the form to save state
    form.addEventListener('input', debounce(saveDraftState, 600));
    form.addEventListener('change', saveDraftState);
  }

  function saveDraftState() {
    const data = collectFormData();
    data.currentSectionIndex = currentSectionIndex;
    localStorage.setItem('calicut_alumni_survey_draft', JSON.stringify(data));
  }

  function loadDraftState() {
    const saved = localStorage.getItem('calicut_alumni_survey_draft');
    if (!saved) return false;

    try {
      const data = JSON.parse(saved);
      populateFormFromData(data);
      if (typeof data.currentSectionIndex === 'number' && data.currentSectionIndex < sections.length) {
        goToSection(data.currentSectionIndex);
      }
      return true;
    } catch (e) {
      console.error("Error reading survey draft state:", e);
      return false;
    }
  }

  function debounce(func, wait) {
    let timeout;
    return function(...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  // --- PRINT FUNCTIONALITY ---
  function setupPrintEvent() {
    btnPrint.addEventListener('click', () => {
      // Prompt user warning
      const proceed = confirm("This action will open the system print/PDF dialog.\nAll sections of the questionnaire will be compiled sequentially into a clean, official document layout.");
      if (proceed) {
        window.print();
      }
    });
  }

});
