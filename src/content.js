export const skillrackProfile = 'http://www.skillrack.com/profile/485859/299f58ff58ba48eda25ff9981fc3a0727edaa593'
export const leetcode = 'https://leetcode.com/u/Ssanjula2007/'
export const email = 'san20jula2007@gmail.com'
export const github = 'https://github.com/Sanjula-20'
export const linkedin = 'https://www.linkedin.com/in/sanjula-s-1066a6321'
export const portrait = '/assets/profile/sanjula-portrait.png'
export const homeIntro = 'I’m Sanjula, a Computer Science and Engineering student who turns everyday challenges into thoughtful software. From building StudyShield’s AI-assisted learning tools to developing campus lab booking workflows, I enjoy bringing together clean interfaces, reliable backends, and a curiosity for how people use technology.'
export const resume = '/assets/resume/sanjula-resume.pdf'
export const resumePreview = '/assets/resume/sanjula-resume.webp'
export const certificateImages = {
  'NASA Space Apps Challenge': '/assets/certificates/certificate-10.webp',
  EmpowerHER: '/assets/certificates/certificate-05.webp',
  'IIT Bombay FOSSEE–AAI Geospatial Mapathon': '/assets/certificates/certificate-07.webp',
  'NPTEL Discipline Star': '/assets/certificates/certificate-22.webp',
  'NPTEL Technical English': '/assets/certificates/certificate-16.webp',
  'Logic Ladder': '/assets/certificates/certificate-01.webp',
  'Blend Coding': '/assets/certificates/certificate-04.webp',
}

