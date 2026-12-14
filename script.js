
// ======================================
// BEST PATH - MAIN JAVASCRIPT
// ======================================

// Helper functions
function getSavedData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Career database
const careerDatabase = {
  "Software Developer": {
    skills: ["Coding", "Technology", "Problem Solving", "Communication"],
    interest: "Building technology",
    description: "Build websites, applications and software."
  },
  "UI/UX Designer": {
    skills: ["Designing", "Writing", "Communication", "Research"],
    interest: "Creative work",
    description: "Design attractive and user-friendly digital products."
  },
  "Data Analyst": {
    skills: ["Research", "Problem Solving", "Technology", "Communication"],
    interest: "Solving complex problems",
    description: "Analyze data and discover useful insights."
  },
  "Digital Marketing Specialist": {
    skills: ["Writing", "Communication", "Research", "Designing"],
    interest: "Creative work",
    description: "Create campaigns and grow brands online."
  },
  "Business Analyst": {
    skills: ["Research", "Communication", "Problem Solving", "Technology"],
    interest: "Solving complex problems",
    description: "Understand business needs and improve processes."
  },
  "Project Manager": {
    skills: ["Leadership", "Communication", "Problem Solving", "Research"],
    interest: "Helping and leading people",
    description: "Plan projects and coordinate teams."
  }
};

function getSkillDNA() {
  return getSavedData("bestPathSkillDNA", null);
}

function calculateCareerMatch(career, skills, interest) {
  const required = careerDatabase[career].skills;

  const matchingSkills = required.filter(skill =>
    skills.includes(skill)
  );

  const skillScore = (matchingSkills.length / required.length) * 80;
  const interestScore =
    careerDatabase[career].interest === interest ? 20 : 0;

  return Math.round(skillScore + interestScore);
}

// ======================================
// 1. STUDENT PROFILE
// ======================================

const profileForm = document.getElementById("profileForm");

const savedProfile = getSavedData("bestPathProfile", null);

if (savedProfile) {
  document.getElementById("studentName").value = savedProfile.name || "";
  document.getElementById("education").value = savedProfile.education || "";
  document.getElementById("field").value = savedProfile.field || "";
  document.getElementById("interest").value = savedProfile.interest || "";

  document.getElementById("welcomeTitle").textContent =
    "Welcome, " + savedProfile.name + "!";
}

profileForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const profile = {
    name: document.getElementById("studentName").value.trim(),
    education: document.getElementById("education").value,
    field: document.getElementById("field").value.trim(),
    interest: document.getElementById("interest").value
  };

  saveData("bestPathProfile", profile);

  document.getElementById("welcomeTitle").textContent =
    "Welcome, " + profile.name + "!";

  document.getElementById("profileMessage").textContent =
    "Your profile has been saved successfully!";
});

// ======================================
// 2. SKILL DNA ASSESSMENT
// ======================================

const skillDNAForm = document.getElementById("skillDNAForm");

function displaySkillDNA(dna) {
  const result = document.getElementById("skillResult");
  const scoresContainer = document.getElementById("skillScores");

  result.hidden = false;

  document.getElementById("skillSummary").textContent =
    "Your selected strengths: " + dna.skills.join(", ");

  scoresContainer.replaceChildren();

  Object.entries(dna.scores).forEach(([category, score]) => {
    const row = document.createElement("div");
    row.className = "score-row";

    const label = document.createElement("div");
    label.className = "score-label";

    const categoryName = document.createElement("span");
    categoryName.textContent = category;

    const percentage = document.createElement("span");
    percentage.textContent = score + "%";

    label.append(categoryName, percentage);

    const track = document.createElement("div");
    track.className = "score-track";

    const fill = document.createElement("div");
    fill.className = "score-fill";
    fill.style.width = score + "%";

    track.appendChild(fill);
    row.append(label, track);
    scoresContainer.appendChild(row);
  });

  document.getElementById("skillSuggestion").textContent =
    "Interest: " + dna.interest +
    " | Confidence: " + dna.confidence +
    ". Keep developing your skills through practical projects.";
}

skillDNAForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const selected = document.querySelectorAll(
    'input[name="skills"]:checked'
  );

  if (selected.length < 2) {
    alert("Please select at least two skills.");
    return;
  }

  const skills = Array.from(selected).map(item => item.value);

  const categories = {
    Technical: 0,
    Creative: 0,
    Analytical: 0,
    Communication: 0
  };

  selected.forEach(item => {
    categories[item.dataset.category]++;
  });

  const scores = {};

  Object.keys(categories).forEach(category => {
    scores[category] = Math.round(
      categories[category] / 2 * 100
    );
  });

  const dna = {
    skills,
    interest: document.getElementById("skillInterest").value,
    confidence: document.getElementById("skillConfidence").value,
    scores
  };

  saveData("bestPathSkillDNA", dna);
  displaySkillDNA(dna);
});

const existingDNA = getSkillDNA();

if (existingDNA) {
  existingDNA.skills.forEach(skill => {
    const checkbox = document.querySelector(
      `input[name="skills"][value="${skill}"]`
    );

    if (checkbox) checkbox.checked = true;
  });

  document.getElementById("skillInterest").value =
    existingDNA.interest || "";

  document.getElementById("skillConfidence").value =
    existingDNA.confidence || "";

  displaySkillDNA(existingDNA);
}

// ======================================
// 3. CAREER EXPLORER
// ======================================

document.getElementById("findCareers").addEventListener("click", function () {
  const dna = getSkillDNA();
  const results = document.getElementById("careerResults");

  results.replaceChildren();

  if (!dna) {
    results.textContent =
      "Please complete your Skill DNA assessment first.";
    return;
  }

  const recommendations = Object.keys(careerDatabase).map(career => ({
    name: career,
    ...careerDatabase[career],
    score: calculateCareerMatch(career, dna.skills, dna.interest)
  }));

  recommendations.sort((a, b) => b.score - a.score);

  recommendations.slice(0, 4).forEach(career => {
    const card = document.createElement("article");
    card.className = "career-card";

    const title = document.createElement("h3");
    title.textContent = career.name;

    const description = document.createElement("p");
    description.textContent = career.description;

    const skills = document.createElement("p");
    skills.textContent =
      "Relevant skills: " + career.skills.join(", ");

    const score = document.createElement("div");
    score.className = "match-score";
    score.textContent = "Profile match: " + career.score + "%";

    card.append(title, description, skills, score);
    results.appendChild(card);
  });
});

// ======================================
// 4. SKILL GAP DETECTOR
// ======================================

document.getElementById("analyzeGap").addEventListener("click", function () {
  const career = document.getElementById("targetCareer").value;
  const output = document.getElementById("gapResults");

  output.replaceChildren();
  output.hidden = false;

  if (!career) {
    output.textContent = "Please select a target career.";
    return;
  }

  const dna = getSkillDNA();

  if (!dna) {
    output.textContent =
      "Please complete your Skill DNA assessment first.";
    return;
  }

  const required = careerDatabase[career].skills;

  const available = required.filter(skill =>
    dna.skills.includes(skill)
  );

  const missing = required.filter(skill =>
    !dna.skills.includes(skill)
  );

  const match = Math.round(
    available.length / required.length * 100
  );

  const heading = document.createElement("h3");
  heading.textContent = career + " – Your Skill Analysis";

  const score = document.createElement("p");
  score.textContent = "Current skill match: " + match + "%";

  const haveHeading = document.createElement("p");
  haveHeading.className = "gap-status";
  haveHeading.textContent = "✓ Skills you already have:";

  const haveList = document.createElement("ul");

  (available.length ? available : ["No matching skills selected yet."])
    .forEach(skill => {
      const li = document.createElement("li");
      li.textContent = skill;
      haveList.appendChild(li);
    });

  const missingHeading = document.createElement("p");
  missingHeading.className = "gap-status";
  missingHeading.textContent = "＋ Skills to develop:";

  const missingList = document.createElement("ul");

  (missing.length ? missing : ["All listed skills are covered!"])
    .forEach(skill => {
      const li = document.createElement("li");
      li.textContent = skill;
      missingList.appendChild(li);
    });

  output.append(
    heading,
    score,
    haveHeading,
    haveList,
    missingHeading,
    missingList
  );

  saveData("bestPathTargetCareer", career);
});

