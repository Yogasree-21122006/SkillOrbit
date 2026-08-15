// ==========================================
// CAREER DEVELOPMENT SYSTEM - FRONTEND SCRIPT
// ==========================================

const SUPABASE_URL = "https://mmrnowxbhfnfjypbupec.supabase.co";
const SUPABASE_KEY = "sb_publishable_wUImwH5LMxqsp_iHpoDbfA_QJffw1XD";
const API_BASE_URL = "http://localhost:8000";

// Initialize Supabase Client via CDN
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Active Session state
let currentSession = null;
let currentProfile = null;
let userResumes = [];
let profileSkills = [];
let resumeSkills = [];
let jobSkills = [];

// Interview session state
let activeInterviewSessionId = null;
let activeInterviewQuestions = [];
let currentQuestionIndex = 0;
let currentQuestionObj = null;

// ==========================================================================
// Page Initialization & Auth Handlers
// ==========================================================================
document.addEventListener("DOMContentLoaded", async () => {
  setupEventListeners();
  setupTagInputs();
  
  // Check initial session
  const { data: { session } } = await supabase.auth.getSession();
  handleSession(session);

  // Listen for auth state changes
  supabase.auth.onAuthStateChange((_event, session) => {
    handleSession(session);
  });
});

async function handleSession(session) {
  currentSession = session;
  const authScreen = document.getElementById("auth-screen");
  const appScreen = document.getElementById("app-screen");
  
  if (session) {
    authScreen.classList.add("hidden");
    appScreen.classList.remove("hidden");
    
    // Set user avatar
    const userEmail = session.user.email;
    document.getElementById("user-display-name").textContent = userEmail.split("@")[0];
    document.getElementById("avatar-letters").textContent = userEmail.substring(0, 2).toUpperCase();
    
    // Load dashboard & user context data
    await loadUserProfile();
    await loadUserResumes();
    await loadDashboardStats();
    switchTab("dashboard");
  } else {
    authScreen.classList.remove("hidden");
    appScreen.classList.add("hidden");
  }
}

// Helper to construct Auth headers for API backend calls
function getAuthHeaders() {
  const headers = { "Content-Type": "application/json" };
  if (currentSession && currentSession.access_token) {
    headers["Authorization"] = `Bearer ${currentSession.access_token}`;
  }
  return headers;
}

// ==========================================================================
// Setup DOM Event Listeners
// ==========================================================================
function setupEventListeners() {
  // Auth tab switching
  document.getElementById("tab-login-btn").addEventListener("click", () => toggleAuthTabs("login"));
  document.getElementById("tab-signup-btn").addEventListener("click", () => toggleAuthTabs("signup"));
  
  // Auth form submissions
  document.getElementById("login-form").addEventListener("submit", handleLogin);
  document.getElementById("signup-form").addEventListener("submit", handleSignup);
  document.getElementById("logout-btn").addEventListener("click", () => supabase.auth.signOut());
  
  // Sidebar navigation switching
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const tabName = link.getAttribute("data-tab");
      switchTab(tabName);
    });
  });

  // Action Buttons
  document.getElementById("save-profile-btn").addEventListener("click", saveUserProfile);
  document.getElementById("save-resume-btn").addEventListener("click", saveResume);
  document.getElementById("analyze-ats-btn").addEventListener("click", analyzeATSScore);
  document.getElementById("calculate-match-btn").addEventListener("click", evaluateJobMatch);
  document.getElementById("start-interview-btn").addEventListener("click", startMockInterview);
  document.getElementById("submit-answer-btn").addEventListener("click", submitInterviewAnswer);
  
  // Real-time resume inputs preview rendering
  const resumeFields = ["res-title", "res-template", "resume-edu-text", "resume-exp-text", "resume-proj-text"];
  resumeFields.forEach(id => {
    document.getElementById(id).addEventListener("input", renderResumePreview);
  });
}

