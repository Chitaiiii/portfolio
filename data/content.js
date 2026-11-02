/**
 * ALL site content lives here. Edit this file to change text, add projects,
 * skills or certifications. The layout reads from these exports, so you never
 * need to touch index.html to add content.
 *
 * Anything set to null or starting with "TODO" is shown on the page as a
 * visible TODO marker until you fill it in.
 */

export const profile = {
  name: "Miguel Angelo S. Hidalgo",
  nameLines: ["Miguel Angelo", "S. Hidalgo"], // how the name breaks in the hero
  nickname: "Migs",
  roles: ["Android Developer", "IoT Builder", "AI-Augmented Engineer"],
  // TODO: swap for your LinkedIn headline if you prefer that wording
  headline:
    "IT student building systems that bridge software, hardware, and AI — from emergency-response apps to IoT alert stations.",
  availability: "Available for OJT / internships",
  program: "BS Information Technology",
  year: "4th year",
  school: "San Beda College Alabang",
  department: "School of Engineering and Technology",
  graduation: "2027",
  capstone: "Capstone team leader · team of 3",
  location: null, // TODO: e.g. "Muntinlupa, Philippines"
  email: "mashidalgo90@gmail.com",
  resume: "assets/Hidalgo_Miguel_Resume.pdf", // null shows "Coming soon"
  birthdate: "2002-07-03", // used to show your current age; {age} in the text below is replaced with it
  photo: "assets/me.webp",
  photoAlt: "Portrait of Miguel Angelo Hidalgo in formal attire",
  about: [
    "Hi, I'm Miguel Angelo Hidalgo, Migs to most people. I'm a {age}-year-old IT student from the Philippines who likes building things that leave the screen: apps that talk to hardware, maps that route real people, and systems that keep working when the connection doesn't.",
    "I'm in my 4th year of BS Information Technology at San Beda College Alabang's School of Engineering and Technology, graduating in 2027. I work across the stack: Android in Kotlin and Jetpack Compose, web systems in Django, Flask and PHP, and Arduino and ESP32 hardware that I wire and solder myself.",
    "My biggest project so far is RescuePH, an emergency-response system I came up with and lead as head developer. It's deployed in Lubao, Pampanga, and I'm still improving it and expanding the rollout. I use Claude as a serious engineering tool, and I review, test and understand everything I ship.",
  ],
  specialties: [
    { title: "Android development", short: "Android", body: "Kotlin, Jetpack Compose, MVVM and Firebase." },
    { title: "Full-stack web systems", short: "Full-stack web", body: "Django, Flask, PHP/MySQL and Supabase/PostGIS." },
    { title: "IoT & embedded hardware", short: "IoT & hardware", body: "Arduino UNO R4 WiFi, ESP32/ESP32-CAM, sensors, relays and soldering." },
    { title: "Maps & geospatial", short: "Maps & geo", body: "OpenStreetMap/OSMDroid, Nominatim, Overpass API and PostGIS queries." },
    { title: "AI-augmented engineering", short: "AI-augmented", body: "Claude Code, prompt engineering, and EasyOCR for computer vision." },
    { title: "Cybersecurity", short: "Cybersecurity", body: "Ethical hacking and security fundamentals, certified by Microsoft, Cisco and Pearson." },
  ],
  links: {
    github: "https://github.com/Chitaiiii",
    linkedin: "https://www.linkedin.com/in/miguel-hidalgo-0a5b702a1/",
  },
};

/**
 * status: "live" | "dev" | "private" | "school"
 * links: each { label, href }. Leave href null to show a TODO instead of a broken link.
 * repo: { href } for public repos, { private: true } for "Private repo — demo on request",
 *       or { note: "..." } for any other short line (e.g. school projects).
 * radar: position of the project's blip on the hero radar (angle in degrees, 0 = top;
 *        r from 0 centre to 1 edge; label = short name). Only featured projects appear there.
 */
