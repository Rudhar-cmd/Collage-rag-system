import { useEffect, useState, useRef, useCallback } from "react";

import axios from "axios";

import Login from "./pages/Login";

import Register from "./pages/Register";

import collegeLogo from "../college-logo.png";

import deleteIcon from "../bin.png";

import graduated from "../graduated.png";

import rules from "../rules.png";

import school from "../school.png";

import test from "../test.png";

import historyIcon from "../history.png";

import ChatMarkdown from "./components/ChatMarkdown";

import PlacementAssistant from "./components/PlacementAssistant";

import Classes from "./components/Classes";

import Dashboard from "./components/Dashboard";

import { readPdfPages } from "./components/pdfText";
import { getTimetableId } from "./components/timetableData";

import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8003";
const MAX_PDF_SIZE = 10 * 1024 * 1024;
const MAX_PDF_PAGES = 30;
const MAX_PDF_CHARACTERS = 24_000;
const MAX_PDF_QUESTION_LENGTH = 2_000;

function PaperclipIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m20 11.5-8.3 8.3a5 5 0 0 1-7.1-7.1l9.1-9.1a3.5 3.5 0 0 1 5 5l-9.1 9.1a2 2 0 0 1-2.8-2.8l8.3-8.3" />
    </svg>
  );
}

function SourceIcon({ size = 16 }) {
  return (
    <svg
      className="source-svg-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </svg>
  );
}

function SidebarIcon({ name }) {
  const icons = {
    dashboard: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
    documents: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 3.5h8l4 4v13H6z" />
        <path d="M14 3.5v4h4M9 12h6M9 16h6" />
      </svg>
    ),
    rules: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 3.5h14v17H5z" />
        <path d="M8.5 8h7M8.5 12h7M8.5 16h4" />
      </svg>
    ),
    services: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5.5 20v-2.5A6.5 6.5 0 0 1 12 11a6.5 6.5 0 0 1 6.5 6.5V20z" />
      </svg>
    ),
    classes: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M3 9h18M8 4v16M16 9v11" />
      </svg>
    ),
    syllabus: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 4.5h10.5A3.5 3.5 0 0 1 19 8v11.5H8.5A3.5 3.5 0 0 0 5 23z" />
        <path d="M5 4.5v14.7M8.5 9.5H16M8.5 13.5H16" />
      </svg>
    ),
    career: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20 20 4M11 4h9v9" />
      </svg>
    )
  };

  return <span className="sidebar-svg-icon">{icons[name]}</span>;
}

const suggestions = [

  {

    icon: school,

    title: "Attendance",

    text: "What is the minimum attendance requirement?",

  },

  {

    icon: test,

    title: "Examinations",

    text: "What are the examination eligibility rules?",

  },

  {

    icon: graduated,

    title: "Student Services",

    text: "What student services are available?",

  },

  {

    icon: rules,

    title: "Academic Rules",

    text: "What are the academic rules?",

  },

];

const syllabusPrograms = [

  { name: "B.Tech / B.E.", description: "Undergraduate engineering", branches: [

    "Computer Science Engineering (Core CSE)",

    "Artificial Intelligence & Machine Learning",

    "Cyber Security",

    "Electronics & Communication Engineering (ECE)"

  ]},

  { name: "BCA", description: "Bachelor of Computer Applications", branches: ["Computer Applications"] },

  { name: "BBA", description: "Bachelor of Business Administration", branches: ["Business Administration"] },

  { name: "LLB", description: "Law", branches: ["Law"] },

  { name: "M.Tech", description: "Postgraduate engineering", branches: ["Computer Science", "Other Specializations"] }

];