function toggleAuthTabs(mode) {
  const loginForm = document.getElementById("login-form");
  const signupForm = document.getElementById("signup-form");
  const loginBtn = document.getElementById("tab-login-btn");
  const signupBtn = document.getElementById("tab-signup-btn");
  
  if (mode === "login") {
    loginForm.classList.remove("hidden");
    signupForm.classList.add("hidden");
    loginBtn.style.color = "var(--primary)";
    loginBtn.style.fontWeight = "700";
    signupBtn.style.color = "var(--text-muted)";
    signupBtn.style.fontWeight = "500";
  } else {
    loginForm.classList.add("hidden");
    signupForm.classList.remove("hidden");
    signupBtn.style.color = "var(--primary)";
    signupBtn.style.fontWeight = "700";
    loginBtn.style.color = "var(--text-muted)";
    loginBtn.style.fontWeight = "500";
  }
}

// ==========================================================================
// Authentication Logic
// ==========================================================================
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;
  
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    alert("Login failed: " + error.message);
  }
}

async function handleSignup(e) {
  e.preventDefault();
  const fullName = document.getElementById("signup-name").value;
  const email = document.getElementById("signup-email").value;
  const password = document.getElementById("signup-password").value;
  
  // Sign up user via Supabase
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName }
    }
  });
  
  if (error) {
    alert("Registration failed: " + error.message);
    return;
  }
  
  // Explicitly initialize profile table record for the user if signup was successful
  if (data.user) {
    try {
      const { error: profileError } = await supabase.table("profiles").insert({
        id: data.user.id,
        full_name: fullName,
        email: email,
        headline: "Professional Candidate",
        education: [],
        skills: [],
        experience: [],
        projects: []
      });
      if (profileError) console.error("Profile creation error: ", profileError);
    } catch (err) {
      console.error(err);
    }
    alert("Signup successful! Please check your email for confirmation (if enabled). Logging in...");
  }
}

// ==========================================================================
// Tab Navigation Controller
// ==========================================================================
function switchTab(tabId) {
  // Hide all tabs
  const tabs = document.querySelectorAll(".tab-content");
  tabs.forEach(tab => tab.classList.add("hidden"));
  
  // Show target tab
  const activeTab = document.getElementById(`tab-${tabId}`);
  if (activeTab) activeTab.classList.remove("hidden");
  
  // Mark link active in sidebar
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach(link => {
    if (link.getAttribute("data-tab") === tabId) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });
  
  // Update header text based on section
  const welcomeTitle = document.getElementById("welcome-title");
  const subText = document.getElementById("sub-header-text");
  
  switch(tabId) {
    case "dashboard":
      welcomeTitle.textContent = "Dashboard Workspace";
      subText.textContent = "Quick overview of your matching indexes and practice mock history.";
      loadDashboardStats();
      break;
    case "profile":
      welcomeTitle.textContent = "Professional Profile";
      subText.textContent = "Manage your global core attributes, experiences and technologies.";
      break;
    case "resumes":
      welcomeTitle.textContent = "AI Resume Builder";
      subText.textContent = "Create custom resumes, edit templates, and retrieve live ATS analysis scores.";
      renderResumePreview();
      break;
    case "matching":
      welcomeTitle.textContent = "Job Compatibility Analysis";
      subText.textContent = "Match CVs against specific job descriptions to run skill gaps metrics.";
      populateResumeSelectors();
      break;
    case "interview":
      welcomeTitle.textContent = "AI Interview Preparation";
      subText.textContent = "Engage in real-time technical & behavioral mock practice chats.";
      populateResumeSelectors();
      break;
  }
}

// ==========================================================================
// Tag Inputs Manager (Skills Tags Builder UI)
// ==========================================================================
function setupTagInputs() {
  setupTagInputHandler("prof-skills-input", "prof-skills-container", profileSkills, renderProfileSkills);
  setupTagInputHandler("resume-skills-input", "resume-skills-container", resumeSkills, () => {
    renderResumeSkills();
    renderResumePreview();
  });
  setupTagInputHandler("job-skills-input", "job-skills-container", jobSkills, renderJobSkills);
}

