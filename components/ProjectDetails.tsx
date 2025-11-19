
import React from 'react';
import { type Project } from '../types';
import { GithubIcon, CodeIcon, ChevronRightIcon, ArrowLeftIcon } from './icons';

interface ProjectDetailsProps {
  project: Project;
  onGoBack: () => void;
}

export const ProjectDetails: React.FC<ProjectDetailsProps> = ({ project, onGoBack }) => {

  const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-surface-mid p-6 rounded-lg border border-primary/30">
      <h2 className="text-xl font-bold text-primary mb-4">{title}</h2>
      {children}
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto animate-fade-in-up">
      <header className="sticky top-0 z-10 p-4 bg-background/80 backdrop-blur-sm border-b border-primary/30">
        <button
          onClick={onGoBack}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-text-main bg-surface-mid/60 rounded-lg hover:bg-surface-mid transition-all"
        >
          <ArrowLeftIcon />
          <span>Back to Chat</span>
        </button>
      </header>
      
      <main className="flex-1 p-4 md:p-8">
        {/* Hero Section */}
        <div className="text-center py-8 md:py-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-primary">{project.title}</h1>
          <p className="mt-4 text-lg md:text-xl text-text-main/70 max-w-3xl mx-auto">{project.subtitle}</p>
        </div>

        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Section title="About the Project">
              <div className="space-y-4 text-text-main">
                <p><strong className="text-primary/80">Problem:</strong> {project.about.problem}</p>
                <p><strong className="text-primary/80">Objective:</strong> {project.about.objective}</p>
                <p><strong className="text-primary/80">Solution:</strong> {project.about.solution}</p>
              </div>
            </Section>

            <Section title="Key Features">
              <ul className="space-y-3">
                {project.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-primary mr-3 mt-1"><ChevronRightIcon /></span>
                    <span className="text-text-main">{feature}</span>
                  </li>
                ))}
              </ul>
            </Section>
            
            <Section title="Workflow / Architecture">
                 <ul className="space-y-3">
                    {project.workflow.map((step, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-primary font-bold mr-3">{index + 1}.</span>
                        <span className="text-text-main">{step}</span>
                      </li>
                    ))}
                  </ul>
            </Section>

          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <Section title="Technologies Used">
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((tech, index) => (
                  <span key={index} className="bg-surface-light text-primary text-sm font-medium px-3 py-1 rounded-full flex items-center gap-2">
                    <CodeIcon /> {tech}
                  </span>
                ))}
              </div>
            </Section>
            
            {project.githubUrl && (
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="block w-full text-center bg-surface-light hover:brightness-110 text-text-main font-bold py-3 px-4 rounded-lg transition-all duration-200 shadow-lg flex items-center justify-center gap-3">
                    <GithubIcon /> View on GitHub
                </a>
            )}

            <Section title="Screenshots / Demo">
                <div className="grid grid-cols-2 gap-3">
                    {project.images.map((img, index) => (
                        <img key={index} src={img} alt={`${project.title} screenshot ${index+1}`} className="rounded-md object-cover aspect-video bg-surface-light" />
                    ))}
                </div>
            </Section>
          </div>
        </div>
      </main>
    </div>
  );
};