export const projects = [
  {
    id: 'studyshield', name: 'StudyShield AI', type: 'AI / Education', color: '#9d93ff', status: 'Web + Android integration',
    summary: 'A web-first learning platform combining structured focus sessions, AI tutoring, study notes and learning assessments, with native Android distraction controls.',
    problem: 'Students need help maintaining concentration and evaluating learning progress alongside basic timers and app blocking.',
    solution: 'Students configure a topic and duration, use the tutor and learning resources during a session, then assess their understanding. Device-level blocking requires supported Android permissions.',
    features: ['Topic-based focus sessions and live timer', 'Android accessibility-based distraction controls', 'AI tutor and study notes', 'Educational video search', 'Post-session learning assessments'],
    stack: ['React', 'Vite', 'Kotlin', 'Node.js', 'Express.js', 'MongoDB', 'JWT'],
    architecture: [['React web', 'Android integration'], ['Express API', 'Kotlin focus service'], ['MongoDB', 'AI services']],
    contribution: 'Authored changes to focus sessions, assessments, analytics and AI tutoring, and prepared the web app for deployment.',
    source: github + '/StudyShield-AI', demo: 'https://studyshield-fq03.onrender.com',
    screenshots: [
      { src: '/assets/projects/studyshield/sign-in.webp', label: 'StudyShield web · Sign in' },
      { src: '/assets/projects/studyshield/sign-in-mobile.webp', label: 'StudyShield web · Sign in on mobile' },
    ],
  },
  {
    id: 'lab-management', name: 'NEC Lab Management System', type: 'Full stack / Campus', color: '#78cafd', status: 'Team project',
    summary: 'A role-based campus laboratory management platform for lab and equipment bookings, incident reporting, training calendars and activity tracking.',
    problem: 'Lab staff and students need to coordinate shared rooms and equipment without conflicting reservations or fragmented incident records.',
    solution: 'A role-based portal brings equipment inventories, lab capacity, reservations and notifications into one workflow.',
    features: ['Email OTP and Google OAuth', 'Student, faculty and admin access', 'Lab and equipment reservations', 'Incident reporting and notifications', 'Calendar, training and activity dashboards'],
    stack: ['React', 'Vite', 'Tailwind CSS', 'Node.js', 'Express.js', 'Sequelize', 'MySQL', 'PostgreSQL'],
    architecture: [['React portal'], ['Express API', 'OTP / OAuth'], ['Sequelize', 'SQL database']],
    contribution: 'Booking and capacity logic, entire-lab reservations, notification and reporting updates, role permissions and database migrations.',
    source: github + '/Lab-Management-MERN', screenshots: [
      { src: '/assets/projects/lab-management/sign-in.webp', label: 'Lab Management · Sign in' },
      { src: '/assets/projects/lab-management/sign-in-mobile.webp', label: 'Lab Management · Sign in on mobile' },
      { src: '/assets/projects/lab-management/home.webp', label: 'Lab Management · Campus landing page' },
    ],
  },
  {
    id: 'spacebioexplorer', name: 'SpaceBioExplorer', type: 'Science / Exploration', color: '#bf9aff', status: 'Global Nominee · 2025',
    summary: 'A NASA Space Apps Challenge platform that helps students, researchers and enthusiasts discover space biology studies through intelligent search and interactive visualizations.',
    problem: 'Space biology research can be difficult to navigate for readers outside the field.',
    solution: 'The interface brings research search, AI-powered assistance and visual exploration together in a single discovery experience.',
    features: ['Intelligent research search', 'AI-powered research assistance', 'Interactive data visualizations', 'Space biology knowledge discovery'],
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'shadcn/ui'], architecture: [['Research resources'], ['Discovery and exploration'], ['Reader-facing visualizations']],
    contribution: 'Contributed to software development, feature implementation and research. The project README also records my work on storytelling and user impact.',
    source: github + '/NASA-SpaceBioExplorer', screenshots: [
      { src: '/assets/projects/spacebioexplorer/paper-explorer.webp', label: 'SpaceBioExplorer · Research paper explorer' },
      { src: '/assets/projects/spacebioexplorer/paper-explorer-mobile.webp', label: 'SpaceBioExplorer · Research paper explorer on mobile' },
    ],
  },
  {
    id: 'empowerher', name: 'EmpowerHER', type: 'Civic tech / Safety', color: '#ff9cbd', status: 'Top 19 / 370 teams',
    summary: 'A women’s safety mobile prototype developed for the Thoothukudi Police hackathon, with SOS alerts, live location sharing and emergency contact management.',
    problem: 'People may need to assess an unfamiliar route or reach trusted contacts quickly in an emergency.',
    solution: 'The concept combines location-aware safety information with a quick path to emergency assistance.',
    features: ['SOS alert design', 'Live location sharing design', 'Emergency contact management', 'Safety resources'],
    stack: ['Figma'], architecture: [['Mobile prototype'], ['Location sharing', 'Contact management'], ['Emergency assistance']],
    contribution: 'Contributed to the UI/UX prototype and its safety impact narrative.',
    source: github + '/EmpowerHER-Womens-Safety-App', prototype: 'https://www.figma.com/proto/2lYSQRa44xV4bKj5ErOASM', screenshots: [
      { src: '/assets/projects/empowerher/home.png', label: 'Figma prototype · Home' },
      { src: '/assets/projects/empowerher/sos.png', label: 'Figma prototype · SOS' },
      { src: '/assets/projects/empowerher/emergencycontacts.png', label: 'Figma prototype · Emergency contacts' },
    ],
  },
  {
    id: 'hospital-management', name: 'Hospital Management System', type: 'Healthcare / Platform', color: '#78eed7', status: '10-member team',
    summary: 'Kizuna is a collaborative multispeciality hospital system with a React web portal, role-specific mobile apps and a shared NestJS API backed by PostgreSQL.',
    problem: 'Clinical and administrative teams need shared records and consistent permissions across different workflows and devices.',
    solution: 'Role-specific web and mobile clients share a REST API, authentication and a common database.',
    features: ['Clinical and administrative web portals', 'Patient, nurse and ambulance mobile experiences', 'Shared API contracts and validation', 'Role permissions and audit logging'],
    stack: ['React', 'Vite', 'Tailwind CSS', 'React Native', 'Expo', 'NestJS', 'TypeScript', 'PostgreSQL', 'Prisma'],
    architecture: [['React web', 'Expo mobile'], ['NestJS API', 'Shared contracts'], ['Prisma', 'PostgreSQL']],
    contribution: 'Authored super-admin dashboard and reporting improvements and contributed patient self-service and doctor mobile workflows. The wider hospital platform is a 10-member team project.',
    source: 'https://github.com/lakshmipriya-14/HMS', screenshots: [
      { src: '/assets/projects/hospital-management/sign-in.webp', label: 'HMS web · Sign in' },
      { src: '/assets/projects/hospital-management/sign-in-mobile.webp', label: 'HMS web · Sign in on mobile' },
    ],
  },
  {
    id: 'cbcs', name: 'CBCS Faculty Allocation System', type: 'Full stack / Academics', color: '#f9c583', status: 'Team project',
    summary: 'A Choice Based Credit System portal coordinating student registration, course and faculty selection, and administrative allocation workflows.',
    problem: 'Course selection and faculty allocation require coordinated workflows across students, faculty and administrators.',
    solution: 'A shared academic portal centralizes registration and faculty allocation with role-based access.',
    features: ['Student registration', 'Course and faculty selection', 'Administrative workflows', 'Role-based authentication'],
    stack: ['React', 'Node.js', 'Express.js', 'MySQL', 'JWT', 'bcrypt'],
    architecture: [['React portal'], ['Express API', 'JWT / bcrypt'], ['MySQL']],
    contribution: 'Authored student and admin authentication, password-change and allocation-session APIs, teacher CRUD and student registration changes. The current checkout uses MySQL following a migration.',
    source: 'https://github.com/C-Harini/NEC_CBCS', screenshots: [
      { src: '/assets/projects/cbcs/home.webp', label: 'NEC CBCS · Faculty allocation portal' },
      { src: '/assets/projects/cbcs/home-mobile.webp', label: 'NEC CBCS · Faculty allocation portal on mobile' },
    ],
  },
]