function setupTagInputHandler(inputId, containerId, skillsArray, renderCallback) {
  const input = document.getElementById(inputId);
  const container = document.getElementById(containerId);
  
  // Capture enter key
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const val = input.value.trim().replace(/,/g, "");
      if (val && !skillsArray.includes(val)) {
        skillsArray.push(val);
        renderCallback();
      }
      input.value = "";
    }
  });

  // Focus trigger
  container.addEventListener("click", () => input.focus());
}

function renderProfileSkills() {
  renderTagsUI("prof-skills-container", "prof-skills-input", profileSkills, (index) => {
    profileSkills.splice(index, 1);
    renderProfileSkills();
  });
}

function renderResumeSkills() {
  renderTagsUI("resume-skills-container", "resume-skills-input", resumeSkills, (index) => {
    resumeSkills.splice(index, 1);
    renderResumeSkills();
    renderResumePreview();
  });
}

function renderJobSkills() {
  renderTagsUI("job-skills-container", "job-skills-input", jobSkills, (index) => {
    jobSkills.splice(index, 1);
    renderJobSkills();
  });
}

function renderTagsUI(containerId, inputId, tagsList, deleteCallback) {
  const container = document.getElementById(containerId);
  const inputEl = document.getElementById(inputId);
  
  // Remove existing bubbles
  const existingBubbles = container.querySelectorAll(".tag-bubble");
  existingBubbles.forEach(b => b.remove());
  
  tagsList.forEach((tag, idx) => {
    const bubble = document.createElement("div");
    bubble.className = "tag-bubble";
    bubble.innerHTML = `${tag} <i class="fa-solid fa-xmark"></i>`;
    
    // Close click handler
    bubble.querySelector("i").addEventListener("click", (e) => {
      e.stopPropagation();
      deleteCallback(idx);
    });
    
    container.insertBefore(bubble, inputEl);
  });
}

// ==========================================================================
// 1. PROFESSIONAL PROFILE DATA STORAGE
// ==========================================================================
async function loadUserProfile() {
  if (!currentSession) return;
  const user_id = currentSession.user.id;
  
  try {
    const { data, error } = await supabase.table("profiles").select("*").eq("id", user_id).maybeSingle();
    if (error) throw error;
    
    if (data) {
      currentProfile = data;
      document.getElementById("prof-fullname").value = data.full_name || "";
      document.getElementById("prof-headline").value = data.headline || "";
      document.getElementById("prof-phone").value = data.phone || "";
      document.getElementById("prof-location").value = data.location || "";
      
      // Skills
      profileSkills = data.skills || [];
      renderProfileSkills();
      
      // Basic mock mapping for education/experience arrays
      if (data.education && data.education.length > 0) {
        document.getElementById("edu-degree").value = data.education[0].degree || "";
        document.getElementById("edu-school").value = data.education[0].school || "";
      }
      
      if (data.experience && data.experience.length > 0) {
        document.getElementById("exp-title").value = data.experience[0].title || "";
        document.getElementById("exp-company").value = data.experience[0].company || "";
      }
      
      updateProfileStrength();
    }
  } catch (err) {
    console.error("Failed to load user profile: ", err);
  }
}

async function saveUserProfile() {
  if (!currentSession) return;
  const user_id = currentSession.user.id;
  
  const fullName = document.getElementById("prof-fullname").value.trim();
  const headline = document.getElementById("prof-headline").value.trim();
  const phone = document.getElementById("prof-phone").value.trim();
  const location = document.getElementById("prof-location").value.trim();
  
  const eduDegree = document.getElementById("edu-degree").value.trim();
  const eduSchool = document.getElementById("edu-school").value.trim();
  
  const expTitle = document.getElementById("exp-title").value.trim();
  const expCompany = document.getElementById("exp-company").value.trim();

  // Validate
  if (!fullName) {
    alert("Full Name is required.");
    return;
  }

  // Construct structured data arrays
  const education = eduDegree || eduSchool ? [{ degree: eduDegree, school: eduSchool }] : [];
  const experience = expTitle || expCompany ? [{ title: expTitle, company: expCompany }] : [];

  const updatePayload = {
    full_name: fullName,
    headline,
    phone,
    location,
    skills: profileSkills,
    education,
    experience,
    projects: currentProfile?.projects || [],
    updated_at: new Date().toISOString()
  };

  try {
    const { error } = await supabase.table("profiles").update(updatePayload).eq("id", user_id);
    if (error) throw error;
    
    alert("Profile saved successfully!");
    await loadUserProfile();
    await loadDashboardStats();
  } catch (err) {
    alert("Failed to save profile: " + err.message);
  }
}