export const projects = [
  {
    id: "rescueph",
    featured: true,
    flagship: true,
    title: "RescuePH",
    tagline: "Tap SOS. Your station sends help.",
    // From the RescuePH product site (rescueph-website repo)
    pitch:
      "Sends your exact location and the help you need to the stations near you, then shows you who's coming and how far away they are.",
    summary: "Emergency help from your own community: fire, ambulance, police or your barangay.",
    tags: ["Capstone", "Flagship"],
    stack: ["Kotlin", "MVVM", "Firebase Firestore", "OSMDroid", "Arduino UNO R4 WiFi", "Nominatim", "Overpass API"],
    status: "live",
    statusNote: "Deployed in Lubao, Pampanga · still improving and expanding",
    image: "assets/projects/rescueph.webp",
    imageAlt: "RescuePH station portal showing open emergency requests on a map of Lubao, next to two screens of the RescuePH Android app",
    repo: { private: true },
    links: [{ label: "Product site", href: "https://rescueph-dc1bf.web.app" }],
    caseStudy: {
      // Draft based on what the app does. TODO: sharpen with your capstone's actual problem statement.
      problem:
        "In an emergency, residents need help from the right responders (fire, medical, police or their barangay) fast, and they need it to work even when the connection is poor.",
      architecture: [
        "Android app (Kotlin, MVVM) for residents to report Fire, Medical, Police or Barangay incidents",
        "Firebase Firestore as the real-time backbone for incidents, stations and alerts",
        "Incidents are routed by type to the matching responder stations",
        "Arduino UNO R4 WiFi alert stations raise physical alarms when an incident is assigned",
        "OSMDroid / OpenStreetMap maps, with offline caching and a 911-call fallback when there is no connection",
        "Web portal with map-based station claiming (Nominatim search + Overpass API)",
      ],
      role:
        "I came up with the idea for RescuePH and designed how it works. As team leader and head developer of a 3-person capstone team, I built the backend logic: the dispatch engine that offers each request to the nearest on-duty responders in widening 2 to 25 km rings and then escalates to station alert devices, the Cloud Functions behind notifications, repeat-request labeling and account verification, and the Firestore data model and security rules.",
      challenges: [
        {
          title: "Dropping Azure IoT Hub",
          body:
            "TLS certificate issues on the microcontroller made Azure IoT Hub unreliable, so the stations were moved to a Firestore polling architecture.",
        },
        {
          title: "Proving an alert actually arrived",
          body:
            "A station can't assume a device heard an alarm. Each station polls every 8 seconds, sends a heartbeat every 30 seconds, and confirms every alert through a Cloud Function, so responders can see that it was received.",
        },
      ],
    },
    radar: { angle: 38, r: 0.62, label: "RescuePH" },
  },
  {
    id: "mashly",
    featured: true,
    title: "Mashly",
    pitch: "Map-based discovery of local service providers, with its own design system.",
    stack: ["Kotlin", "Jetpack Compose", "Supabase", "PostGIS", "Firebase Cloud Messaging"],
    status: "dev",
    image: "assets/projects/mashly.webp",
    imageAlt: "Mashly website homepage with service search and categories, next to the Mashly Android app sign-in screen",
    repo: { private: true },
    links: [],
    details:
      "Android app that finds service providers near you on a map. Geospatial queries run in Supabase with PostGIS; push notifications use Firebase Cloud Messaging. The UI uses a custom editorial design system built in Jetpack Compose.",
    radar: { angle: 128, r: 0.72, label: "Mashly" },
  },
  {
    id: "campus-security",
    featured: true,
    title: "Campus Security Incident Report System",
    pitch: "Incident reporting and tracking for San Beda College Alabang campus security.",
    stack: ["PHP", "MySQL", "AJAX", "Chart.js"],
    status: "school",
    image: "assets/projects/campus-security.webp",
    imageAlt: "Campus Security Incident Report System preview (placeholder image)",
    repo: { note: "School project · code not public" },
    links: [],
    details:
      "Web system with role-based access, real-time messaging between reporters and security staff, AJAX incident status updates, and Chart.js analytics dashboards.",
    radar: { angle: 212, r: 0.5, label: "CampusSec" },
  },
  {
    id: "philnational",
    featured: true,
    title: "PhilNational Lines Integrated Business System",
    pitch: "Integrated business system built from a formal SRS: inventory through the general ledger.",
    stack: ["Python", "Django", "SQLite"],
    status: "school",
    image: "assets/projects/philnational.webp",
    imageAlt: "PhilNational Lines Integrated Business System dashboard with inventory, sales and disbursement totals and charts",
    repo: { note: "School project · code not public" },
    links: [],
    details:
      "Django system covering Inventory, Purchasing, Sales & Collection, Disbursement, and General Ledger modules, built against a formal Software Requirements Specification.",
    radar: { angle: 250, r: 0.8, label: "PhilNational" },
  },
  {
    id: "smart-parking",
    featured: true,
    title: "Smart Parking Management System",
    pitch: "License-plate recognition and parking management with ESP32-CAM and Arduino hardware.",
    // TODO: confirm stack. Your brief says Flask; the local ParkingSystem folder uses PyQt6 + OpenCV.
    stack: ["Python", "Flask", "EasyOCR", "ESP32-CAM", "Arduino"],
    status: "dev",
    image: "assets/projects/smart-parking.webp",
    imageAlt: "Smart Parking Management System configuration window showing parking rates and a fee preview table",
    repo: { note: "In development · not public yet" },
    links: [],
    details:
      "ESP32-CAM captures vehicles at the gate, EasyOCR reads the license plate, and Arduino hardware drives the entry/exit mechanism.",
    radar: { angle: 322, r: 0.42, label: "SmartPark" },
  },

  // ---- More projects (from GitHub) ----
  {
    id: "easydata",
    title: "EasyData",
    pitch: "Private team groups for sharing photos and videos, with a team feed and subscriptions.",
    stack: ["Kotlin", "Jetpack Compose", "Hilt", "Firebase", "Cloudflare R2", "Play Billing"],
    status: "private",
    image: "assets/projects/easydata.webp",
    imageAlt: "Three EasyData app screens: a team media feed, a shared tasks database, and a group chat",
    repo: { private: true },
    links: [],
    details:
      "Group-based media sharing for teams: invite codes, leader moderation, likes and comments, direct-to-R2 uploads through signed URLs from a Cloudflare Worker, and a monthly subscription via Google Play Billing.",
  },
  {
    id: "fleur-and-bakerie",
    title: "Fleur & Bakerie",
    pitch: "Website for a home bakery: menu and online order form.",
    stack: ["JavaScript", "HTML", "CSS", "Firebase Hosting"],
    status: "live",
    image: "assets/projects/fleur-and-bakerie.webp",
    imageAlt: "Fleur & Bakerie website menu page with banana muffin cards and prices",
    repo: { private: true },
    links: [{ label: "Live site", href: "https://fleur-and-bakerie.web.app" }],
  },
];