export const skills = {
  Programming: ['C', 'C++', 'Java', 'Python'],
  Frontend: ['HTML', 'CSS', 'JavaScript', 'React', 'Vite', 'Tailwind CSS'],
  Backend: ['Node.js', 'Express.js', 'REST APIs', 'JWT'],
  Database: ['MongoDB', 'MySQL', 'PostgreSQL'],
  Mobile: ['Flutter', 'Dart', 'Kotlin'],
  'AI / Data': ['TensorFlow', 'PyTorch', 'OpenCV', 'OCR', 'XGBoost', 'Power BI'],
  Tools: ['Git', 'GitHub', 'Docker', 'VS Code', 'Postman', 'Figma'],
}

export const achievements = [
  ['NASA Space Apps Challenge', 'Global Nominee · 2025', 'SpaceBioExplorer was selected as a Global Nominee in the NASA Space Apps Challenge.', 'spacebioexplorer'],
  ['EmpowerHER', 'Top 19 / 370 teams', 'EmpowerHER reached the final 19 teams in the CyberHackathon women’s safety competition.', 'empowerher'],
  ['AI Relay Coding Competition', 'Second place', 'Second place in the AI Relay Coding Competition.'],
  ['IIT Bombay FOSSEE–AAI Geospatial Mapathon', 'Notable Participant', 'Recognized as a Notable Participant in the IIT Bombay FOSSEE–AAI Geospatial Mapathon.'],
  ['NPTEL Discipline Star', 'Discipline Star', 'Recognized as an NPTEL Discipline Star.'],
  ['NPTEL Technical English', 'Elite · 81%', 'Earned an Elite certificate with a consolidated score of 81%.'],
  ['Logic Ladder', 'Second place', 'Placed second in the Logic Ladder event at National Engineering College.'],
  ['Blend Coding', 'First place', 'Placed first in Blend Coding at CyberSentinel 2025.'],
]

export const milestones = [
  ['2028 · Expected graduation', 'Computer Science and Engineering', 'B.E. at National Engineering College, Kovilpatti. Current CGPA 9.05.'],
  ['Hackathon', 'EmpowerHER', 'Explored women’s safety through location-aware emergency support. The team placed in the top 19 out of 370.', 'empowerher'],
  ['2025', 'NASA Space Apps Challenge', 'Collaborated on SpaceBioExplorer to make space biology research approachable. The submission earned Global Nominee recognition.', 'spacebioexplorer'],
  ['Team development', 'CBCS Faculty Allocation', 'Worked on authentication and backend APIs for academic registration and faculty selection.', 'cbcs'],
  ['Team development', 'NEC Lab Management', 'Worked across booking, capacity, reports, notifications and permissions for campus laboratories.', 'lab-management'],
  ['Applied AI', 'StudyShield AI', 'Brought focus tools, learning resources and AI assistance together in a cross-platform study workspace.', 'studyshield'],
]