function updateProfileStrength() {
  let score = 0;
  if (currentProfile?.full_name) score += 20;
  if (currentProfile?.headline) score += 20;
  if (profileSkills && profileSkills.length > 0) score += 20;
  if (currentProfile?.education && currentProfile.education.length > 0) score += 20;
  if (currentProfile?.experience && currentProfile.experience.length > 0) score += 20;
  
  document.getElementById("profile-strength-pct").textContent = `${score}%`;
  document.getElementById("profile-strength-bar").style.width = `${score}%`;
}

// ==========================================================================
// 2. RESUME BUILDER & LIVE RENDER
// ==========================================================================
async function loadUserResumes() {
  if (!currentSession) return;
  
  try {
    const { data, error } = await supabase.table("resumes").select("*").eq("user_id", currentSession.user.id).order("updated_at", { ascending: false });
    if (error) throw error;
    
    userResumes = data || [];
    if (userResumes.length > 0) {
      populateResumeEditor(userResumes[0]);
    } else {
      // Setup empty resume editor defaults matching profile
      document.getElementById("res-title").value = "New Professional Resume";
      document.getElementById("resume-edu-text").value = currentProfile?.education?.[0] ? `${currentProfile.education[0].degree} at ${currentProfile.education[0].school}` : "";
      document.getElementById("resume-exp-text").value = currentProfile?.experience?.[0] ? `${currentProfile.experience[0].title} at ${currentProfile.experience[0].company}` : "";
      resumeSkills = [...profileSkills];
      renderResumeSkills();
      renderResumePreview();
    }
  } catch (err) {
    console.error("Failed to load resumes: ", err);
  }
}

function populateResumeEditor(resume) {
  document.getElementById("res-title").value = resume.title || "";
  document.getElementById("res-template").value = resume.template_used || "classic";
  
  const content = resume.content || {};
  document.getElementById("resume-edu-text").value = content.education_details || "";
  document.getElementById("resume-exp-text").value = content.experience_details || "";
  document.getElementById("resume-proj-text").value = content.project_details || "";
  
  resumeSkills = content.skills || [];
  renderResumeSkills();
  
  // Render ATS card if it exists
  const atsCard = document.getElementById("ats-score-card");
  if (resume.ats_score !== null && resume.ats_score !== undefined) {
    atsCard.classList.remove("hidden");
    document.getElementById("ats-score-badge").textContent = `Score: ${resume.ats_score}`;
  } else {
    atsCard.classList.add("hidden");
  }
  
  renderResumePreview();
}