// ======================================
// 5. WHAT-IF CAREER SIMULATOR
// ======================================

document.getElementById("runSimulation").addEventListener("click", function () {
  const career = document.getElementById("simCareer").value;
  const newSkill = document.getElementById("simSkill").value;
  const output = document.getElementById("simulationResults");

  output.replaceChildren();
  output.hidden = false;

  if (!career || !newSkill) {
    output.textContent = "Please select a career and a skill.";
    return;
  }

  const dna = getSkillDNA();

  if (!dna) {
    output.textContent =
      "Complete your Skill DNA assessment before running a simulation.";
    return;
  }

  const before = calculateCareerMatch(
    career,
    dna.skills,
    dna.interest
  );

  const simulatedSkills = [...new Set([...dna.skills, newSkill])];

  const after = calculateCareerMatch(
    career,
    simulatedSkills,
    dna.interest
  );

  const heading = document.createElement("h3");
  heading.textContent = "Your Career Simulation";

  const careerText = document.createElement("p");
  careerText.textContent = "Career: " + career;

  const beforeText = document.createElement("p");
  beforeText.textContent = "Current profile match: " + before + "%";

  const afterText = document.createElement("p");
  afterText.textContent = "Simulated profile match: " + after + "%";

  const skillText = document.createElement("p");
  skillText.textContent = "Additional skill: " + newSkill;

  const difference = document.createElement("p");
  difference.textContent =
    "Simulated change: " + (after - before) + " percentage points.";

  const note = document.createElement("p");
  note.textContent =
    "This is a hypothetical skill-match calculation, not a prediction of actual job success.";

  output.append(
    heading,
    careerText,
    beforeText,
    afterText,
    skillText,
    difference,
    note
  );
});

// ======================================
// 6. SEVEN-DAY SKILL CHALLENGE
// ======================================

const challengeTasks = [
  {
    title: "Day 1 – Explore",
    task: "Research your target career and understand what professionals do."
  },
  {
    title: "Day 2 – Learn",
    task: "Watch a beginner tutorial related to one skill."
  },
  {
    title: "Day 3 – Practice",
    task: "Spend 30 minutes practising that skill."
  },
  {
    title: "Day 4 – Create",
    task: "Build a small activity or exercise using your new skill."
  },
  {
    title: "Day 5 – Improve",
    task: "Identify mistakes and improve your work."
  },
  {
    title: "Day 6 – Apply",
    task: "Use your new skill in a mini-project."
  },
  {
    title: "Day 7 – Reflect",
    task: "Review your progress and add your work to your Skill Passport."
  }
];

const challengeContainer = document.getElementById("challengeTasks");

let completedDays = getSavedData("bestPathChallenge", []);

function renderChallenge() {
  challengeContainer.replaceChildren();

  challengeTasks.forEach((day, index) => {
    const label = document.createElement("label");
    label.className = "challenge-day";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = completedDays.includes(index);

    checkbox.addEventListener("change", function () {
      if (checkbox.checked) {
        if (!completedDays.includes(index)) {
          completedDays.push(index);
        }
      } else {
        completedDays = completedDays.filter(item => item !== index);
      }

      saveData("bestPathChallenge", completedDays);
      renderChallenge();
    });

    const content = document.createElement("div");

    const title = document.createElement("strong");
    title.textContent = day.title;

    const description = document.createElement("p");
    description.textContent = day.task;

    content.append(title, description);
    label.append(checkbox, content);

    challengeContainer.appendChild(label);
  });

  const count = completedDays.length;
  const percentage = Math.round(count / 7 * 100);

  document.getElementById("challengeCount").textContent =
    count + " of 7 days completed";

  document.getElementById("challengeBar").style.width =
    percentage + "%";

  document.getElementById("challengeMessage").textContent =
    count === 7
      ? "Congratulations! You completed your 7-Day Challenge!"
      : "Keep going! Every small step counts.";
}

