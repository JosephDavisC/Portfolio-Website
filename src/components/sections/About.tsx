import React from "react";
import { m } from "framer-motion";
import { MapPin, Code2 } from "lucide-react";
import MiniJoe from "@/components/shared/MiniJoe";

interface Skill {
  name: string;
  displayName?: string;
  icon: string;
}

// devicon (jsdelivr) helper; CSP already allows cdn.jsdelivr.net for img-src
const dv = (p: string) => `https://cdn.jsdelivr.net/npm/devicon@2.17.0/icons/${p}.svg`;

const skillGroups: { label: string; items: Skill[] }[] = [
  {
    label: "Languages",
    items: [
      { name: "Python", icon: dv("python/python-original") },
      { name: "TypeScript", displayName: "TS", icon: dv("typescript/typescript-original") },
      { name: "JavaScript", displayName: "JS", icon: dv("javascript/javascript-original") },
      { name: "Go", icon: dv("go/go-original") },
      { name: "Java", icon: dv("java/java-original") },
      { name: "C#", icon: dv("csharp/csharp-original") },
      { name: "C++", icon: dv("cplusplus/cplusplus-original") },
      { name: "R", icon: dv("r/r-original") },
    ],
  },
  {
    label: "AI & Data",
    items: [
      { name: "OpenAI", icon: "/images/tech/openai.svg" },
      { name: "Claude", icon: "/images/tech/claude.svg" },
      { name: "Gemini", icon: "/images/tech/gemini.svg" },
      { name: "Google Cloud", displayName: "GCP", icon: dv("googlecloud/googlecloud-original") },
      { name: "BigQuery", icon: "/images/tech/bigquery.svg" },
      { name: "Tableau", icon: "/images/tech/tableau.svg" },
      { name: "MySQL", icon: dv("mysql/mysql-original") },
    ],
  },
  {
    label: "Web & Design",
    items: [
      { name: "React", icon: dv("react/react-original") },
      { name: "Next.js", displayName: "Next", icon: dv("nextjs/nextjs-original") },
      { name: "Node.js", displayName: "Node", icon: dv("nodejs/nodejs-original") },
      { name: "Tailwind", icon: dv("tailwindcss/tailwindcss-original") },
      { name: "HTML", icon: dv("html5/html5-original") },
      { name: "CSS", icon: dv("css3/css3-original") },
      { name: "Figma", icon: dv("figma/figma-original") },
    ],
  },
  {
    label: "Cloud & Tools",
    items: [
      { name: "AWS", icon: dv("amazonwebservices/amazonwebservices-original-wordmark") },
      { name: "Git", icon: dv("git/git-original") },
      { name: "FastAPI", icon: dv("fastapi/fastapi-original") },
      { name: "Flask", icon: dv("flask/flask-original") },
      { name: "Unity", icon: dv("unity/unity-original") },
    ],
  },
];