function renderResumePreview() {
  const name = currentProfile?.full_name || "Your Name";
  const headline = document.getElementById("res-title").value || "Professional Headline";
  const contact = `${currentProfile?.email || "email@address.com"} | ${currentProfile?.phone || "+0000000"} | ${currentProfile?.location || "City, Country"}`;
  
  const eduText = document.getElementById("resume-edu-text").value.trim();
  const expText = document.getElementById("resume-exp-text").value.trim();
  const projText = document.getElementById("resume-proj-text").value.trim();
  
  // Bind simple headers
  document.getElementById("prev-name").textContent = name;
  document.getElementById("prev-headline").textContent = headline;
  document.getElementById("prev-contact").textContent = contact;
  
  // Bind skills
  const skillsCloud = document.getElementById("prev-skills-cloud");
  skillsCloud.innerHTML = "";
  if (resumeSkills.length > 0) {
    resumeSkills.forEach(s => {
      const el = document.createElement("span");
      el.className = "skill-tag";
      el.textContent = s;
      skillsCloud.appendChild(el);
    });
  } else {
    skillsCloud.innerHTML = "<p style='color:var(--text-disabled); font-style:italic;'>No skills added yet.</p>";
  }
  
  // Bind experience
  const expContainer = document.getElementById("prev-exp-list");
  expContainer.innerHTML = expText 
    ? `<div class="res-prev-item"><div class="res-prev-item-header"><span>Job History</span></div><p style="white-space: pre-line; margin-top: 0.25rem;">${expText}</p></div>` 
    : "<p style='color:var(--text-disabled); font-style:italic;'>No experience detailed.</p>";

  // Bind education
  const eduContainer = document.getElementById("prev-edu-list");
  eduContainer.innerHTML = eduText 
    ? `<div class="res-prev-item"><div class="res-prev-item-header"><span>Academic Qualifications</span></div><p style="white-space: pre-line; margin-top: 0.25rem;">${eduText}</p></div>` 
    : "<p style='color:var(--text-disabled); font-style:italic;'>No academic credentials specified.</p>";

  // Bind projects
  const projContainer = document.getElementById("prev-proj-list");
  projContainer.innerHTML = projText 
    ? `<div class="res-prev-item"><div class="res-prev-item-header"><span>Key Projects</span></div><p style="white-space: pre-line; margin-top: 0.25rem;">${projText}</p></div>` 
    : "<p style='color:var(--text-disabled); font-style:italic;'>No projects added.</p>";

  // Apply template-specific designs dynamically
  const canvas = document.getElementById("resume-canvas-preview");
  const template = document.getElementById("res-template").value;
  
  canvas.className = "resume-preview-canvas"; // Reset class names
  if (template === "modern") {
    canvas.style.fontFamily = "var(--font-body)";
    canvas.style.borderColor = "var(--primary)";
    canvas.style.borderTopWidth = "6px";
  } else if (template === "minimalist") {
    canvas.style.fontFamily = "var(--font-body)";
    canvas.style.padding = "2rem";
    canvas.style.border = "1px dashed var(--border-color)";
    canvas.style.boxShadow = "none";
  } else { // Classic
    canvas.style.fontFamily = "Georgia, serif";
    canvas.style.border = "1px solid #cbd5e1";
    canvas.style.boxShadow = "var(--shadow-lg)";
  }
}

async function saveResume() {
  if (!currentSession) return;
  
  const title = document.getElementById("res-title").value.trim();
  const template = document.getElementById("res-template").value;
  const eduText = document.getElementById("resume-edu-text").value.trim();
  const expText = document.getElementById("resume-exp-text").value.trim();
  const projText = document.getElementById("resume-proj-text").value.trim();

  if (!title) {
    alert("Please set a title for your resume.");
    return;
  }

  // Construct resume content JSON
  const contentPayload = {
    education_details: eduText,
    experience_details: expText,
    project_details: projText,
    skills: resumeSkills
  };

  const resumePayload = {
    title,
    template_used: template,
    content: contentPayload,
    status: "draft",
    updated_at: new Date().toISOString()
  };

  try {
    // If we have an existing resume, update it, else insert new one
    let response;
    if (userResumes.length > 0) {
      const activeId = userResumes[0].id;
      response = await supabase.table("resumes").update(resumePayload).eq("id", activeId).select();
    } else {
      resumePayload.user_id = currentSession.user.id;
      response = await supabase.table("resumes").insert(resumePayload).select();
    }
    
    if (response.error) throw response.error;
    
    alert("Resume saved successfully!");
    await loadUserResumes();
    await loadDashboardStats();
  } catch (err) {
    alert("Failed to save resume: " + err.message);
  }
}

