const scrollButtons = document.querySelectorAll("[data-scroll]");
const explanationOutput = document.getElementById("explanation-output");
const keyPoints = document.getElementById("key-points");
const codeOutput = document.getElementById("code-output");
const summaryOutput = document.getElementById("summary-output");
const questionOutput = document.getElementById("question-output");
const evaluationOutput = document.getElementById("evaluation-output");
const saveOutput = document.getElementById("save-output");
const voiceStatus = document.getElementById("voice-status");
const speechStatus = document.getElementById("speech-status");

let latestSpeechText = "";
let currentQuestionId = null;

scrollButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const target = document.querySelector(button.dataset.scroll);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  });
});

async function postJSON(url, payload) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.error || "Request failed";
    throw new Error(message);
  }
  return data;
}

function setOutput(element, text) {
  if (!element) return;
  element.innerHTML = `<p>${text}</p>`;
  latestSpeechText = text;
}

function setPills(items) {
  if (!keyPoints) return;
  keyPoints.innerHTML = "";
  items.forEach((item) => {
    const pill = document.createElement("span");
    pill.textContent = item;
    keyPoints.appendChild(pill);
  });
}

function updateCode(text) {
  if (!codeOutput) return;
  codeOutput.textContent = text;
  latestSpeechText = text;
}