export const claude = {
  intro:
    "I use Anthropic's Claude as an engineering tool, the same way I use a debugger or a compiler. It speeds up the work. I still own every decision and every line that ships.",
  workflow: [
    { step: "Spec", body: "Start from requirements: an SRS, a capstone chapter, or a written feature brief." },
    { step: "Prompt", body: "Turn the spec into a detailed build prompt with constraints, data models and acceptance checks." },
    { step: "Build", body: "Agentic coding with Claude Code across multiple files: features, refactors, debugging." },
    { step: "Review", body: "Read every diff, run it, test it on real devices and hardware, and fix what's wrong." },
    { step: "Ship", body: "Commit what I understand and can explain, then deploy." },
  ],
  specialties: [
    {
      title: "Agentic coding with Claude Code",
      body: "Multi-file features, refactors and debugging sessions across Android, web and backend code.",
    },
    {
      title: "Prompt engineering",
      body: "Writing detailed build specs that turn SRS documents into working systems.",
    },
    {
      title: "Hardware & firmware debugging",
      body: "AI-assisted debugging of Arduino and ESP32 firmware, and of Android apps talking to them.",
    },
    {
      title: "Technical writing",
      body: "Capstone papers, proposals, MOUs and project documentation, drafted with AI and edited by me.",
    },
    {
      title: "Responsible use",
      body: "I review, test and understand every line I ship. AI output is a draft, not a decision.",
    },
  ],
};