async function analyzeATSScore() {
  if (userResumes.length === 0) {
    alert("Please save your resume first before running ATS analysis.");
    return;
  }
  
  const activeResumeId = userResumes[0].id;
  const btn = document.getElementById("analyze-ats-btn");
  btn.innerHTML = `<i class="fa-solid fa-arrows-spin fa-spin"></i> Analyzing...`;
  btn.disabled = true;

  try {
    const res = await fetch(`${API_BASE_URL}/api/resume/analyze`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ resume_id: activeResumeId })
    });
    
    if (!res.ok) throw new Error("FastAPI server analysis failed.");
    
    const analysis = await res.json();
    
    // Render Results
    document.getElementById("ats-score-card").classList.remove("hidden");
    document.getElementById("ats-score-badge").textContent = `Score: ${analysis.ats_score}`;
    
    const strengthsList = document.getElementById("ats-strengths-list");
    strengthsList.innerHTML = "";
    analysis.strengths.forEach(s => {
      const li = document.createElement("li");
      li.textContent = s;
      strengthsList.appendChild(li);
    });

    const feedbackList = document.getElementById("ats-feedback-list");
    feedbackList.innerHTML = "";
    analysis.critical_feedback.forEach(f => {
      const li = document.createElement("li");
      li.textContent = f;
      feedbackList.appendChild(li);
    });

    const suggestedSkills = document.getElementById("ats-suggested-skills");
    suggestedSkills.innerHTML = "";
    if (analysis.suggested_skills && analysis.suggested_skills.length > 0) {
      document.getElementById("ats-suggested-section").classList.remove("hidden");
      analysis.suggested_skills.forEach(s => {
        const el = document.createElement("span");
        el.className = "skill-tag";
        el.textContent = s;
        suggestedSkills.appendChild(el);
      });
    } else {
      document.getElementById("ats-suggested-section").classList.add("hidden");
    }

    // Refresh resumes locally
    await loadUserResumes();
  } catch (err) {
    alert("ATS scoring failed: Make sure your FastAPI backend is running! Details: " + err.message);
  } finally {
    btn.innerHTML = `<i class="fa-solid fa-arrows-spin"></i> Analyze ATS`;
    btn.disabled = false;
  }
}

// ==========================================================================
// 3. JOB-RESUME MATCHING METRICS
// ==========================================================================
function populateResumeSelectors() {
  const matchSelect = document.getElementById("match-resume-select");
  const intSelect = document.getElementById("int-resume-select");
  
  // Reset
  matchSelect.innerHTML = "";
  intSelect.innerHTML = `<option value="">-- No resume context (Generic questions) --</option>`;
  
  if (userResumes.length === 0) {
    matchSelect.innerHTML = `<option value="">-- Save a resume first --</option>`;
    return;
  }
  
  userResumes.forEach(r => {
    const opt = document.createElement("option");
    opt.value = r.id;
    opt.textContent = r.title;
    
    const optCopy = opt.cloneNode(true);
    matchSelect.appendChild(opt);
    intSelect.appendChild(optCopy);
  });
}