function speakText(text) {
  if (!window.speechSynthesis || !speechStatus) {
    if (speechStatus) {
      speechStatus.textContent = "Speech synthesis is not supported.";
    }
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.onstart = () => (speechStatus.textContent = "Speaking...");
  utterance.onend = () => (speechStatus.textContent = "Speech complete.");
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

const explainBtn = document.getElementById("explain-btn");
const codeBtn = document.getElementById("code-btn");
const summaryBtn = document.getElementById("summary-btn");
const questionBtn = document.getElementById("question-btn");
const evaluateBtn = document.getElementById("evaluate-btn");
const saveLessonBtn = document.getElementById("save-lesson");
const speakCodeBtn = document.getElementById("speak-code");
const speakLatestBtn = document.getElementById("speak-latest");
const copyCodeBtn = document.getElementById("copy-code");

if (explainBtn) {
  explainBtn.addEventListener("click", async () => {
    const topic = document.getElementById("topic").value.trim();
    const level = document.getElementById("level").value;
    if (!topic) {
      setOutput(explanationOutput, "Please enter a topic to explain.");
      return;
    }
    setOutput(explanationOutput, "Generating adaptive explanation...");
    try {
      const data = await postJSON("/api/explain", { topic, level });
      setOutput(explanationOutput, data.explanation);
      setPills(data.key_points || []);
    } catch (error) {
      setOutput(explanationOutput, error.message);
    }
  });
}

if (summaryBtn) {
  summaryBtn.addEventListener("click", async () => {
    const topic = document.getElementById("topic").value.trim();
    const level = document.getElementById("level").value;
    const summary = document.getElementById("summary").value.trim();
    if (!topic || !summary) {
      setOutput(summaryOutput, "Add a topic and your summary first.");
      return;
    }
    setOutput(summaryOutput, "Checking for confusion signals...");
    try {
      const data = await postJSON("/api/confusion_check", {
        topic,
        summary,
        level,
      });
      let message = `${data.feedback} (Score: ${data.score})`;
      if (data.simplified_explanation) {
        message += `<br /><br /><strong>${data.simplified_explanation}</strong>`;
      }
      message += `<br /><br />Next step: ${data.next_steps}`;
      summaryOutput.innerHTML = message;
      latestSpeechText = summaryOutput.textContent;
    } catch (error) {
      setOutput(summaryOutput, error.message);
    }
  });
}

if (saveLessonBtn) {
  saveLessonBtn.addEventListener("click", async () => {
    const topic = document.getElementById("topic").value.trim();
    const summary = explanationOutput.textContent.trim();
    if (!topic || !summary) {
      setOutput(saveOutput, "Generate an explanation before saving.");
      return;
    }
    setOutput(saveOutput, "Saving lesson...");
    try {
      await postJSON("/api/bookmarks", { topic, summary });
      setOutput(saveOutput, "Lesson saved to your account.");
    } catch (error) {
      setOutput(saveOutput, error.message);
    }
  });
}

if (codeBtn) {
  codeBtn.addEventListener("click", async () => {
    const prompt = document.getElementById("prompt").value.trim();
    const language = document.getElementById("language").value;
    if (!prompt) {
      updateCode("// Please describe the problem first.");
      return;
    }
    updateCode("// Generating code...");
    try {
      const data = await postJSON("/api/generate_code", { prompt, language });
      updateCode(data.code);
    } catch (error) {
      updateCode(`// ${error.message}`);
    }
  });
}

if (questionBtn) {
  questionBtn.addEventListener("click", async () => {
    const difficulty = document.getElementById("difficulty").value;
    questionOutput.innerHTML = "<p>Fetching interview question...</p>";
    try {
      const data = await postJSON("/api/interview/question", { difficulty });
      currentQuestionId = data.id;
      questionOutput.innerHTML = `<p>${data.question}</p><p class="hint">Difficulty: ${data.difficulty}</p>`;
    } catch (error) {
      setOutput(questionOutput, error.message);
    }
  });
}

if (evaluateBtn) {
  evaluateBtn.addEventListener("click", async () => {
    const answer = document.getElementById("answer").value.trim();
    if (!currentQuestionId) {
      setOutput(evaluationOutput, "Please fetch a question first.");
      return;
    }
    if (!answer) {
      setOutput(evaluationOutput, "Please write an answer before evaluating.");
      return;
    }
    setOutput(evaluationOutput, "Evaluating answer...");
    try {
      const data = await postJSON("/api/interview/evaluate", {
        question_id: currentQuestionId,
        answer,
      });
      const feedback = `Score: ${data.score}. ${data.feedback}<br /><br />Missing concepts: ${data.missing_keywords.join(", ") || "None"}.`;
      evaluationOutput.innerHTML = feedback;
      latestSpeechText = evaluationOutput.textContent;
    } catch (error) {
      setOutput(evaluationOutput, error.message);
    }
  });
}

if (speakCodeBtn) {
  speakCodeBtn.addEventListener("click", () => {
    const text = codeOutput.textContent.trim();
    if (text) {
      speakText(text);
    }
  });
}

if (speakLatestBtn) {
  speakLatestBtn.addEventListener("click", () => {
    if (latestSpeechText) {
      speakText(latestSpeechText);
    }
  });
}

if (copyCodeBtn) {
  copyCodeBtn.addEventListener("click", async () => {
    const text = codeOutput.textContent;
    try {
      await navigator.clipboard.writeText(text);
      copyCodeBtn.textContent = "Copied!";
      setTimeout(() => (copyCodeBtn.textContent = "Copy Code"), 1200);
    } catch (error) {
      copyCodeBtn.textContent = "Copy Failed";
      setTimeout(() => (copyCodeBtn.textContent = "Copy Code"), 1200);
    }
  });
}

function createSpeechRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    if (voiceStatus) {
      voiceStatus.textContent = "Speech recognition is not supported.";
    }
    return null;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  return recognition;
}

const recognition = createSpeechRecognition();

function startVoiceInput(targetId) {
  if (!recognition) {
    return;
  }
  recognition.start();
  if (voiceStatus) {
    voiceStatus.textContent = "Listening...";
  }
  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    const target = document.getElementById(targetId);
    if (target) {
      target.value = transcript;
    }
    if (voiceStatus) {
      voiceStatus.textContent = `Captured: ${transcript}`;
    }
  };
  recognition.onerror = () => {
    if (voiceStatus) {
      voiceStatus.textContent = "Microphone error. Check permissions.";
    }
  };
  recognition.onend = () => {
    if (voiceStatus && voiceStatus.textContent === "Listening...") {
      voiceStatus.textContent = "Microphone idle.";
    }
  };
}

const voiceTopicBtn = document.getElementById("voice-topic");
const voicePromptBtn = document.getElementById("voice-prompt");

if (voiceTopicBtn) {
  voiceTopicBtn.addEventListener("click", () => startVoiceInput("topic"));
}
if (voicePromptBtn) {
  voicePromptBtn.addEventListener("click", () => startVoiceInput("prompt"));
}