renderChallenge();

// ======================================
// 7. SKILL PASSPORT
// ======================================

const passportForm = document.getElementById("passportForm");
const passportEntries = document.getElementById("passportEntries");

let passportData = getSavedData("bestPathPassport", []);

function renderPassport() {
  passportEntries.replaceChildren();

  if (passportData.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-passport";
    empty.textContent =
      "No achievements added yet. Add your first one!";

    passportEntries.appendChild(empty);
    return;
  }

  passportData.forEach(function (item, index) {
    const card = document.createElement("article");
    card.className = "passport-entry";

    const title = document.createElement("h4");
    title.textContent = item.name;

    const type = document.createElement("p");
    type.textContent = "Category: " + item.type;

    const skills = document.createElement("p");
    skills.textContent = "Skills: " + item.skills;

    const description = document.createElement("p");
    description.textContent = item.description;

    card.append(title, type, skills, description);

    if (item.link) {
      const link = document.createElement("a");
      link.href = item.link;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "View Project / Certificate";
      card.appendChild(link);
    }

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "Remove";

    removeButton.addEventListener("click", function () {
      passportData.splice(index, 1);
      saveData("bestPathPassport", passportData);
      renderPassport();
    });

    card.appendChild(removeButton);
    passportEntries.appendChild(card);
  });
}

passportForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const entry = {
    name: document.getElementById("projectName").value.trim(),
    type: document.getElementById("projectType").value,
    skills: document.getElementById("projectSkills").value.trim(),
    description: document.getElementById("projectDescription").value.trim(),
    link: document.getElementById("projectLink").value.trim()
  };

  passportData.push(entry);

  saveData("bestPathPassport", passportData);

  passportForm.reset();
  renderPassport();
});

renderPassport();

// ======================================
// 8. AI CAREER MENTOR - PROTOTYPE CHATBOT
// ======================================

const mentorInput = document.getElementById("mentorInput");
const sendMentor = document.getElementById("sendMentor");
const chatMessages = document.getElementById("chatMessages");

function addMessage(message, sender) {
  const bubble = document.createElement("div");

  bubble.className =
    "chat-bubble " +
    (sender === "user" ? "user-message" : "bot-message");

  bubble.textContent = message;
  chatMessages.appendChild(bubble);

  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getMentorResponse(question) {
  const text = question.toLowerCase();
  const dna = getSkillDNA();

  if (
    text.includes("developer") ||
    text.includes("coding") ||
    text.includes("programming")
  ) {
    return "To become a software developer:\n\n1. Learn HTML, CSS and JavaScript.\n2. Understand programming fundamentals.\n3. Practise Python.\n4. Build small projects.\n5. Create a portfolio on GitHub.\n\nStart small and improve consistently!";
  }

  if (
    text.includes("skill") ||
    text.includes("learn") ||
    text.includes("improve")
  ) {
    if (dna) {
      return "Your selected skills are: " +
        dna.skills.join(", ") +
        ".\n\nTry improving these skills through practical projects. You can also use the Skill Gap Detector to find areas to develop.";
    }

    return "Start with communication, problem-solving, digital literacy and basic technical skills. Complete your Skill DNA assessment for more relevant guidance!";
  }

  if (
    text.includes("project") ||
    text.includes("portfolio")
  ) {
    return "Here are beginner-friendly project ideas:\n\n1. Personal portfolio website.\n2. Student management system.\n3. Smart waste management platform.\n4. AI study assistant.\n5. Expense tracker.\n\nAdd your completed projects to your Best Path Skill Passport!";
  }

  if (
    text.includes("career") ||
    text.includes("job") ||
    text.includes("future")
  ) {
    return "Choosing a career depends on your interests, strengths and goals.\n\nExplore the Career Explorer and Skill Gap Detector. They can help you understand possible career directions and skills to develop.";
  }

  if (
    text.includes("resume") ||
    text.includes("cv")
  ) {
    return "A good resume should include:\n\n1. Contact information.\n2. Education.\n3. Technical and soft skills.\n4. Projects and achievements.\n5. Internships or experience.\n\nKeep it clear, honest and relevant to the job.";
  }

  if (text.includes("interview")) {
    return "Prepare for interviews by:\n\n1. Learning subject fundamentals.\n2. Practising common questions.\n3. Explaining your projects clearly.\n4. Improving communication.\n5. Taking mock interviews.";
  }

  return "That's a good question!\n\nStart by exploring your interests, identifying the skills you need and practising through small projects.\n\nYou can also explore the Skill DNA, Career Explorer and Skill Gap Detector sections of Best Path.";
}

function sendMessage() {
  const question = mentorInput.value.trim();

  if (!question) return;

  addMessage(question, "user");
  mentorInput.value = "";

  const response = getMentorResponse(question);

  addMessage(response, "bot");
}

sendMentor.addEventListener("click", sendMessage);

mentorInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    sendMessage();
  }
});