async function evaluateJobMatch() {
  const resumeId = document.getElementById("match-resume-select").value;
  const title = document.getElementById("job-title").value.trim();
  const company = document.getElementById("job-company").value.trim();
  const description = document.getElementById("job-desc").value.trim();
  
  if (!resumeId) {
    alert("Please select a resume for evaluation.");
    return;
  }
  if (!title || !company || !description) {
    alert("Job Title, Company and Description details are required.");
    return;
  }

  const btn = document.getElementById("calculate-match-btn");
  btn.innerHTML = `<i class="fa-solid fa-arrows-spin fa-spin"></i> Calculating Fit...`;
  btn.disabled = true;

  try {
    // 1. Save Job Description to Database
    const { data: jobData, error: jobError } = await supabase.table("job_descriptions").insert({
      user_id: currentSession.user.id,
      title,
      company,
      description,
      required_skills: jobSkills
    }).select();

    if (jobError) throw jobError;
    const jobDescriptionId = jobData[0].id;

    // 2. Call Match API
    const matchRes = await fetch(`${API_BASE_URL}/api/match`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        resume_id: resumeId,
        job_description_id: jobDescriptionId
      })
    });

    if (!matchRes.ok) throw new Error("Match calculations failed on API server.");
    const evaluation = await matchRes.json();

    // 3. Render Match Results UI
    document.getElementById("match-empty-state").classList.add("hidden");
    document.getElementById("match-results-content").classList.remove("hidden");
    
    // Set score percentage and adjust conic gradient score display
    const pct = evaluation.match_score;
    document.getElementById("match-percentage-val").textContent = `${pct}%`;
    document.getElementById("match-rating-ring").style.setProperty('--score-pct', pct);

    // Populate matched skills
    const matchedCloud = document.getElementById("match-matched-skills-cloud");
    matchedCloud.innerHTML = "";
    if (evaluation.matched_skills && evaluation.matched_skills.length > 0) {
      evaluation.matched_skills.forEach(s => {
        const span = document.createElement("span");
        span.className = "skill-tag matched";
        span.textContent = s;
        matchedCloud.appendChild(span);
      });
    } else {
      matchedCloud.innerHTML = `<span style="color:var(--text-disabled); font-style:italic;">No overlap skills detected.</span>`;
    }

    // Populate missing skills
    const missingCloud = document.getElementById("match-missing-skills-cloud");
    missingCloud.innerHTML = "";
    if (evaluation.missing_skills && evaluation.missing_skills.length > 0) {
      evaluation.missing_skills.forEach(s => {
        const span = document.createElement("span");
        span.className = "skill-tag missing";
        span.textContent = s;
        missingCloud.appendChild(span);
      });
    } else {
      missingCloud.innerHTML = `<span style="color:var(--success); font-weight:600; font-size:0.9rem;"><i class="fa-solid fa-circle-check"></i> Perfect match! No competency gaps found.</span>`;
    }

    // Recommendations text
    document.getElementById("match-rec-text").textContent = evaluation.recommendations;
    
    await loadDashboardStats();
  } catch (err) {
    alert("Matching evaluation failed. Details: " + err.message);
  } finally {
    btn.innerHTML = `<i class="fa-solid fa-arrows-spin"></i> Analyze Compatibility & Match`;
    btn.disabled = false;
  }
}

// ==========================================================================
// 4. MOCK INTERVIEW INTERFACE
// ==========================================================================
async function startMockInterview() {
  const resumeId = document.getElementById("int-resume-select").value;
  const role = document.getElementById("int-role").value.trim();
  const domain = document.getElementById("int-domain").value.trim();

  if (!role || !domain) {
    alert("Please fill in the target job role and domain specialization.");
    return;
  }

  const btn = document.getElementById("start-interview-btn");
  btn.innerHTML = `<i class="fa-solid fa-arrows-spin fa-spin"></i> Preparing Session...`;
  btn.disabled = true;

  try {
    const res = await fetch(`${API_BASE_URL}/api/interview/start`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        user_id: currentSession.user.id,
        resume_id: resumeId || null,
        job_role: role,
        domain: domain
      })
    });

    if (!res.ok) throw new Error("Failed to start session on FastAPI server.");
    const initData = await res.json();

    // Toggle panels
    document.getElementById("interview-setup-view").classList.add("hidden");
    document.getElementById("interview-active-view").classList.remove("hidden");
    document.getElementById("interview-completed-view").classList.add("hidden");
    
    // Set variables
    activeInterviewSessionId = initData.session_id;
    currentQuestionIndex = 0;
    currentQuestionObj = initData.current_question;
    
    // Update headers
    document.getElementById("interview-role-display").textContent = `Mock Session: ${role}`;
    document.getElementById("question-progress-label").textContent = `Question 1 of 5`;
    document.getElementById("interview-status-badge").className = "badge badge-warning";
    document.getElementById("interview-status-badge").textContent = "In Progress";
    
    // Reset Chat Window
    const chatWin = document.getElementById("interview-chat-window");
    chatWin.innerHTML = "";
    
    // Render first bot question
    appendChatBubble("ai", `Welcome! I'm your AI technical interviewer today. Let's start with this question:\n\n**${currentQuestionObj.question_text}**`);
  } catch (err) {
    alert("Failed to initialize mock interview: " + err.message);
  } finally {
    btn.innerHTML = `<i class="fa-solid fa-microphone"></i> Start Mock Interview Session`;
    btn.disabled = false;
  }
}

