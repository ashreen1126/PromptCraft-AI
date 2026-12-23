
/* =========================================
   PROMPTCRAFT AI 2.0
   Interactive Prompt Generator
========================================= */

const promptForm = document.getElementById("promptForm");

const resultSection = document.getElementById("resultSection");
const generatedPrompt = document.getElementById("generatedPrompt");

const copyBtn = document.getElementById("copyBtn");
const clearBtn = document.getElementById("clearBtn");
const aiBtn = document.getElementById("aiBtn");
const downloadBtn = document.getElementById("downloadBtn");

const aiResult = document.getElementById("aiResult");
const responseText = document.getElementById("responseText");

let currentPrompt = "";
let currentResponse = "";


/* =========================================
   COLLECT FORM DATA
========================================= */

function getFormData() {

    return {
        task: document.getElementById("task").value.trim(),
        role: document.getElementById("role").value.trim(),
        context: document.getElementById("context").value.trim(),
        constraints: document.getElementById("constraints").value.trim(),
        outputFormat: document.getElementById("outputFormat").value.trim(),
        example: document.getElementById("example").value.trim()
    };

}


/* =========================================
   CREATE STRUCTURED PROMPT
========================================= */

function createPrompt(data) {

    return `
TASK:
${data.task}

ROLE:
${data.role}

CONTEXT:
${data.context}

CONSTRAINTS:
${data.constraints}

OUTPUT FORMAT:
${data.outputFormat}

EXAMPLE:
${data.example}

INSTRUCTION:
Act according to the assigned role.
Complete the task using the given context.
Respect all constraints.
Follow the requested output format.
Use the example as a guide when appropriate.
Provide a clear, relevant and helpful response.
`;

}


/* =========================================
   GENERATE PROMPT
========================================= */

promptForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const data = getFormData();

    const emptyFields = Object.values(data).filter(value => !value);

    if (emptyFields.length > 0) {

        alert("Please complete all six prompt components.");

        return;

    }

    currentPrompt = createPrompt(data);

    currentResponse = "";

    generatedPrompt.textContent = currentPrompt;

    resultSection.hidden = false;

    aiResult.hidden = true;

    resultSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});


/* =========================================
   CLEAR ALL INPUTS
========================================= */

clearBtn.addEventListener("click", function() {

    const confirmClear = confirm(
        "Are you sure you want to clear all six components?"
    );

    if (!confirmClear) return;

    promptForm.reset();

    currentPrompt = "";
    currentResponse = "";

    resultSection.hidden = true;

    aiResult.hidden = true;

    aiBtn.disabled = false;

    aiBtn.innerHTML = "✦ Generate AI Response <span>→</span>";

});


/* =========================================
   COPY PROMPT
========================================= */

copyBtn.addEventListener("click", async function() {

    if (!currentPrompt) {

        alert("Please generate a prompt first.");

        return;

    }

    try {

        await navigator.clipboard.writeText(currentPrompt);

        copyBtn.textContent = "✓ Copied Successfully!";

        setTimeout(() => {

            copyBtn.textContent = "⧉ Copy Prompt";

        }, 2000);

    } catch (error) {

        alert("Unable to copy. Please copy the text manually.");

    }

});


/* =========================================
   GENERATE AI RESPONSE
========================================= */

aiBtn.addEventListener("click", async function() {

    if (!currentPrompt) {

        alert("Please generate a prompt first.");

        return;

    }

    aiBtn.disabled = true;

    aiBtn.innerHTML = "✦ Generating Response...";

    aiResult.hidden = false;

    responseText.textContent =
        "Connecting to Gemini AI...\n\nYour response is being generated. Please wait.";

    aiResult.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    try {

        const response = await fetch("/api/generate", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                prompt: currentPrompt
            })

        });

        const result = await response.json();

        if (!response.ok) {

            throw new Error(
                result.error || "Gemini AI could not generate a response."
            );

        }

        if (!result.answer) {

            throw new Error("AI returned an empty response.");

        }

        currentResponse = result.answer;

        responseText.textContent = currentResponse;

        console.log("PromptCraft AI: Response generated successfully.");

    } catch (error) {

        currentResponse = "";

        responseText.textContent =
            "AI GENERATION ERROR\n\n" +
            error.message +
            "\n\nPlease check your server and Gemini API configuration.";

        console.error("PromptCraft AI Error:", error);

    } finally {

        aiBtn.disabled = false;

        aiBtn.innerHTML = "✦ Generate AI Response <span>→</span>";

    }

});


/* =========================================
   DOWNLOAD RESULT
========================================= */

downloadBtn.addEventListener("click", function() {

    if (!currentPrompt) {

        alert("No generated prompt available.");

        return;

    }

    const content = `
=========================================
             PROMPTCRAFT AI
       SMART PROMPT GENERATOR
=========================================


GENERATED STRUCTURED PROMPT
---------------------------

${currentPrompt}


AI GENERATED RESPONSE
---------------------

${currentResponse || "AI response has not been generated yet."}


=========================================
Generated using PromptCraft AI
=========================================
`;

    const blob = new Blob([content], {
        type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "PromptCraft_AI_Result.txt";

    document.body.appendChild(link);

    link.click();

    link.remove();

    URL.revokeObjectURL(url);

});


/* =========================================
   INITIAL PAGE SETUP
========================================= */

resultSection.hidden = true;

aiResult.hidden = true;

console.log(
    "✦ PromptCraft AI 2.0 initialized successfully!"
);