document.querySelectorAll(".suggestion").forEach(function (button) {
  button.addEventListener("click", function () {
    mentorInput.value = button.textContent;
    sendMessage();
  });
});

// ======================================
// 9. SIDEBAR ACTIVE LINK
// ======================================

document.querySelectorAll(".sidebar nav a").forEach(function (link) {
  link.addEventListener("click", function () {
    document.querySelectorAll(".sidebar nav a").forEach(item => {
      item.classList.remove("active");
    });

    link.classList.add("active");
  });
});

console.log("Best Path frontend loaded successfully!");

// Connect Best Path frontend to Python backend
async function checkBackendConnection() {
    try {
        const response = await fetch("/api/health");
        const data = await response.json();

        console.log("Backend connected:", data.message);
    } catch (error) {
        console.error("Backend connection failed:", error);
    }
}

checkBackendConnection();


// BEST PATH - AUTOMATIC BACKGROUND DATA SYNC

const bestPathStorageKeys = [
    "bestPathProfile",
    "bestPathSkillDNA",
    "bestPathTargetCareer",
    "bestPathChallenge",
    "bestPathPassport"
];

let bestPathSyncQueue = Promise.resolve();

function syncBestPathData() {
    const data = {};

    bestPathStorageKeys.forEach(key => {
        const value = localStorage.getItem(key);

        if (value !== null) {
            try {
                data[key] = JSON.parse(value);
            } catch {
                data[key] = value;
            }
        }
    });

    bestPathSyncQueue = bestPathSyncQueue
        .then(() => fetch("/api/sync", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        }))
        .then(response => {
            if (!response.ok) {
                throw new Error("Sync failed");
            }
            console.log("Best Path data synchronized.");
        })
        .catch(error => {
            console.error("Background sync error:", error);
        });
}

// Detect changes to Best Path localStorage data
const originalSetItem = Storage.prototype.setItem;
const originalRemoveItem = Storage.prototype.removeItem;
const originalClear = Storage.prototype.clear;

Storage.prototype.setItem = function(key, value) {
    originalSetItem.call(this, key, value);

    if (
        this === localStorage &&
        bestPathStorageKeys.includes(key)
    ) {
        syncBestPathData();
    }
};

Storage.prototype.removeItem = function(key) {
    originalRemoveItem.call(this, key);

    if (
        this === localStorage &&
        bestPathStorageKeys.includes(key)
    ) {
        syncBestPathData();
    }
};

Storage.prototype.clear = function() {
    originalClear.call(this);

    if (this === localStorage) {
        syncBestPathData();
    }
};

// Sync existing data when the application opens
syncBestPathData();