function appendChatBubble(sender, text) {
  const chatWin = document.getElementById("interview-chat-window");
  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${sender}`;
  bubble.innerHTML = text.replace(/\n/g, "<br>");
  
  chatWin.appendChild(bubble);
  chatWin.scrollTop = chatWin.scrollHeight;
}

async function submitInterviewAnswer() {
  const answerInput = document.getElementById("user-answer-input");
  const answer = answerInput.value.trim();
  
  if (!answer) {
    alert("Please write down an answer response before submitting.");
    return;
  }

  // Display user answer bubble immediately
  appendChatBubble("user", answer);
  answerInput.value = "";
  
  const btn = document.getElementById("submit-answer-btn");
  btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i>`;
  btn.disabled = true;

  try {
    const res = await fetch(`${API_BASE_URL}/api/interview/answer`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        session_id: activeInterviewSessionId,
        question_id: currentQuestionObj.id,
        user_answer: answer
      })
    });

    if (!res.ok) throw new Error("Grading call failed on FastAPI backend.");
    const data = await res.json();

    // Render Grading Feedback
    appendChatBubble("ai", `**AI Feedback Score: ${data.score || ""}**\n${data.feedback}`);

    if (data.completed) {
      // Wait shortly to transition screen
      setTimeout(() => {
        document.getElementById("interview-setup-view").classList.add("hidden");
        document.getElementById("interview-active-view").classList.add("hidden");
        document.getElementById("interview-completed-view").classList.remove("hidden");
        
        document.getElementById("completed-score-val").textContent = `${data.overall_score} / 100`;
        document.getElementById("completed-summary-feedback").innerHTML = `Awesome job finishing the interview session! Your overall practice performance scored <strong>${data.overall_score}%</strong>. You can review all details and history logs directly inside your personal dashboard dashboard.`;
      }, 3000);
    } else {
      // Prepare next question
      currentQuestionIndex++;
      currentQuestionObj = data.next_question;
      
      document.getElementById("question-progress-label").textContent = `Question ${currentQuestionIndex + 1} of 5`;
      
      // Post next question after a short delay
      setTimeout(() => {
        appendChatBubble("ai", `Here is your next question:\n\n**${currentQuestionObj.question_text}**`);
      }, 1500);
    }
  } catch (err) {
    alert("Failed to submit response: " + err.message);
  } finally {
    btn.innerHTML = `<i class="fa-solid fa-paper-plane"></i> Submit`;
    btn.disabled = false;
  }
}

function restartInterviewSetup() {
  document.getElementById("interview-setup-view").classList.remove("hidden");
  document.getElementById("interview-active-view").classList.add("hidden");
  document.getElementById("interview-completed-view").classList.add("hidden");
  
  document.getElementById("user-answer-input").value = "";
  document.getElementById("int-role").value = "";
  document.getElementById("int-domain").value = "";
}

// ==========================================================================
// 5. METRICS & COUNTS DYNAMIC LOAD
// ==========================================================================
async function loadDashboardStats() {
  if (!currentSession) return;
  const user_id = currentSession.user.id;
  
  try {
    // 1. Resumes Count
    const { count: resCount, error: resErr } = await supabase
      .table("resumes")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user_id);
    if (!resErr) document.getElementById("stat-resumes-count").textContent = resCount || 0;

    // 2. Matches Count
    const { count: matchCount, error: matchErr } = await supabase
      .table("job_matches")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user_id);
    if (!matchErr) document.getElementById("stat-matches-count").textContent = matchCount || 0;

    // 3. Interviews Count
    const { count: intCount, error: intErr } = await supabase
      .table("interview_sessions")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user_id);
    if (!intErr) document.getElementById("stat-interviews-count").textContent = intCount || 0;

  } catch (err) {
    console.error("Dashboard statistics retrieval failed: ", err);
  }
}
