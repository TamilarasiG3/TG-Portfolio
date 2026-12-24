// Only confirmed facts. Every optional field is hidden when empty. Add github/demo/image only when real.
export type Proj = { id: string; title: string; category: string; description?: string; stack?: string[]; features?: string[]; contribution?: string; flow?: string[]; github?: string; demo?: string; image?: string };
export const projects: Proj[] = [
  { id: "retail", title: "Retail Inventory Management System", category: "Data Analytics", description: "Inventory analysis of a retail dataset, built during my Data Science internship at Big Bucks Innovation.", stack: ["Power BI"], features: ["Data cleaning and preprocessing", "Exploratory Data Analysis", "Inventory analysis", "Charts and visualizations", "Power BI dashboard"], flow: ["Retail dataset", "Cleaning & preprocessing", "EDA & inventory analysis", "Power BI dashboard"] },
  { id: "todo", title: "Todo Backend", category: "Backend Development", description: "A todo backend built with Spring Boot and PostgreSQL.", stack: ["Spring Boot", "PostgreSQL"], flow: ["Spring Boot backend", "PostgreSQL database"] },
  { id: "tmms-lms", title: "TMMS Learning Management Portal", category: "Software Development", description: "A learning management platform project." },
  { id: "course", title: "Course Registration System", category: "Software Development" },
  { id: "bank", title: "Bank/ATM Management System", category: "Software Development" },
  { id: "taxi", title: "Taxi Booking System", category: "Software Development" },
  { id: "hirex", title: "HireX", category: "Software Development" },
  { id: "shinobi", title: "ShinobiFashion", category: "Digital Marketing", description: "An anime-inspired fashion and affiliate marketing project focused on content creation, organic marketing, audience development and product promotion." },
  { id: "tmms-study", title: "TMMS Learnings & Study Point", category: "Digital Marketing", description: "A local education business marketing project: digital presence improvement and Google Business Profile optimization." },
];
export const inProgress: string[] = [];