export default function About() {
  return (
    <section id="about" className="py-10 sm:py-16 px-6 bg-paper-dark">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <m.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          viewport={{ once: true }}
          className="text-center mb-8 sm:mb-12"
        >
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-heading font-bold mb-6 text-espresso">
            From Jakarta to{" "}
            <span className="relative inline-block">
              Seattle
              <svg
                className="absolute -bottom-2 left-0 w-full h-3"
                viewBox="0 0 200 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 8C30 4 60 10 100 6C140 2 170 9 198 5"
                  className="stroke-court dark:stroke-[#60A5FA] transition-colors duration-300"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>
          <p className="text-espresso/60 text-base sm:text-xl max-w-3xl mx-auto leading-relaxed font-mono">
            Jakarta to Seattle, Bellevue College to UW, and a lot of shipped work in between.
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-7">
            {["UW Informatics", "Class of 2027", "Seattle, WA"].map((stat) => (
              <span
                key={stat}
                className="px-3.5 py-1.5 text-xs font-mono font-medium bg-court/15 dark:bg-[#60A5FA]/15 text-court-dark dark:text-[#60A5FA] rounded-full border-2 border-court/40 dark:border-[#60A5FA]/40"
              >
                {stat}
              </span>
            ))}
          </div>
        </m.div>

        {/* Two Column Cards */}
        <div className="grid md:grid-cols-2 gap-5 sm:gap-8">
          {/* The Journey Card */}
          <m.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
            viewport={{ once: true }}
            className="card-brutal p-5 sm:p-8 md:p-10"
          >
            <header className="flex items-center mb-5">
              <div className="w-12 h-12 rounded-full bg-court/20 dark:bg-[#60A5FA]/20 border-2 border-court dark:border-[#60A5FA] flex items-center justify-center mr-4">
                <MapPin className="h-6 w-6 text-court-dark dark:text-[#60A5FA]" />
              </div>
              <h3 className="text-2xl font-heading font-semibold text-espresso">The Journey</h3>
              <MiniJoe className="ml-auto -mt-6 -mb-2 md:-mt-8 h-24 md:h-28" />
            </header>

            <div className="space-y-4 text-espresso/80 leading-relaxed text-base sm:text-[17px]">
              <p>
                I build technology that augments human judgment instead of replacing it. Trust in an AI system does not come from a high confidence score. It comes from clear boundaries, honest limits, and behavior people can predict.
              </p>
              <p>
                Originally from Jakarta, Indonesia. I moved to Seattle at 15, accelerated through a high school completion program at Bellevue College, and entered the University of Washington's Informatics program as a junior.
              </p>
              <p>
                Right now I'm building Cateroute with my cofounder Jess, software that keeps catering and banquet teams in sync, from the order to cleanup. Before that, I shipped full-stack features and semantic search at Whitespace Solutions and built AI automation for cybersecurity at Sector. The through line is AI ethics, human-computer interaction, and tools people actually use.
              </p>
            </div>
          </m.article>

          {/* Core Skills Card */}
          <m.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.5, delay: 0.1, type: "spring", stiffness: 200 }}
            viewport={{ once: true }}
            className="card-brutal p-5 sm:p-8 md:p-10 relative overflow-hidden"
          >
            {/* Floating Chibi */}
            <m.img
              src="/images/chibis/jo_stress.webp"
              alt="Stressed Joe learning all these technologies"
              className="absolute top-2 right-2 w-14 h-14 sm:top-4 sm:right-4 sm:w-20 sm:h-20 md:w-24 md:h-24 pointer-events-none"
              animate={{
                rotate: [-5, 5, -5],
                y: [0, -8, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />

            <header className="flex items-center mb-5 relative z-10">
              <div className="w-12 h-12 rounded-full bg-espresso/10 border-2 border-espresso flex items-center justify-center mr-4">
                <Code2 className="h-6 w-6 text-espresso" />
              </div>
              <h3 className="text-2xl font-heading font-semibold text-espresso">What I build with</h3>
            </header>

            <p className="hidden sm:block text-espresso/60 mb-6 relative z-10 font-mono text-sm">
              Technologies I work with for school, side projects, and internships.
            </p>

            <div className="space-y-3 relative z-10">
              {skillGroups.map((group) => (
                <div key={group.label}>
                  <p className="text-[10px] font-mono font-semibold uppercase tracking-widest text-espresso/40 dark:text-slate-500 mb-1.5">
                    {group.label}
                  </p>
                  <div className="grid grid-cols-8 sm:grid-cols-7 lg:grid-cols-8 gap-1 sm:gap-1.5">
                    {group.items.map((skill, index) => (
                      <m.div
                        key={skill.name}
                        initial={{ opacity: 0, scale: 0.96 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        whileHover={{ scale: 1.04, transition: { duration: 0.15, ease: [0.22, 1, 0.36, 1] } }}
                        transition={{
                          duration: 0.25,
                          delay: Math.min(index * 0.02, 0.15),
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        viewport={{ once: true }}
                        className="group/skill flex items-center justify-center aspect-square rounded-lg border border-black/10 bg-white hover:border-black/25 hover:shadow-brutal-sm transition-[border-color,box-shadow] duration-200"
                        title={skill.name}
                      >
                        <img
                          src={skill.icon}
                          alt={`${skill.name} logo`}
                          className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0"
                        />
                      </m.div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </m.article>
        </div>
      </div>
    </section>
  );
}
