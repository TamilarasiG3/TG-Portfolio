export const skillGroups = [
  { title: "Data Analytics", icon: "data", note: "Preparing, exploring and visualizing data.", items: ["Python", "SQL", "Excel", "Data Cleaning", "Data Preprocessing", "Exploratory Data Analysis", "Data Visualization", "Power BI"] },
  { title: "Digital Marketing", icon: "mkt", note: "Building visibility and organic growth.", items: ["SEO", "Social Media Marketing", "Social Media Management", "Content Creation", "Google Business Profile Optimization", "Digital Marketing Strategy", "Organic Growth"] },
  { title: "Backend Development", icon: "server", note: "Java and Spring based APIs and databases.", items: ["Java", "Spring Boot", "Spring Security", "REST APIs", "JWT Authentication", "MySQL", "PostgreSQL", "Git and GitHub", "Postman", "Swagger"] },
  { title: "Foundations", icon: "layers", note: "Core computer science concepts.", items: ["Object-Oriented Programming", "DBMS", "Data Structures and Algorithms"] },
];
// Add date / image (file in /public/certificates) / url only when verified.
export type Cert = { title: string; issuer: string; category: string; note?: string; date?: string; image?: string; url?: string };
export const certifications: Cert[] = [
  { title: "Python", issuer: "HackerRank", category: "Programming" },
  { title: "SQL (Basic)", issuer: "HackerRank", category: "Programming" },
  { title: "Java (Basic)", issuer: "HackerRank", category: "Programming" },
  { title: "AWS Virtual Experience Program", issuer: "Forage", category: "Cloud and Technical Skills", note: "Data analytics simulation" },
  { title: "Career Skills in Data Analytics", issuer: "LinkedIn Learning", category: "Data Analytics" },
  { title: "Excel Data Analysis", issuer: "Coursera", category: "Data Analytics" },
  { title: "The Joy of Computing Using Python", issuer: "NPTEL", category: "Programming" },
];
export const focus = ["Java Development", "Backend Engineering", "Data Analytics", "Digital Marketing", "Software Development", "Entrepreneurship"];
export const roadmap = ["Strengthen programming fundamentals", "Build real-world backend applications", "Improve data analytics skills", "Gain practical digital marketing experience", "Work on meaningful technical projects", "Grow towards entrepreneurship"];
export const achievements = [
  { title: "Smart India Hackathon (SIH)", detail: "Participated in Smart India Hackathon (SIH).", badge: "Participation" },
  { title: "Multiple Hackathons", detail: "Participated in multiple hackathons, including internal college hackathon events.", badge: "Participation" },
  { title: "Business Auction Competition", detail: "A business competition organized by the MBA Department. This was not a hackathon.", badge: "Second Prize", organizer: "MBA Department", prize: "₹1,500" },
];