export default function App() {

  // Authentication

  const [user, setUser] = useState(null);

  const [authPage, setAuthPage] = useState("login");

  // Chat

  const [question, setQuestion] = useState("");

  const [messages, setMessages] = useState([]);

  const [history, setHistory] = useState([]);

  const [showHistory, setShowHistory] = useState(false);

  const [showDashboard, setShowDashboard] = useState(false);

  const [showPlacement, setShowPlacement] = useState(false);

  const [showClasses, setShowClasses] = useState(false);

  const [studentProfile, setStudentProfile] = useState({
    semester: "",
    branch: "",
  });

  const [classTimetableId, setClassTimetableId] = useState("semester-7");

  const [loading, setLoading] = useState(false);
  const [chatPdf, setChatPdf] = useState(null);
  const [pdfReading, setPdfReading] = useState(false);
  const [pdfError, setPdfError] = useState("");
  const pdfInputRef = useRef(null);
  const messageInputRef = useRef(null);
  const pdfReadRef = useRef(null);
  const chatRequestRef = useRef(null);

  // Syllabus

  const [showSyllabus, setShowSyllabus] = useState(false);

  const [syllabusData, setSyllabusData] = useState(null);

  const [syllabusProgramData, setSyllabusProgramData] = useState(null);

  const [selectedSemester, setSelectedSemester] = useState(1);

  const [selectedSubject, setSelectedSubject] = useState(null);

  const [selectedProgram, setSelectedProgram] = useState(null);

  const [selectedBranch, setSelectedBranch] = useState(null);

  const [subjectDetails, setSubjectDetails] = useState(null);

  const [syllabusLoading, setSyllabusLoading] = useState(false);

  const [syllabusError, setSyllabusError] = useState("");

  // Theme

  const [darkMode, setDarkMode] = useState(() => {

    const savedTheme = localStorage.getItem("theme");

    return savedTheme === "dark";

  });

  // Restore logged-in user

  useEffect(() => {

    const savedUser = localStorage.getItem("user");

    if (savedUser) {

      try {

        setUser(JSON.parse(savedUser));

      } catch {

        localStorage.removeItem("user");

      }

    }

  }, []);

  useEffect(() => {
    if (!user?.email) {
      setStudentProfile({ semester: "", branch: "" });
      return;
    }

    try {
      const savedProfile = localStorage.getItem(
        `studentProfile:${user.email.toLowerCase()}`,
      );
      const parsedProfile = savedProfile ? JSON.parse(savedProfile) : null;
      const validProfile =
        parsedProfile &&
        ["1", "3", "5", "7"].includes(parsedProfile.semester) &&
        ["", "general", "cse", "aiml", "cybersecurity"].includes(
          parsedProfile.branch,
        ) &&
        (parsedProfile.semester === "1"
          ? parsedProfile.branch === "general"
          : parsedProfile.branch !== "general");

      setStudentProfile(
        validProfile
          ? parsedProfile
          : { semester: "", branch: "" },
      );
    } catch (error) {
      console.error("Unable to load student profile:", error);
      setStudentProfile({ semester: "", branch: "" });
    }
  }, [user?.email]);

  // Save theme

  useEffect(() => {

    localStorage.setItem(

      "theme",

      darkMode ? "dark" : "light"

    );

  }, [darkMode]);

  const messagesEndRef = useRef(null);

useEffect(() => {

  messagesEndRef.current?.scrollIntoView({

    behavior: "smooth",

    block: "end",

  });

}, [messages, loading]);

  // --------------------------------------------------

  // CHAT HISTORY

  // --------------------------------------------------

  async function loadHistory() {
    const token = localStorage.getItem("token");
    if (!token) return;
  
    try {
      const response = await axios.get(
        `${API_URL}/api/chats`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
  
      console.log("Loaded chats:", response.data.chats?.length);
      setHistory(response.data.chats || []);
    } catch (error) {
      console.error("Unable to load history:", error);
      if (error.response?.status === 401) {
        logout();
      }
    }
  }

  // --------------------------------------------------

  // AUTHENTICATION

  // --------------------------------------------------

  function handleLogin(loggedInUser) {

    setUser(loggedInUser);

    setAuthPage("login");

    loadHistory();

  }

  function handleRegister(registeredUser) {

    setUser(registeredUser);

    setAuthPage("login");

    loadHistory();

  }

  const clearChatPdf = useCallback(() => {
    pdfReadRef.current?.abort();
    pdfReadRef.current = null;
    setChatPdf(null);
    setPdfReading(false);
    setPdfError("");
  }, []);

  const resetChatContext = useCallback(() => {
    chatRequestRef.current?.abort();
    chatRequestRef.current = null;
    setLoading(false);
    clearChatPdf();
  }, [clearChatPdf]);

  const logout = useCallback(() => {

    resetChatContext();

    localStorage.removeItem("token");

    localStorage.removeItem("user");

    setUser(null);

    setMessages([]);

    setHistory([]);

    setQuestion("");

    setShowHistory(false);

    setShowDashboard(false);

    setShowPlacement(false);

    setShowClasses(false);

    setShowSyllabus(false);

    setSelectedSubject(null);

    setSubjectDetails(null);

    setSyllabusError("");

  }, [resetChatContext]);

  // --------------------------------------------------

  // ASK CHATBOT

  // --------------------------------------------------

  async function attachChatPdf(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    clearChatPdf();
    if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) {
      setPdfError("Choose a PDF file.");
      return;
    }
    if (file.size > MAX_PDF_SIZE) {
      setPdfError("Choose a PDF of 10 MB or less.");
      return;
    }

    const controller = new AbortController();
    pdfReadRef.current = controller;
    setPdfReading(true);
    try {
      const { pages, pageCount } = await readPdfPages(file, {
        maxPages: MAX_PDF_PAGES,
        maxCharacters: MAX_PDF_CHARACTERS,
        signal: controller.signal
      });
      if (pdfReadRef.current !== controller) return;
      if (!pages.length) {
        setPdfError("This PDF has no selectable text. Choose a text-based PDF or run OCR first.");
        return;
      }
      setChatPdf({
        id: Symbol(),
        name: file.name.slice(0, 255),
        pages,
        pageCount
      });
    } catch (error) {
      if (pdfReadRef.current !== controller) return;
      setPdfError(error.name === "PasswordException"
        ? "This PDF is password-protected. Choose an unlocked copy."
        : error instanceof Error && error.name === "Error"
          ? error.message
          : "This PDF could not be read. Try another copy.");
    } finally {
      if (pdfReadRef.current === controller) {
        pdfReadRef.current = null;
        setPdfReading(false);
      }
    }
  }

  async function askQuestion(text = question, pdf = null) {

    const cleanQuestion = text.trim() || (pdf ? "Summarize this PDF." : "");

    if (!cleanQuestion || chatRequestRef.current) return;
    if (pdf && cleanQuestion.length > MAX_PDF_QUESTION_LENGTH) {
      setPdfError("Keep PDF questions under 2,000 characters.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {

      logout();

      return;

    }

    const controller = new AbortController();
    chatRequestRef.current = controller;
    clearChatPdf();
    setQuestion("");

    setLoading(true);

    setShowHistory(false);

    setShowDashboard(false);

    setShowPlacement(false);

    setShowClasses(false);

    setShowSyllabus(false);

    const conversationHistory = messages
      .filter((message) =>
        ["user", "assistant"].includes(message.role) &&
        message.documentId === pdf?.id &&
        typeof message.content === "string" &&
        message.content.trim() &&
        (pdf || message.content.trim().length <= 2000)
      )
      .slice(pdf ? -4 : -8)
      .map(({ role, content }) => ({
        role,
        content: content.trim().slice(0, pdf ? 400 : 2000),
      }));

    setMessages((prev) => [

      ...prev,

      {

        role: "user",

        content: cleanQuestion,

        documentId: pdf?.id,
        pdf

      },

    ]);

    try {

      const response = await axios.post(
        `${API_URL}/api/${pdf ? "document-chat" : "query"}`,

        pdf ? {
          question: cleanQuestion,
          name: pdf.name,
          pageCount: pdf.pageCount,
          pages: pdf.pages,
          history: conversationHistory
        } : {

          question: cleanQuestion,

          top_k: 3,

          history: conversationHistory,

          ...(getTimetableId(studentProfile)
            ? { student_profile: studentProfile }
            : {}),

        },

        {

          headers: {

            Authorization: `Bearer ${token}`,

          },
          signal: controller.signal

        }

      );
      if (controller.signal.aborted) return;
      if (!pdf) console.log("CHATBOT API RESPONSE:", response.data);
      setMessages((prev) => [

        ...prev,

        {

          role: "assistant",

          content:

            response.data.answer ||

            "I could not find relevant information.",

          sources: response.data.sources || [],

          historyWarning: response.data.historyWarning,
          documentId: pdf?.id

        },

      ]);

      if (!response.data.historyWarning) await loadHistory();

    } catch (error) {

      if (controller.signal.aborted) return;
      if (!pdf) console.error("Question error:", error);

      if (error.response?.status === 401) {

        logout();

        return;

      }

      setMessages((prev) => [

        ...prev,

        {

          role: "assistant",

          error:

            error.response?.data?.error ||

            "Unable to process your question.",

          documentId: pdf?.id

        },

      ]);

    } finally {

      if (chatRequestRef.current === controller) {
        chatRequestRef.current = null;
        setLoading(false);
      }

    }

  }

  function handleSubmit(e) {

    e.preventDefault();

    if (!pdfReading) askQuestion(question, chatPdf);

  }

  // --------------------------------------------------

  // CHAT NAVIGATION

  // --------------------------------------------------

  function newChat() {

    resetChatContext();
    setMessages([]);

    setQuestion("");

    setShowHistory(false);

    setShowDashboard(false);

    setShowPlacement(false);

    setShowClasses(false);

    setShowSyllabus(false);

    setSelectedSubject(null);

    setSubjectDetails(null);

    setSyllabusError("");

  }

  function openHistoryChat(chat) {

    resetChatContext();
    const documentId = chat.pdfName ? chat._id : undefined;
    setMessages([

      {

        role: "user",

        content: chat.question,
        pdfName: chat.pdfName,
        documentId,

      },

      {

        role: "assistant",

        content: chat.answer,

        sources: chat.sources || [],
        documentId,

      },

    ]);

    setQuestion("");

    setShowHistory(false);

    setShowDashboard(false);

    setShowPlacement(false);

    setShowClasses(false);

    setShowSyllabus(false);

  }

  async function deleteChat(chatId) {

    const token = localStorage.getItem("token");

    if (!token) {

      logout();

      return;

    }

    try {

      await axios.delete(

        `${API_URL}/api/chats/${chatId}`,

        {

          headers: {

            Authorization: `Bearer ${token}`,

          },

        }

      );

      setHistory((prev) =>

        prev.filter((chat) => chat._id !== chatId)

      );

      resetChatContext();
      setMessages([]);

      setQuestion("");

      setShowSyllabus(false);

      setShowClasses(false);

      setShowHistory(true);

      setShowDashboard(false);

      setShowPlacement(false);

    } catch (error) {

      console.error("Unable to delete chat:", error);

      if (error.response?.status === 401) {

        logout();

        return;

      }

      alert(

        error.response?.data?.error ||

          "Unable to delete chat."

      );

    }

  }

  function formatDate(date) {

    if (!date) return "";

    return new Date(date).toLocaleString(undefined, {

      dateStyle: "medium",

      timeStyle: "short",

    });

  }

  // --------------------------------------------------

  // SYLLABUS

  // --------------------------------------------------

async function openSyllabus() {

  setShowSyllabus(true);

  setShowHistory(false);

  setShowDashboard(false);

  setShowPlacement(false);

  setShowClasses(false);

  setQuestion("");

  setSyllabusError("");

  setSelectedSubject(null);

  setSubjectDetails(null);

  setSelectedProgram(null);

  setSelectedBranch(null);

  setSelectedSemester(1);

  setSyllabusProgramData(null);

  if (syllabusData) return;

  setSyllabusLoading(true);

  try {

    const response = await axios.get(`${API_URL}/api/syllabus`);

    console.log("Default syllabus response:", response.data);

    setSyllabusData(response.data);

  } catch (error) {

    console.error("Unable to load syllabus:", error);

    setSyllabusError(

      "Unable to load the syllabus. Check that the backend is running and try again."

    );

  } finally {

    setSyllabusLoading(false);

  }

}

  async function openSubject(subject) {

    setSelectedSubject(subject);

    setSubjectDetails(null);

    setSyllabusError("");

    const isCoreCSE =

      selectedProgram === "B.Tech / B.E." &&

      selectedBranch === "Computer Science Engineering (Core CSE)";

    if (!isCoreCSE) {

      setSubjectDetails(subject);

      return;

    }

    if (!subject.code) {

      setSubjectDetails(subject);

      return;

    }

    setSyllabusLoading(true);

    try {

      const response = await axios.get(

        `${API_URL}/api/syllabus/${encodeURIComponent(subject.code)}`

      );

      setSubjectDetails(response.data.subject || subject);

    } catch (error) {

      console.error("Unable to load subject details:", error);

      setSyllabusError(

        `Unable to load details for ${subject.code}. Please try again.`

      );

    } finally {

      setSyllabusLoading(false);

    }

  }

  async function loadBranchSyllabus(branch) {
    setSelectedBranch(branch);
    setSelectedSemester(1);
    setSelectedSubject(null);
    setSubjectDetails(null);
    setSyllabusError("");
    setSyllabusProgramData(null);
  
    const programMap = {
      "Computer Science Engineering (Core CSE)": "cse",
      "Artificial Intelligence & Machine Learning": "aiml",
      "Cyber Security": "cybersecurity",
      "Electronics & Communication Engineering (ECE)": "ece",
      "Computer Applications": "bca",
      "Business Administration": "bba",
      "Law": "llb",
      "Computer Science": "mtech_cse",
      "Other Specializations": "mtech_other",
    };
  
    const program = programMap[branch];
  
    if (!program) {
      setSyllabusError(`No syllabus API mapping found for ${branch}.`);
      return;
    }
  
    setSyllabusLoading(true);
  
    try {
      const response = await axios.get(`${API_URL}/api/syllabus`, {
        params: program === "cse" ? {} : { program },
      });
  
      console.log(`Syllabus loaded for ${program}:`, response.data);
      setSyllabusProgramData(response.data);
    } catch (error) {
      console.error(
        "Unable to load branch syllabus:",
        error.response?.status,
        error.response?.data || error.message
      );
  
      setSyllabusError(
        error.response?.data?.details ||
          error.response?.data?.error ||
          `Unable to load the ${branch} syllabus.`
      );
    } finally {
      setSyllabusLoading(false);
    }
  }

  function backToSubjects() {

    setSelectedSubject(null);

    setSubjectDetails(null);

    setSyllabusError("");

  }

  function toggleTheme() {

    setDarkMode((prev) => !prev);

  }

  function handleStudentProfileChange(profile) {
    setStudentProfile(profile);

    if (!user?.email) return;

    try {
      localStorage.setItem(
        `studentProfile:${user.email.toLowerCase()}`,
        JSON.stringify(profile),
      );
    } catch (error) {
      console.error("Unable to save student profile:", error);
    }
  }

  // --------------------------------------------------

  // LOGIN / REGISTER SCREEN

  // --------------------------------------------------

  if (!user) {

    if (authPage === "login") {

      return (

        <Login

          onLogin={handleLogin}

          onShowRegister={() =>

            setAuthPage("register")

          }

        />

      );

    }

    return (

      <Register

        onRegister={handleRegister}

        onShowLogin={() =>

          setAuthPage("login")

        }

      />

    );

  }

  // --------------------------------------------------

  // MAIN APPLICATION

  // --------------------------------------------------

  return (

    <div

      className={`chat-app ${

        darkMode ? "dark-mode" : ""

      }`}

    >

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="sidebar-top">

          <div className="brand">

            <img

              src={collegeLogo}

              alt="College AI"

              className="brand-logo"

            />

            <div>

              <div className="brand-name">

                College AI

              </div>

              <div className="brand-subtitle">

                Student Assistant

              </div>

            </div>

          </div>

          <button

            className="new-chat"

            onClick={newChat}

          >

            <span className="plus-icon">+</span>

            <span>New chat</span>

          </button>

        </div>

        {/* CHAT HISTORY NAVIGATION */}

        <div className="sidebar-section">

          <div className="sidebar-label">

            YOUR CHATS

          </div>

          <button

            className={`sidebar-item ${

              showHistory ? "active" : ""

            }`}

            onClick={() => {

              setShowHistory(true);

              setShowDashboard(false);

              setShowPlacement(false);

              setShowClasses(false);

              setShowSyllabus(false);

              loadHistory();

            }}

          >

            <span className="sidebar-icon">

              <img

                src={historyIcon}

                alt="History"

                className="history-icon"

              />

            </span>

            Chat history

          </button>

        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">STUDENT SPACE</div>
          <button
            className={`sidebar-item ${
              showDashboard ? "active" : ""
            }`}
            onClick={() => {
              setShowDashboard(true);
              setShowHistory(false);
              setShowPlacement(false);
              setShowClasses(false);
              setShowSyllabus(false);
              setQuestion("");
            }}
          >
            <span className="sidebar-icon"><SidebarIcon name="dashboard" /></span>
            My Dashboard
          </button>
        </div>

        {/* KNOWLEDGE BASE NAVIGATION */}

        <div className="sidebar-section">

          <div className="sidebar-label">

            KNOWLEDGE BASE

          </div>

          <div className="sidebar-item">

            <span className="sidebar-icon">

              <SidebarIcon name="documents" />

            </span>

            College Documents

          </div>

          <div className="sidebar-item">

            <span className="sidebar-icon">

              <SidebarIcon name="rules" />

            </span>

            Academic Rules

          </div>

          <div className="sidebar-item">

            <span className="sidebar-icon">

              <SidebarIcon name="services" />

            </span>

            Student Services
          </div>

          <button
            className={`sidebar-item ${
              showClasses ? "active" : ""
            }`}
            onClick={() => {
              setShowClasses(true);
              setShowHistory(false);
              setShowDashboard(false);
              setShowPlacement(false);
              setShowSyllabus(false);
              setClassTimetableId(
                getTimetableId(studentProfile) || "semester-7",
              );
              setQuestion("");
            }}
          >
            <span className="sidebar-icon"><SidebarIcon name="classes" /></span>
            Classes
          </button>

          {/* NEW SYLLABUS BUTTON */}

          <button

            className={`sidebar-item ${

              showSyllabus ? "active" : ""

            }`}

            onClick={openSyllabus}

          >

            <span className="sidebar-icon">

              <SidebarIcon name="syllabus" />

            </span>

            Syllabus

          </button>

        </div>

        <div className="sidebar-section">

          <div className="sidebar-label">

            CAREER CENTER

          </div>

          <button

            className={`sidebar-item ${

              showPlacement ? "active" : ""

            }`}

            onClick={() => {

              setShowPlacement(true);

              setShowHistory(false);

              setShowDashboard(false);

              setShowClasses(false);

              setShowSyllabus(false);

              setQuestion("");

            }}

          >

            <span className="sidebar-icon"><SidebarIcon name="career" /></span>

            Placement &amp; Career

          </button>

        </div>

        {/* SIDEBAR FOOTER */}

        <div className="sidebar-bottom">

          <div className="user-profile">

            <div className="profile-avatar">

              {user.name

                ?.charAt(0)

                .toUpperCase()}

            </div>

            <div className="profile-info">

              <div className="profile-name">

                {user.name}

              </div>

              <div className="profile-email">

                {user.email}

              </div>

            </div>

          </div>

          <button

            className="logout-button"

            onClick={logout}

          >

            <span>↪</span>

            Logout

          </button>

          <div className="status">

            <span className="status-dot"></span>

            RAG system online

          </div>

          <div className="powered">

            LangChain · ChromaDB · Gemini

          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main">

        {/* TOP BAR */}

        <header className="topbar">

          <div className="mobile-brand">

            <img

              src={collegeLogo}

              alt="College AI"

              className="mobile-logo"

            />

            <span>College AI</span>

          </div>

          <div className="model-selector">

            <span>

              {showPlacement
                ? "Placement & Career Assistant"
                : showDashboard
                ? "My Dashboard"
                : showClasses
                ? "Class Timetables"
                : showSyllabus
                ? "Syllabus Browser"

                : showHistory

                  ? "Chat History"

                  : "College Assistant"}

            </span>

            <span className="model-arrow">▾</span>

          </div>

          <button

            className={`theme-toggle ${

              darkMode ? "dark" : ""

            }`}

            onClick={toggleTheme}

            title={

              darkMode

                ? "Switch to light mode"

                : "Switch to dark mode"

            }

            aria-label={

              darkMode

                ? "Switch to light mode"

                : "Switch to dark mode"

            }

          >

            <span className="theme-toggle-track">

              <span className="theme-toggle-icon">

                {darkMode ? "☾" : "☀"}

              </span>

            </span>

          </button>

        </header>

        {/* CONVERSATION / HISTORY / SYLLABUS / PLACEMENT */}

        <div

          className={`conversation ${

            messages.length === 0 &&

            !showHistory &&

            !showDashboard &&

            !showPlacement &&

            !showClasses &&

            !showSyllabus

              ? "empty"

              : ""

          }${chatPdf || pdfReading || pdfError ? " with-pdf-composer" : ""}`}

        >

          {/* =========================

              SYLLABUS PAGE

          ========================= */}

          {showPlacement ? (

            <PlacementAssistant

              apiUrl={API_URL}

              onUnauthorized={logout}

            />

          ) : showDashboard ? (
            <Dashboard
              user={user}
              profile={studentProfile}
              onProfileChange={handleStudentProfileChange}
              onAskQuestion={askQuestion}
              onOpenTimetable={(timetableId) => {
                setClassTimetableId(timetableId);
                setShowDashboard(false);
                setShowClasses(true);
                setShowHistory(false);
                setShowPlacement(false);
                setShowSyllabus(false);
              }}
            />
          ) : showClasses ? (

            <Classes initialTimetableId={classTimetableId} />

          ) : showSyllabus ? (

          <div className="syllabus-page">

            <div className="syllabus-header">

              <div>

                <div className="syllabus-eyebrow">ACADEMIC RESOURCES</div>

                <h1>

                  {!selectedProgram

                    ? "All Syllabus & Courses"

                    : selectedBranch

                      ? `${selectedProgram} — ${selectedBranch}`

                      : selectedProgram}

                </h1>

                <p>

                  {!selectedProgram

                    ? "Choose a program to explore its branches and syllabus."

                    : !selectedBranch

                      ? "Choose a branch or specialization."

                      : "Browse semesters, subjects, and available course details."}

                </p>

              </div>

              {(selectedProgram || selectedBranch || selectedSubject) && (

                <button

                  className="syllabus-back-button"

                  type="button"

                  onClick={() => {

                    if (selectedSubject) {

                      backToSubjects();

                    } else if (selectedBranch) {

                      setSelectedBranch(null);

                      setSelectedSemester(1);

                      setSelectedSubject(null);

                      setSubjectDetails(null);

                      setSyllabusProgramData(null);

                    } else {

                      setSelectedProgram(null);

                    }

                  }}

                >

                  ← {selectedSubject

                    ? "All subjects"

                    : selectedBranch

                      ? "All branches"

                      : "All programs"}

                </button>

              )}

            </div>

            {syllabusLoading && (

              <div className="syllabus-message">Loading syllabus...</div>

            )}

            {syllabusError && (

              <div className="syllabus-error">

                <span>{syllabusError}</span>

                <button

                  type="button"

                  onClick={() =>

                    selectedBranch

                      ? loadBranchSyllabus(selectedBranch)

                      : openSyllabus()

                  }

                >

                  Retry

                </button>

              </div>

            )}

            {!syllabusLoading && !syllabusError && syllabusData && (

              <>

                {!selectedProgram && (

                  <div className="syllabus-program-grid">

                    {syllabusPrograms.map((program) => (

                      <button

                        type="button"

                        className="syllabus-program-card"

                        key={program.name}

                        onClick={() => {

                          setSelectedProgram(program.name);

                          setSelectedBranch(null);

                          setSelectedSubject(null);

                          setSelectedSemester(1);

                          setSyllabusProgramData(null);

                        }}

                      >

                        <span className="syllabus-program-icon">▤</span>

                        <h2>{program.name}</h2>

                        <p>{program.description}</p>

                        <span className="syllabus-program-meta">

                          {program.branches.length}{" "}

                          {program.branches.length === 1 ? "branch" : "branches"}{" "}

                          <span>→</span>

                        </span>

                      </button>

                    ))}

                  </div>

                )}

                {selectedProgram && !selectedBranch && (

                  <div className="syllabus-branch-grid">

                    {(syllabusPrograms.find(

                      (program) => program.name === selectedProgram

                    )?.branches || []).map((branch) => (

                      <button

                        type="button"

                        className="syllabus-branch-card"

                        key={branch}

                        onClick={() => loadBranchSyllabus(branch)}

                      >

                        <span className="syllabus-branch-icon">◇</span>

                        <span>{branch}</span>

                        <span className="syllabus-card-arrow">→</span>

                      </button>

                    ))}

                  </div>

                )}

                {selectedProgram && selectedBranch && (() => {

                  const isCoreCSE =

                    selectedProgram === "B.Tech / B.E." &&

                    selectedBranch === "Computer Science Engineering (Core CSE)";

                  const activeData = syllabusProgramData;

                  
const semesters = activeData?.semesters || [];

// Keep only one entry for each semester number.
const uniqueSemesters = [
  ...new Map(
    semesters.map((semester) => [
      Number(semester.semester),
      semester,
    ])
  ).values(),
].sort(
  (a, b) => Number(a.semester) - Number(b.semester)
);


                  return (

                    <>

                      <div className="syllabus-source-note">

                        <strong>Data availability</strong>

                        {isCoreCSE ? (

                          <p>

                            The existing CSE Core catalogue is retained. Some later-semester entries are overview-only; check the available details for each subject.

                          </p>

                        ) : activeData?.source?.status ? (

                          <p>{activeData.source.status}</p>

                        ) : (

                          <p>

                            A verified semester-wise syllabus has not yet been connected for this program and branch.

                          </p>

                        )}

                      </div>

                      {!activeData || semesters.length === 0 ? (

                        <div className="syllabus-empty-details">

                          <h3>Official syllabus not added yet</h3>

                          <p>

                            {activeData?.source?.note ||

                              `No verified semester-wise subject list is available for ${selectedProgram} — ${selectedBranch}. Add the official syllabus before displaying subjects.`}

                          </p>

                        </div>

                      ) : (

                        <>

                          <div className="semester-selector">

                          {uniqueSemesters.map((semester) => (

                              <button

                                key={semester.semester}

                                type="button"

                                className={

                                  Number(selectedSemester) === Number(semester.semester)

                                    ? "semester-tab active"

                                    : "semester-tab"

                                }

                                onClick={() => {

                                  setSelectedSemester(Number(semester.semester));

                                  setSelectedSubject(null);

                                  setSubjectDetails(null);

                                }}

                              >

                                Semester {semester.semester}

                              </button>

                            ))}

                          </div>

                          {!selectedSubject ? (

                            (() => {

                              const currentSemester = uniqueSemesters.find(
                                (semester) => Number(semester.semester) === Number(selectedSemester)
                              );

const regularSubjects = currentSemester?.subjects || [];

const schemeSubjects = (currentSemester?.schemes || []).flatMap((scheme) =>

  (scheme.subjects || []).map((subject) => ({

    ...subject,

    schemeName: scheme.scheme || scheme.name || scheme.title || "",

  }))

);

const provisionalSubjects =

  currentSemester?.provisionalSubjects?.subjects || [];

const subjects =

  regularSubjects.length > 0

    ? [...regularSubjects, ...schemeSubjects]

    : schemeSubjects.length > 0

      ? schemeSubjects

      : provisionalSubjects;

                              return currentSemester?.status === "pending_official_syllabus" &&

                              provisionalSubjects.length === 0 ? (

                                <div className="syllabus-empty-details">

                                  <h3>Official syllabus pending</h3>

                                  <p>

                                    {currentSemester.verificationNote ||

                                      `The official syllabus for Semester ${selectedSemester} has not been added yet.`}

                                  </p>

                                </div>

                              ) : subjects.length === 0 ? (

                                <div className="syllabus-empty-details">

                                  <h3>No subjects listed</h3>

                                  <p>No subjects are available for this semester yet.</p>

                                </div>

                              ) : (

                                <>

                                  {provisionalSubjects.length > 0 && (

                                  <div className="syllabus-empty-details">

                                    <h3>Provisional reference subjects</h3>

                                    <p>

                                      These are general CSE reference subjects, not a verified

                                      Cyber Security-specific syllabus.

                                    </p>

                                  </div>

                                )}

                                <div className="syllabus-subject-count">

                                    {subjects.length} listed subjects

                                  </div>

                                  <div className="syllabus-subject-grid">

                                    {subjects.map((subject, index) => (

                                      <button

                                        key={`${subject.code || subject.name}-${index}`}

                                        type="button"

                                        className="syllabus-subject-card"

                                        onClick={() => openSubject(subject)}

                                        disabled={!subject.code && !subject.name}

                                      >

                                        <div className="syllabus-subject-top">

                                          <span className="syllabus-code">{subject.code || "COURSE"}</span>

                                          <span className="syllabus-card-arrow">→</span>

                                        </div>

                                        <h3>{subject.name}</h3>

                                        <div className="syllabus-subject-footer">

                                          <span>{subject.type || "Course"}</span>

                                          <span>

                                            {subject.unit_count > 0

                                              ? `${subject.unit_count} units`

                                              : subject.details_found

                                                ? "Details available"

                                                : "Overview only"}

                                          </span>

                                        </div>

                                      </button>

                                    ))}

                                  </div>

                                </>

                              );

                            })()

                          ) : (

                            <div className="syllabus-detail">

                              <div className="syllabus-detail-heading">

                                <span className="syllabus-code">{selectedSubject.code || "COURSE"}</span>

                                <h2>{selectedSubject.name}</h2>

                                <p>Semester {selectedSemester} · {selectedSubject.type || "Course"}</p>

                              </div>

                              {subjectDetails?.units?.length > 0 ? (

                                <div className="syllabus-units">

                                  {subjectDetails.units.map((unit, index) => (

                                    <article className="syllabus-unit" key={`${unit.unit}-${index}`}>

                                      <h3>Unit {unit.unit}</h3>

                                      <p>{unit.content}</p>

                                    </article>

                                  ))}

                                </div>

                              ) : (

                                <div className="syllabus-empty-details">

                                  <h3>Detailed syllabus not available</h3>

                                  <p>This subject is listed in the catalogue, but detailed unit information has not been extracted.</p>

                                </div>

                              )}

                            </div>

                          )}

                        </>

                      )}

                    </>

                  );

                })()}

              </>

            )}

          </div>

        ) : showHistory ? (

            <div className="history-page">

              <div className="history-header">

                <div className="history-title-row">

                  <div className="history-title-icon">

                    <img

                      src={historyIcon}

                      alt="History"

                      className="history-icon"

                    />

                  </div>

                  <div>

                    <h1>Chat history</h1>

                    <p>

                      Your previous conversations

                    </p>

                  </div>

                </div>

                <button

                  className="history-new-button"

                  onClick={newChat}

                >

                   New chat

                </button>

              </div>

              {history.length === 0 ? (

                <div className="empty-history">

                  <div className="empty-history-icon">

                    <img

                      src={historyIcon}

                      alt="History"

                      className="history-icon"

                    />

                  </div>

                  <h2>No conversations yet</h2>

                  <p>

                    Ask your first question and

                    your conversation will appear

                    here.

                  </p>

                  <button onClick={newChat}>

                    Start a new chat

                  </button>

                </div>

              ) : (

                <div className="history-list">

                  {history.map((chat) => (

                    <div

                      className="history-item"

                      key={chat._id}

                    >

                      <button

                        className="history-chat-button"

                        onClick={() =>

                          openHistoryChat(chat)

                        }

                      >

                        <div className="history-item-icon">
                          {chat.pdfName ? (
                            <PaperclipIcon />
                          ) : (
                            <img src={historyIcon} alt="History" className="history-icon" />
                          )}
                        </div>

                        <div className="history-content">

                          <div className="history-question">

                            {chat.question}

                          </div>

                          <div className="history-date">

                            {chat.pdfName && `${chat.pdfName} · `}
                            {formatDate(chat.createdAt)}

                          </div>

                        </div>

                        <span className="history-arrow">

                          →

                        </span>

                      </button>

                      <button

                        className="history-delete-button"

                        onClick={(e) => {

                          e.stopPropagation();

                          deleteChat(chat._id);

                        }}

                        title="Delete chat"

                        aria-label="Delete chat"

                      >

                        <img

                          src={deleteIcon}

                          alt="Delete"

                          className="delete-icon"

                        />

                      </button>

                    </div>

                  ))}

                </div>

              )}

            </div>

          ) : messages.length === 0 ? (

            <div className="welcome">

              <img

                src={collegeLogo}

                alt="College AI"

                className="welcome-logo"

              />

              <div className="welcome-badge">

                AI-powered college assistant

              </div>

              <h1>How can I help you?</h1>

              <p>

                Ask questions about college rules,

                examinations, attendance, academics,

                or student services.

              </p>

              <div className="suggestion-grid">

                {suggestions.map((item) => (

                  <button

                    key={item.title}

                    className="suggestion-card"

                    onClick={() =>

                      askQuestion(item.text)

                    }

                  >

                    <div className="suggestion-icon">

                      <img

                        src={item.icon}

                        alt={item.title}

                      />

                    </div>

                    <div className="suggestion-content">

                      <span className="suggestion-title">

                        {item.title}

                      </span>

                      <span className="suggestion-text">

                        {item.text}

                      </span>

                    </div>

                    <span className="suggestion-arrow">

                      →

                    </span>

                  </button>

                ))}

              </div>

              <div className="grounded-note">

                <span>✦</span>

                Answers are grounded in your college

                knowledge base.

              </div>

            </div>

          ) : (

            <div className="messages">

              {messages.map((message, index) => (

                <div

                  key={index}

                  className={`message-row ${message.role}`}

                >

                  {message.role === "assistant" && (

                    <div className="avatar assistant-avatar">

                      <img

                        src={collegeLogo}

                        alt="AI"

                      />

                    </div>

                  )}

                  <div className="message-content">

                    <div className="message-name">

                      {message.role === "user"

                        ? "You"

                        : "College AI"}

                    </div>

                    {message.error ? (

                      <div className="error-message">

                        {message.error}

                      </div>

                    ) : (

                      <div className="message-text">

                        {message.role === "assistant" ? (

                          <ChatMarkdown content={message.content || ""} documentReply={Boolean(message.documentId)} />

                        ) : (

                          <>
                            {message.pdf && (
                              <button
                                type="button"
                                className="message-pdf-name"
                                title="Use this PDF for a follow-up"
                                aria-label={`Ask about ${message.pdf.name} again`}
                                disabled={loading || pdfReading}
                                onClick={() => {
                                  setPdfError("");
                                  setChatPdf(message.pdf);
                                  messageInputRef.current?.focus();
                                }}
                              >
                                <PaperclipIcon /> {message.pdf.name}
                              </button>
                            )}
                            {message.pdfName && (
                              <span className="message-pdf-name">
                                <PaperclipIcon /> {message.pdfName}
                              </span>
                            )}
                            {message.content}
                          </>

                        )}

                      </div>

                    )}
                    {message.historyWarning && <p role="status">{message.historyWarning}</p>}



{message.role === "assistant" &&
  message.sources?.length > 0 && (
    <div className="sources">
      <div className="sources-title">
        <SourceIcon size={15} />
        Sources
      </div>

      <div className="source-list">
        {message.sources.map((source, i) => (
          <div className="source-card" key={i}>
            <div className="source-icon">
              <SourceIcon size={18} />
            </div>

            <div className="source-details">
              <div className="source-title">
                {source.source || "College document"}
              </div>

              <div className="source-meta">
                {source.page !== undefined && source.page !== null
                  ? `Page ${source.page}`
                  : "Document reference"}
              </div>

            </div>
          </div>
        ))}
      </div>
    </div>
  )}



                  </div>

                  {message.role === "user" && (

                    <div className="avatar user-avatar">

                      {user.name

                        ?.charAt(0)

                        .toUpperCase()}

                    </div>

                  )}

                </div>

              ))}

              {loading && (

                <div className="message-row assistant">

                  <div className="avatar assistant-avatar">

                    <img

                      src={collegeLogo}

                      alt="AI"

                    />

                  </div>

                  <div className="message-content">

                    <div className="message-name">

                      College AI

                    </div>

                    <div className="typing">

                      <span></span>

                      <span></span>

                      <span></span>

                    </div>

                  </div>

                </div>

              )}

              <div ref={messagesEndRef} />

            </div>

          )}

        </div>

        {/* CHAT COMPOSER: HIDDEN ON HISTORY AND SYLLABUS */}

        {!showHistory && !showDashboard && !showSyllabus && !showPlacement && !showClasses && (

          <div className="composer-area">

            {chatPdf && (
              <div className="composer-attachment">
                <div className="composer-attachment-file" role="status">
                  <PaperclipIcon />
                  <span className="composer-attachment-name">{chatPdf.name}</span>
                  <span className="composer-attachment-pages">
                    {chatPdf.pages.length === chatPdf.pageCount
                      ? `${chatPdf.pageCount} ${chatPdf.pageCount === 1 ? "page" : "pages"}`
                      : `${chatPdf.pages.length} of ${chatPdf.pageCount} pages have text`}
                  </span>
                </div>
                <button type="button" className="composer-remove-attachment" onClick={clearChatPdf} aria-label="Remove PDF">
                  <span aria-hidden="true">×</span>
                </button>
                <p>Groq analyzes the extracted text. Chat history saves your question, the reply, and the filename.</p>
              </div>
            )}
            {pdfReading && <p className="composer-pdf-feedback" role="status">Reading PDF…</p>}
            {pdfError && <p className="composer-pdf-feedback composer-pdf-error" role="alert">{pdfError}</p>}

            <form

              className="composer"

              onSubmit={handleSubmit}

            >

              <input
                type="file"
                accept=".pdf,application/pdf"
                ref={pdfInputRef}
                onChange={attachChatPdf}
                hidden
              />
              <button
                type="button"
                className="composer-attach-button"
                aria-label={chatPdf ? "Replace PDF" : "Attach PDF"}
                title={chatPdf ? "Replace PDF" : "Attach PDF"}
                disabled={loading || pdfReading}
                onClick={() => pdfInputRef.current?.click()}
              >
                <span aria-hidden="true">+</span>
              </button>

              <textarea

                ref={messageInputRef}
                value={question}

                spellCheck

                autoCorrect="on"

                autoCapitalize="sentences"

                onChange={(e) =>

                  setQuestion(e.target.value)

                }

                onKeyDown={(e) => {

                  if (

                    e.key === "Enter" &&

                    !e.shiftKey

                  ) {

                    e.preventDefault();

                    handleSubmit(e);

                  }

                }}

                aria-label="Chat message"
                placeholder={chatPdf ? "Ask about this PDF…" : "Ask anything about your college..."}

                rows={1}

              />

              <button

                className={chatPdf && !question.trim() ? "send-button summarize-button" : "send-button"}

                type="submit"

                aria-label={chatPdf && !question.trim() ? "Summarize PDF" : "Send message"}
                disabled={(!question.trim() && !chatPdf) || loading || pdfReading}

              >

                {chatPdf && !question.trim() ? "Summarize" : "↑"}

              </button>

            </form>

            <div className="composer-note">

              Spelling suggestions are enabled; obvious typos may be clarified in replies.

              College AI can make mistakes. Check

              important information against official

              college documents.

            </div>

          </div>

        )}

      </main>

    </div>

  );

}