export const skills = [
  { group: "Languages", items: ["Kotlin", "Java", "Python", "PHP", "JavaScript", "SQL", "C++ (Arduino)"] },
  { group: "Mobile", items: ["Android", "Jetpack Compose", "MVVM"] },
  { group: "Web / Backend", items: ["Django", "Flask", "PHP", "MySQL", "SQLite", "Supabase / PostGIS", "Firebase"] },
  { group: "Maps & Geo", items: ["OpenStreetMap / OSMDroid", "Nominatim", "Overpass API"] },
  { group: "IoT / Hardware", items: ["Arduino UNO R4 WiFi", "ESP32 / ESP32-CAM", "Sensors", "Relays", "Soldering"] },
  { group: "Security", items: ["Ethical hacking", "Cybersecurity fundamentals", "Security, compliance & identity", "Device configuration & management"] },
  { group: "AI", items: ["Claude / Claude Code", "Prompt engineering", "EasyOCR"] },
];

/** credential: URL to the verification page, or null for a TODO. issued: optional, e.g. "Mar 2026". */
export const certifications = [
  {
    title: "Microsoft Certified: Security, Compliance, and Identity Fundamentals",
    issuer: "Microsoft",
    issued: "Mar 2026",
    credential: "https://www.credly.com/badges/c89e5b6d-b46f-4fe0-970b-41cffe4f244e",
  },
  { title: "Ethical Hacker", issuer: "Cisco", issued: "Feb 2026", credential: "https://www.credly.com/badges/ff1300c0-3421-4e58-9616-9047781edbb1" },
  { title: "IT Specialist – Cybersecurity", issuer: "Pearson", issued: "Mar 2026", credential: "https://www.credly.com/badges/2dcbf8cf-d297-41cc-8c4f-8662800c08ad" },
  { title: "IT Specialist – Artificial Intelligence", issuer: "Pearson", issued: "Feb 2026", credential: "https://www.credly.com/badges/8e4c3e66-5ba6-4813-8796-32d6fb559107" },
  { title: "IT Specialist – Device Configuration and Management", issuer: "Pearson", issued: "May 2024", credential: "https://www.credly.com/badges/1ca5e5ac-1f32-4903-bdef-78fdc819f27d" },
  { title: "IT Specialist – Java", issuer: "Pearson", issued: "Nov 2024", credential: "https://www.credly.com/badges/0e66bd72-4ae3-4903-b9f7-02e58131cbb7" },
  { title: "IT Specialist – Python", issuer: "Pearson", issued: "May 2024", credential: "https://www.credly.com/badges/3df22e5e-cfb1-489a-871d-cf113dd068f0" },
];

/** date is optional; leave it out and the entry shows without one. */
export const timeline = [
  { title: "Started BS Information Technology", body: "San Beda College Alabang, School of Engineering and Technology." },
  { title: "Capstone: RescuePH", body: "Leading a 3-person team building an emergency-response system with IoT alert stations." },
  { title: "RescuePH deployed in Lubao, Pampanga", body: "The emergency-response system is deployed in Lubao, Pampanga. Improvements and a wider rollout are ongoing." },
  { date: "2027", title: "Expected graduation", body: "BS Information Technology." },
];
