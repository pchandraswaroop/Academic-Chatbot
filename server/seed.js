const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const { User, KnowledgeBase, ChatLogs } = require("./models");

const kbData = [
  // ─────────────────────────────────────────────
  // CATEGORY: Syllabus
  // ─────────────────────────────────────────────
  {
    category: "Syllabus",
    question: "What is Unit 1 about?",
    answer:
      "Unit 1 is Software Product and Software Process (8 hrs). Topics: Software Product & Process Characteristics, Software Process Models, Perspective & Specialized Process Models, Introduction to Agility, Agile Process, Software Process Customization & Improvement.",
    keywords: [
      "unit 1",
      "software product",
      "software process",
      "agile",
      "process model",
      "sdlc",
      "waterfall",
      "spiral",
      "customization",
    ],
  },
  {
    category: "Syllabus",
    question: "What is Unit 2 about?",
    answer:
      "Unit 2 is Requirements Analysis and Specification (8 hrs). Topics: Functional & Non-Functional Requirements, Requirement Sources & Elicitation Techniques, Software Requirements Document, Feasibility Studies, Requirements Elicitation & Analysis, Requirements Validation & Management, Structured System Analysis, Petri Nets, Data Dictionary.",
    keywords: [
      "unit 2",
      "requirements",
      "functional",
      "non-functional",
      "elicitation",
      "feasibility",
      "srs",
      "data dictionary",
      "petri nets",
      "validation",
    ],
  },
  {
    category: "Syllabus",
    question: "What is Unit 3 about?",
    answer:
      "Unit 3 is Software Design (8 hrs). Topics: Design Process & Design Concepts, Design Model & Heuristics, Architectural Styles, Architectural Mapping using Data Flow, User Interface Design, Interface Analysis, Component-level Design with Class-based and Traditional Components.",
    keywords: [
      "unit 3",
      "software design",
      "architectural",
      "design model",
      "user interface",
      "component",
      "class based",
      "heuristic",
      "data flow",
    ],
  },
  {
    category: "Syllabus",
    question: "What is Unit 4 about?",
    answer:
      "Unit 4 is Testing and Maintenance (11 hrs). Topics: Software Testing Fundamentals, Internal & External Views of Testing, White Box Testing, Basis Path Testing, Control Structure Testing, Black Box Testing, Regression Testing, Unit/Integration/Validation Testing, System Testing & Debugging, Coding Practices & Refactoring, Maintenance, Reengineering, BPR Model, Reverse & Forward Engineering.",
    keywords: [
      "unit 4",
      "testing",
      "white box",
      "black box",
      "regression",
      "unit testing",
      "integration",
      "validation",
      "debugging",
      "maintenance",
      "reengineering",
      "bpr",
      "refactoring",
    ],
  },
  {
    category: "Syllabus",
    question: "What is Unit 5 about?",
    answer:
      "Unit 5 is Software Maintenance & Software Project Measurement (10 hrs). Topics: Software Configuration Management (SCM), Software Change Management, Version Control, Change Control & Reporting, Re-engineering & Reverse Engineering, Project Management Concepts, Project Scheduling & Tracking, Software Quality Assurance (SQA).",
    keywords: [
      "unit 5",
      "scm",
      "configuration management",
      "version control",
      "project management",
      "scheduling",
      "sqa",
      "quality assurance",
      "change management",
      "reverse engineering",
    ],
  },
  {
    category: "Syllabus",
    question: "How many total contact hours are there?",
    answer:
      "The course has 45 total contact hours: Unit 1 (8 hrs), Unit 2 (8 hrs), Unit 3 (8 hrs), Unit 4 (11 hrs), Unit 5 (10 hrs).",
    keywords: [
      "total hours",
      "contact hours",
      "45",
      "duration",
      "how many hours",
      "hours per unit",
    ],
  },
  {
    category: "Syllabus",
    question: "What topics are important for Unit 1?",
    answer:
      "Important Unit 1 topics: Software Process Models (Waterfall, Spiral, Incremental), Agile Process & its principles, Perspective/Specialized Process Models, and Software Process Customization. These appear in CLA-1 (February) and Mid-1 (March).",
    keywords: [
      "important",
      "unit 1",
      "topics",
      "study",
      "prepare",
      "focus",
      "key topics",
      "waterfall",
      "spiral",
      "agile principles",
    ],
  },

  // ─────────────────────────────────────────────
  // CATEGORY: Assessment
  // ─────────────────────────────────────────────
  {
    category: "Assessment",
    question: "What is the overall marks distribution?",
    answer:
      "Total 100 marks. Theory (60%): CLA-1 = 5%, Mid-1 = 10%, CLA-2 = 5%, CLA-3 = 10%, End Semester Exam = 30%. Lab (40%): Lab Performance = 20%, Lab End Sem Exam = 20%.",
    keywords: [
      "marks",
      "distribution",
      "weightage",
      "percentage",
      "theory",
      "lab",
      "total",
      "breakdown",
      "100 marks",
      "dom",
    ],
  },
  {
    category: "Assessment",
    question: "What are the Bloom's taxonomy levels for theory assessments?",
    answer:
      "Theory Bloom's levels: CLA-1 = 70% L1 (Remember/Understand) + 30% L2 (Apply/Analyse). Mid-1 = 60% L1 + 40% L2. CLA-2 = 50% L1 + 50% L2. CLA-3 = 40% L1 + 60% L2. End Sem = 30% L1 + 70% L2. As the semester progresses, higher-order thinking is expected.",
    keywords: [
      "bloom",
      "cognitive",
      "level 1",
      "level 2",
      "remember",
      "understand",
      "apply",
      "analyse",
      "taxonomy",
      "blooms",
    ],
  },
  {
    category: "Assessment",
    question: "What are the Bloom's taxonomy levels for lab assessments?",
    answer:
      "Lab Bloom's levels: Lab Performance = 50% L1 (Remember/Understand) + 50% L2 (Apply/Analyse). Lab End Sem Exam = 30% L1 + 70% L2.",
    keywords: [
      "lab bloom",
      "lab cognitive",
      "lab level",
      "lab taxonomy",
      "lab remember",
      "lab apply",
      "lab analyse",
    ],
  },
  {
    category: "Assessment",
    question: "What is CLA 1?",
    answer:
      "CLA-1 is a written test worth 5% marks, conducted in the 1st to 3rd week of February. It focuses 70% on Level 1 (Remember/Understand) and 30% on Level 2 (Apply/Analyse). Covers Units 1–2.",
    keywords: [
      "cla 1",
      "cla1",
      "first cla",
      "february",
      "written test",
      "5 percent",
      "what is cla1",
    ],
  },
  {
    category: "Assessment",
    question: "What is CLA 2?",
    answer:
      "CLA-2 is an assignment-based assessment worth 5% marks. The submission deadline is April 20th. It has an equal 50/50 split between Level 1 and Level 2 Bloom's tasks. Covers Units 3–4.",
    keywords: [
      "cla 2",
      "cla2",
      "assignment",
      "april 20",
      "deadline",
      "second cla",
      "5 percent",
      "submission",
    ],
  },
  {
    category: "Assessment",
    question: "What is CLA 3?",
    answer:
      "CLA-3 is a flip classroom activity worth 10% marks. The teacher assigns you a topic from the syllabus and you must present it in class. It emphasizes Apply/Analyse level (60% L2 + 40% L1).",
    keywords: [
      "cla 3",
      "cla3",
      "flip",
      "flip classroom",
      "activity",
      "presentation",
      "present",
      "third cla",
      "10 percent",
    ],
  },
  {
    category: "Assessment",
    question: "What is the difference between CLA 1, CLA 2, and CLA 3?",
    answer:
      "CLA-1 is a written test in February (5%). CLA-2 is an assignment due April 20th (5%). CLA-3 is a flip classroom presentation assigned by the teacher (10%). All three together form 20% of total marks.",
    keywords: [
      "difference",
      "cla1 vs cla2",
      "compare cla",
      "which cla",
      "all three cla",
      "cla types",
      "cla formats",
    ],
  },

  // ─────────────────────────────────────────────
  // CATEGORY: Exams
  // ─────────────────────────────────────────────
  {
    category: "Exams",
    question: "When is CLA 1?",
    answer:
      "CLA-1 is conducted from the 1st to 3rd week of February. It is a written test covering Units 1 and 2.",
    keywords: [
      "cla 1 date",
      "when is cla1",
      "cla 1 schedule",
      "february",
      "first test date",
    ],
  },
  {
    category: "Exams",
    question: "When is the CLA 2 deadline?",
    answer:
      "CLA-2 is an assignment. The submission deadline is April 20th. Make sure to submit before the deadline.",
    keywords: [
      "cla 2 deadline",
      "april 20",
      "cla2 date",
      "assignment deadline",
      "when cla2",
      "due date",
      "cla 2 submission",
    ],
  },
  {
    category: "Exams",
    question: "When is the Mid exam?",
    answer:
      "The Mid-1 exam is conducted in the middle of March. It carries 10% of total marks and covers Units 1 through 3.",
    keywords: [
      "mid exam",
      "mid-1",
      "mid 1",
      "march",
      "midterm",
      "when is mid",
      "mid semester exam",
      "mid schedule",
    ],
  },
  {
    category: "Exams",
    question: "When is the End Semester exam?",
    answer:
      "The End Semester Exam starts from May 11th. Theory end sem carries 30% marks and Lab end sem carries 20% marks.",
    keywords: [
      "end sem",
      "end semester",
      "may 11",
      "final exam",
      "end exam date",
      "when end sem",
      "may exam",
    ],
  },
  {
    category: "Exams",
    question: "What is the exam schedule for the entire semester?",
    answer:
      "Full exam schedule: CLA-1 (Feb Week 1–3, written test), Mid-1 (Mid-March), CLA-2 (Assignment deadline April 20), CLA-3 (Flip classroom, teacher-scheduled), End Sem Theory + Lab (from May 11).",
    keywords: [
      "full schedule",
      "exam schedule",
      "all exams",
      "semester schedule",
      "when are all",
      "complete timeline",
      "exam dates",
    ],
  },

  // ─────────────────────────────────────────────
  // CATEGORY: Lab
  // ─────────────────────────────────────────────
  {
    category: "Lab",
    question: "What are all the lab experiments?",
    answer:
      "There are 10 lab experiments:\n1. Write SRS for chosen project\n2. Develop DFD Model (Level-0, Level-1, Data Dictionary)\n3. Function-Oriented Design using DFD & Structured Chart\n4. User View Analysis using Use Case Diagram\n5. Write Use Case Scenarios\n6. Draw Class Diagram (Structural View)\n7. Draw Object Diagram (Structural View)\n8. Draw Sequence Diagram (Behavioral View)\n9. Design Activity Diagram\n10. Design State Chart Diagram",
    keywords: [
      "lab experiments",
      "list of experiments",
      "10 experiments",
      "all lab",
      "practicals",
      "lab work",
      "what are labs",
    ],
  },
  {
    category: "Lab",
    question: "What is the lab marks distribution?",
    answer:
      "Lab carries 40% total marks: Lab Performance (internal continuous assessment) = 20%, Lab End Semester Exam (project document) = 20%.",
    keywords: [
      "lab marks",
      "lab distribution",
      "lab weightage",
      "lab percentage",
      "lab 20",
      "lab assessment marks",
    ],
  },
  {
    category: "Lab",
    question: "What is the lab end semester exam?",
    answer:
      "The lab end sem exam is a project document containing all 10 lab experiments for your chosen project. It is submitted/conducted from May 11th and carries 20% marks.",
    keywords: [
      "lab end sem",
      "lab exam",
      "project document",
      "lab final",
      "may 11 lab",
      "lab submission",
      "lab 20 percent",
    ],
  },
  {
    category: "Lab",
    question: "What is lab experiment 1?",
    answer:
      "Experiment 1: Write a Software Requirements Specification (SRS) for your chosen project. This covers functional and non-functional requirements documentation.",
    keywords: [
      "experiment 1",
      "lab 1",
      "srs",
      "software requirements specification",
      "first experiment",
      "requirements document lab",
    ],
  },
  {
    category: "Lab",
    question: "What is lab experiment 2?",
    answer:
      "Experiment 2: Develop DFD Model — Level-0 DFD (context diagram), Level-1 DFD, and Data Dictionary for your project.",
    keywords: [
      "experiment 2",
      "lab 2",
      "dfd",
      "data flow diagram",
      "level 0",
      "level 1 dfd",
      "data dictionary lab",
    ],
  },
  {
    category: "Lab",
    question: "What is lab experiment 3?",
    answer:
      "Experiment 3: Perform Function-Oriented Design using DFD and Structured Chart for your project.",
    keywords: [
      "experiment 3",
      "lab 3",
      "function oriented",
      "structured chart",
      "dfd design",
      "function oriented design",
    ],
  },
  {
    category: "Lab",
    question: "What is lab experiment 4?",
    answer:
      "Experiment 4: Perform User View Analysis using a Use Case Diagram for your project.",
    keywords: [
      "experiment 4",
      "lab 4",
      "use case diagram",
      "user view",
      "use case analysis",
      "ucd",
    ],
  },
  {
    category: "Lab",
    question: "What is lab experiment 5?",
    answer:
      "Experiment 5: Write Use Case Scenarios for the Use Case Diagram created in Experiment 4.",
    keywords: [
      "experiment 5",
      "lab 5",
      "use case scenarios",
      "scenarios",
      "writing use cases",
      "use case description",
    ],
  },
  {
    category: "Lab",
    question: "What is lab experiment 6?",
    answer:
      "Experiment 6: Draw the Structural View — Class Diagram for your project.",
    keywords: [
      "experiment 6",
      "lab 6",
      "class diagram",
      "structural view",
      "uml class",
      "class diagram lab",
    ],
  },
  {
    category: "Lab",
    question: "What is lab experiment 7?",
    answer:
      "Experiment 7: Draw the Structural View — Object Diagram for your project.",
    keywords: [
      "experiment 7",
      "lab 7",
      "object diagram",
      "structural view object",
      "uml object",
      "object diagram lab",
    ],
  },
  {
    category: "Lab",
    question: "What is lab experiment 8?",
    answer:
      "Experiment 8: Draw the Behavioral View — Sequence Diagram for your project.",
    keywords: [
      "experiment 8",
      "lab 8",
      "sequence diagram",
      "behavioral view",
      "uml sequence",
      "sequence diagram lab",
    ],
  },
  {
    category: "Lab",
    question: "What is lab experiment 9?",
    answer:
      "Experiment 9: Design and draw an Activity Diagram for your project.",
    keywords: [
      "experiment 9",
      "lab 9",
      "activity diagram",
      "uml activity",
      "activity diagram lab",
    ],
  },
  {
    category: "Lab",
    question: "What is lab experiment 10?",
    answer:
      "Experiment 10: Design and draw a State Chart Diagram representing different states and transitions of your project.",
    keywords: [
      "experiment 10",
      "lab 10",
      "state chart",
      "state diagram",
      "transitions",
      "states",
      "state chart lab",
    ],
  },

  // ─────────────────────────────────────────────
  // CATEGORY: Faculty
  // ─────────────────────────────────────────────
  {
    category: "Faculty",
    question: "Who is the faculty for this course?",
    answer:
      "The course is taught by Vishnu Prasad Verma. Contact: vishnuprasad.v@srmap.edu.in",
    keywords: [
      "faculty",
      "teacher",
      "professor",
      "who teaches",
      "instructor",
      "faculty name",
      "who is teacher",
    ],
  },
  {
    category: "Faculty",
    question: "How to contact the teacher?",
    answer:
      "You can reach Vishnu Prasad Verma by email at: vishnuprasad.v@srmap.edu.in",
    keywords: [
      "contact teacher",
      "email faculty",
      "reach teacher",
      "mail faculty",
      "how to contact",
      "teacher email",
    ],
  },

  // ─────────────────────────────────────────────
  // CATEGORY: FAQ
  // ─────────────────────────────────────────────
  {
    category: "FAQ",
    question: "What is SRS?",
    answer:
      "SRS stands for Software Requirements Specification. It documents all functional and non-functional requirements of a software system. It is also Lab Experiment 1 in this course.",
    keywords: [
      "srs",
      "software requirements specification",
      "what is srs",
      "requirements document",
      "srs meaning",
    ],
  },
  {
    category: "FAQ",
    question: "What is a flip classroom activity?",
    answer:
      "CLA-3 is a flip classroom activity. The teacher assigns you a topic from the syllabus and you must present it in class. It tests Apply/Analyse level (60% L2). Prepare your topic well and practice your presentation.",
    keywords: [
      "flip classroom",
      "cla3 activity",
      "flip activity",
      "what is flip",
      "flipped classroom",
      "presentation cla",
    ],
  },
  {
    category: "FAQ",
    question: "What is the total marks for the course?",
    answer:
      "The course is out of 100 marks: Theory 60% (CLA1=5, Mid1=10, CLA2=5, CLA3=10, EndSem=30) + Lab 40% (Lab Performance=20, Lab EndSem=20).",
    keywords: [
      "total marks",
      "100",
      "full marks",
      "out of 100",
      "complete marks",
      "total score",
    ],
  },
  {
    category: "FAQ",
    question: "What is DFD?",
    answer:
      "DFD stands for Data Flow Diagram. It visually represents how data flows through a system. In this course, DFDs are covered in Unit 2 (Data Dictionary) and Lab Experiment 2 (Level-0 and Level-1 DFDs).",
    keywords: [
      "dfd",
      "data flow diagram",
      "what is dfd",
      "level 0 dfd",
      "level 1 dfd",
      "dfd meaning",
    ],
  },
  {
    category: "FAQ",
    question: "What is SCM?",
    answer:
      "SCM stands for Software Configuration Management. It involves tracking and controlling changes in software, including version control, change management, and reporting. Covered in Unit 5.",
    keywords: [
      "scm",
      "software configuration management",
      "what is scm",
      "configuration management",
      "version control",
      "change control",
    ],
  },
  {
    category: "FAQ",
    question: "What is SQA?",
    answer:
      "SQA stands for Software Quality Assurance. It is a set of activities ensuring that the software development process and product meet defined quality standards. Covered in Unit 5.",
    keywords: [
      "sqa",
      "software quality assurance",
      "what is sqa",
      "quality assurance",
      "quality standards",
    ],
  },
  {
    category: "FAQ",
    question: "What is white box testing?",
    answer:
      "White box testing (also called glass box or structural testing) tests the internal logic and structure of the code. It includes Basis Path Testing and Control Structure Testing. Covered in Unit 4.",
    keywords: [
      "white box",
      "white box testing",
      "basis path",
      "structural testing",
      "glass box",
      "control structure testing",
    ],
  },
  {
    category: "FAQ",
    question: "What is black box testing?",
    answer:
      "Black box testing tests software functionality without looking at internal code. It includes Regression Testing. The tester focuses on inputs and expected outputs. Covered in Unit 4.",
    keywords: [
      "black box",
      "black box testing",
      "regression testing",
      "functional testing",
      "input output testing",
    ],
  },
  {
    category: "FAQ",
    question: "What is the Agile process?",
    answer:
      "Agile is an iterative and incremental software development approach. It focuses on collaboration, customer feedback, and flexibility. Introduction to Agility and Agile Process are covered in Unit 1.",
    keywords: [
      "agile",
      "agile process",
      "what is agile",
      "iterative",
      "incremental",
      "agile methodology",
    ],
  },
  {
    category: "FAQ",
    question: "What are process models in software engineering?",
    answer:
      "Software process models define structured approaches to software development. Examples include Waterfall, Spiral, V-Model, and Incremental models. These are covered in Unit 1 under Software Process Models.",
    keywords: [
      "process models",
      "waterfall",
      "spiral",
      "v model",
      "incremental model",
      "software development model",
      "sdlc models",
    ],
  },
];

const seedDB = async () => {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || "mongodb://localhost:27017/academic-chatbot",
    );
    console.log("Connected to MongoDB");

    await User.deleteMany();
    await KnowledgeBase.deleteMany();
    await ChatLogs.deleteMany();

    const adminHash = await bcrypt.hash("admin123", 10);
    const studentHash = await bcrypt.hash("student123", 10);

    const admin = await User.create({
      username: "admin",
      passwordHash: adminHash,
      role: "admin",
    });
    const student = await User.create({
      username: "student1",
      passwordHash: studentHash,
      role: "student",
    });
    console.log("Users created:", [admin.username, student.username]);

    const kbs = await KnowledgeBase.insertMany(kbData);
    console.log(`Inserted ${kbs.length} KnowledgeBase entries`);

    console.log("Database seeding completely successful, exiting.");
    process.exit(0);
  } catch (err) {
    console.error("Error in seeding DB:", err);
    process.exit(1);
  }
};

seedDB();
