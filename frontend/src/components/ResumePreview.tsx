import React from 'react';

interface ResumePreviewProps {
  title: string;
  templateUsed: string;
  pageFormat?: '1-page' | '2-page';
  activePage?: 1 | 2 | 'both';
  content: {
    skills?: string[];
    education_details?: string;
    experience_details?: string;
    project_details?: string;
    certificates_details?: string;
    internships_details?: string;
    achievements_details?: string;
    custom_section_heading?: string;
    custom_section_content?: string;
    avatar_base64?: string;
  };
  fullName?: string;
  email?: string;
  phone?: string;
  location?: string;
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  title,
  templateUsed = 'classic',
  pageFormat = '1-page',
  activePage = 'both',
  content,
  fullName = "Your Name",
  email = "email@example.com",
  phone = "+000000000",
  location = "Location"
}) => {
  const is2Page = pageFormat === '2-page';
  const showPage1 = !is2Page || activePage === 1 || activePage === 'both';
  const showPage2 = is2Page && (activePage === 2 || activePage === 'both');
  const initial = (fullName || 'U').substring(0, 2).toUpperCase();

  // Rich defaults for Page 2 so it never looks empty
  const defaultCerts = content.certificates_details || "• AWS Certified Solutions Architect / Developer Associate\n• Professional Scrum Master (PSM I)\n• Google Cloud Certified Professional Cloud Architect";
  const defaultAchievements = content.achievements_details || "• Awarded Best Innovation at Regional Hackathon 2024 (1st place out of 150+ teams).\n• Recognized with Corporate Excellence Award for optimizing system uptime to 99.98%.\n• Published technical whitepaper on Scalable Cloud Microservices Architecture.";
  const defaultCustom = content.custom_section_content || "• Open Source Contributor to modern web developer tooling and libraries.\n• Active speaker and mentor at tech community meetups and university career workshops.\n• Member of Association for Computing Machinery (ACM).";
  const customHeading = content.custom_section_heading || "Leadership & Community Engagement";

  // Helper for skill badges
  const renderSkillChips = (variant: 'indigo' | 'slate' | 'emerald' | 'amber' | 'cyan' | 'minimal' | 'mono' = 'indigo') => {
    if (!content.skills || content.skills.length === 0) {
      return <p className="text-xs italic text-slate-400">No skills added.</p>;
    }
    const colorStyles = {
      indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      slate: 'bg-slate-800 text-slate-200 border-slate-700',
      emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      amber: 'bg-amber-50 text-amber-800 border-amber-200',
      cyan: 'bg-cyan-50 text-cyan-800 border-cyan-200',
      minimal: 'bg-slate-100 text-slate-700 border-slate-200',
      mono: 'bg-slate-900 text-emerald-400 border-emerald-500/30 font-mono',
    };

    return (
      <div className="flex flex-wrap gap-1.5 mt-1">
        {content.skills.map((s, i) => (
          <span key={i} className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide border ${colorStyles[variant]}`}>
            {s}
          </span>
        ))}
      </div>
    );
  };

  // Section Header Component
  const SectionTitle: React.FC<{ title: string; variant?: 'classic' | 'modern' | 'minimal' | 'executive' | 'dev' | 'startup' | 'creative' }> = ({ title: secTitle, variant = 'classic' }) => {
    if (variant === 'modern') {
      return (
        <div className="flex items-center gap-2 border-b-2 border-indigo-600 pb-1 mb-2.5">
          <div className="h-2 w-2 rounded-full bg-indigo-600"></div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">{secTitle}</h3>
        </div>
      );
    }
    if (variant === 'minimal') {
      return (
        <div className="border-b border-slate-300 pb-1 mb-2 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-800">{secTitle}</h3>
          <span className="text-[9px] font-mono text-slate-400">///</span>
        </div>
      );
    }
    if (variant === 'executive') {
      return (
        <div className="border-b border-amber-600/40 pb-1 mb-2.5 flex items-center gap-2">
          <div className="h-3 w-1 bg-amber-600"></div>
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">{secTitle}</h3>
        </div>
      );
    }
    if (variant === 'dev') {
      return (
        <div className="bg-slate-100 px-2 py-1 rounded border-l-4 border-emerald-500 mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-800">{`<${secTitle} />`}</h3>
        </div>
      );
    }
    if (variant === 'startup') {
      return (
        <div className="border-b-2 border-teal-500 pb-1 mb-2.5 flex items-center gap-1.5">
          <span className="text-teal-600 font-black text-xs">#</span>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">{secTitle}</h3>
        </div>
      );
    }
    if (variant === 'creative') {
      return (
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 border-b border-indigo-100 pb-1 mb-2">
          {secTitle}
        </h3>
      );
    }
    // Classic Ivy League
    return (
      <div className="text-center border-b border-slate-400 pb-0.5 mb-2">
        <h3 className="text-xs font-serif font-bold uppercase tracking-widest text-slate-900">{secTitle}</h3>
      </div>
    );
  };

  /* ══════════════════════════════════════════════════════════════
     TEMPLATE 1: MODERN TWO-COLUMN TECH (Silicon Valley Style)
     ══════════════════════════════════════════════════════════════ */
  if (templateUsed === 'creative' || templateUsed === 'modern-tech' || templateUsed === 'tpl-1' || templateUsed === 'tpl-5') {
    return (
      <div className="w-full space-y-6 font-sans text-slate-800">
        
        {/* PAGE 1 SHEET */}
        {showPage1 && (
          <div className="w-full bg-white border border-slate-200 shadow-md rounded-2xl overflow-hidden flex flex-col md:flex-row min-h-[680px]">
            {/* Left Dark Sidebar */}
            <div className="w-full md:w-[35%] bg-slate-950 text-slate-200 p-6 flex flex-col gap-5 select-none">
              <div className="text-center md:text-left">
                {content.avatar_base64 ? (
                  <img src={content.avatar_base64} alt="avatar" className="h-20 w-20 rounded-2xl object-cover mb-3 border-2 border-indigo-400 shadow-lg mx-auto md:mx-0" />
                ) : (
                  <div className="h-14 w-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-xl mb-3 shadow-lg mx-auto md:mx-0">
                    {initial}
                  </div>
                )}
                <h2 className="text-xl font-black text-white leading-tight">{fullName}</h2>
                <p className="text-[11px] text-indigo-400 font-extrabold uppercase mt-1 tracking-wider">{title}</p>
              </div>

              {/* Contact */}
              <div className="space-y-1.5 border-t border-slate-800 pt-3">
                <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Contact Info</h4>
                <p className="text-xs text-slate-300 break-all">✉️ {email}</p>
                <p className="text-xs text-slate-300">📞 {phone}</p>
                <p className="text-xs text-slate-300">📍 {location}</p>
              </div>

              {/* Skills */}
              <div className="space-y-1.5 border-t border-slate-800 pt-3">
                <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Skills & Tools</h4>
                {renderSkillChips('slate')}
              </div>

              {/* Education */}
              <div className="space-y-1.5 border-t border-slate-800 pt-3">
                <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Education</h4>
                <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">{content.education_details || 'B.S. in Computer Science\nUniversity of Technology (2020 - 2024)'}</p>
              </div>
            </div>

            {/* Right Main Body */}
            <div className="w-full md:w-[65%] p-7 space-y-5 bg-white">
              <div>
                <SectionTitle title="Work History & Experience" variant="creative" />
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                  {content.experience_details || 'Software Engineer | Tech Corp (2023 - Present)\n- Spearheaded backend microservices development, improving API response times by 35%.\n- Integrated modern frontend interfaces using React, TypeScript, and state workflows.'}
                </p>
              </div>

              {content.internships_details && (
                <div>
                  <SectionTitle title="Internship Experience" variant="creative" />
                  <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.internships_details}</p>
                </div>
              )}

              <div>
                <SectionTitle title="Key Projects & Architecture" variant="creative" />
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                  {content.project_details || 'Full-Stack Cloud Platform:\n- Engineered scalable web architecture supporting 10k+ concurrent active sessions.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* PAGE 2 SHEET */}
        {showPage2 && (
          <div className="w-full bg-white border border-slate-200 shadow-md rounded-2xl p-8 space-y-6 min-h-[640px]">
            <div className="flex justify-between items-center border-b-2 border-indigo-600 pb-3">
              <div>
                <h2 className="text-lg font-black text-slate-900">{fullName}</h2>
                <p className="text-xs text-indigo-600 font-bold uppercase tracking-wider">{title} — Page 2 (Portfolio & Credentials)</p>
              </div>
              <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-black px-3 py-1 rounded-lg">
                Page 2 of 2
              </span>
            </div>

            <div>
              <SectionTitle title="Professional Certifications & Licenses" variant="modern" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{defaultCerts}</p>
            </div>

            <div>
              <SectionTitle title="Key Awards & Competitive Achievements" variant="modern" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{defaultAchievements}</p>
            </div>

            <div>
              <SectionTitle title={customHeading} variant="modern" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{defaultCustom}</p>
            </div>
          </div>
        )}

      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════════
     TEMPLATE 2: EXECUTIVE LEADERSHIP (Navy & Gold Sophisticated)
     ══════════════════════════════════════════════════════════════ */
  if (templateUsed === 'executive' || templateUsed === 'executive-gold') {
    return (
      <div className="w-full space-y-6 font-serif">
        
        {/* PAGE 1 */}
        {showPage1 && (
          <div className="w-full bg-white border border-slate-300 shadow-md rounded-2xl overflow-hidden min-h-[680px]">
            <div className="bg-slate-900 text-white p-7 flex flex-col md:flex-row items-center justify-between gap-6 border-b-4 border-amber-600 select-none">
              <div className="flex items-center gap-5 text-center md:text-left">
                {content.avatar_base64 ? (
                  <img src={content.avatar_base64} alt="avatar" className="h-20 w-20 rounded-full object-cover border-2 border-amber-500 shadow-md shrink-0" />
                ) : (
                  <div className="h-16 w-16 rounded-full bg-amber-600 text-slate-950 flex items-center justify-center font-black text-2xl shadow-md shrink-0">
                    {initial}
                  </div>
                )}
                <div>
                  <h2 className="text-2xl font-black tracking-wide text-white uppercase">{fullName}</h2>
                  <p className="text-xs text-amber-400 font-bold tracking-widest mt-1 uppercase font-sans">{title}</p>
                </div>
              </div>
              <div className="text-xs text-slate-300 space-y-1 font-sans text-center md:text-right border-t md:border-t-0 md:border-l border-slate-700 pt-3 md:pt-0 md:pl-6">
                <p>✉️ {email}</p>
                <p>📞 {phone}</p>
                <p>📍 {location}</p>
              </div>
            </div>

            <div className="p-8 space-y-6 font-sans">
              <div>
                <SectionTitle title="Core Executive Competencies" variant="executive" />
                {renderSkillChips('amber')}
              </div>

              <div>
                <SectionTitle title="Professional Leadership History" variant="executive" />
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                  {content.experience_details || 'Executive Director | Strategic Ventures\n- Managed a cross-functional leadership department of 45 professionals across APAC and EMEA.'}
                </p>
              </div>

              <div>
                <SectionTitle title="Key Strategic Projects & Deliverables" variant="executive" />
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.project_details || 'Digital Transformation Program:\n- Spearheaded enterprise cloud restructuring, delivering $2.4M annual efficiency savings.'}</p>
              </div>

              <div>
                <SectionTitle title="Academic Credentials" variant="executive" />
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.education_details || 'Master of Business Administration (MBA)\nHarvard Business School'}</p>
              </div>
            </div>
          </div>
        )}

        {/* PAGE 2 */}
        {showPage2 && (
          <div className="w-full bg-white border border-slate-300 shadow-md rounded-2xl p-8 space-y-6 font-sans min-h-[640px]">
            <div className="flex justify-between items-center border-b-2 border-amber-600 pb-3 font-serif">
              <div>
                <h2 className="text-xl font-bold text-slate-900 uppercase">{fullName}</h2>
                <p className="text-xs text-amber-700 font-sans font-bold uppercase tracking-wider">{title} — Page 2 (Governance & Industry Accreditations)</p>
              </div>
              <span className="bg-amber-50 text-amber-900 border border-amber-300 text-xs font-black px-3 py-1 rounded-lg">
                Page 2 of 2
              </span>
            </div>

            <div>
              <SectionTitle title="Executive Certifications & Board Roles" variant="executive" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{defaultCerts}</p>
            </div>

            <div>
              <SectionTitle title="Industry Honors & Key Metrics" variant="executive" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{defaultAchievements}</p>
            </div>

            <div>
              <SectionTitle title={customHeading} variant="executive" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{defaultCustom}</p>
            </div>
          </div>
        )}

      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════════
     TEMPLATE 3: DEVELOPER / TERMINAL ENGINEER (Code & Monospace)
     ══════════════════════════════════════════════════════════════ */
  if (templateUsed === 'developer' || templateUsed === 'compact-developer') {
    return (
      <div className="w-full space-y-6 font-mono text-slate-800">
        
        {/* PAGE 1 */}
        {showPage1 && (
          <div className="w-full bg-white border border-slate-800 shadow-md rounded-2xl overflow-hidden min-h-[680px]">
            <div className="bg-slate-900 text-white p-6 border-b border-slate-800">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs text-emerald-400">
                <span>● ● ● developer-environment // active</span>
                <span className="text-[10px] text-slate-500">FORMAT: {pageFormat.toUpperCase()}</span>
              </div>
              <div className="mt-4 flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">{`<${fullName} />`}</h2>
                  <p className="text-xs text-emerald-400 font-semibold mt-1">const role = "{title}";</p>
                </div>
                <div className="text-xs text-slate-400 space-y-0.5 text-center md:text-right font-sans">
                  <p>{email} • {phone}</p>
                  <p>{location}</p>
                </div>
              </div>
            </div>

            <div className="p-7 space-y-5 font-sans">
              <div>
                <SectionTitle title="Technical Stack" variant="dev" />
                {renderSkillChips('mono')}
              </div>

              <div>
                <SectionTitle title="Production Experience" variant="dev" />
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.experience_details || 'Senior Software Engineer | Cloud Solutions\n- Built scalable backend microservices using FastAPI and Docker containers.'}</p>
              </div>

              <div>
                <SectionTitle title="Repositories & Engineering Projects" variant="dev" />
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.project_details || 'Distributed Message Queue:\n- Designed high-throughput event bus handling 50,000 events/sec.'}</p>
              </div>

              <div>
                <SectionTitle title="Education" variant="dev" />
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.education_details || 'B.Tech in Computer Science & Engineering'}</p>
              </div>
            </div>
          </div>
        )}

        {/* PAGE 2 */}
        {showPage2 && (
          <div className="w-full bg-white border border-slate-800 shadow-md rounded-2xl p-8 space-y-6 font-sans min-h-[640px]">
            <div className="flex justify-between items-center border-b-2 border-emerald-500 pb-3 font-mono">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{`// ${fullName} - Page 2`}</h2>
                <p className="text-xs text-emerald-600 font-bold">{`/* Cloud Badges, Hackathons & Research */`}</p>
              </div>
              <span className="bg-slate-900 text-emerald-400 border border-emerald-500/40 text-xs font-mono font-black px-3 py-1 rounded-lg">
                PAGE 2/2
              </span>
            </div>

            <div>
              <SectionTitle title="Certifications & Cloud Badges" variant="dev" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed font-mono">{defaultCerts}</p>
            </div>

            <div>
              <SectionTitle title="Hackathons & Open Source Contributions" variant="dev" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed font-mono">{defaultAchievements}</p>
            </div>

            <div>
              <SectionTitle title={customHeading} variant="dev" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed font-mono">{defaultCustom}</p>
            </div>
          </div>
        )}

      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════════
     TEMPLATE 4: STARTUP TEAL & EMERALD (Vibrant Card Layout)
     ══════════════════════════════════════════════════════════════ */
  if (templateUsed === 'startup' || templateUsed === 'startup-vibrant') {
    return (
      <div className="w-full space-y-6 font-sans">
        
        {/* PAGE 1 */}
        {showPage1 && (
          <div className="w-full bg-white border border-teal-200 shadow-md rounded-2xl overflow-hidden min-h-[680px]">
            <div className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white p-7 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black tracking-tight">{fullName}</h2>
                <p className="text-xs text-teal-100 font-bold uppercase tracking-wider mt-1">{title}</p>
                <p className="text-xs text-teal-50 mt-2 font-medium">{email} • {phone} • {location}</p>
              </div>
              {content.avatar_base64 && (
                <img src={content.avatar_base64} alt="avatar" className="h-16 w-16 rounded-2xl object-cover border-2 border-white shadow" />
              )}
            </div>

            <div className="p-7 space-y-6">
              <div>
                <SectionTitle title="Core Competencies" variant="startup" />
                {renderSkillChips('emerald')}
              </div>

              <div>
                <SectionTitle title="Impact & Work History" variant="startup" />
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.experience_details || 'Product Engineer | Growth Labs\n- Scaled onboarding experience, boosting sign-ups by 42%.'}</p>
              </div>

              <div>
                <SectionTitle title="Featured Products & Projects" variant="startup" />
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.project_details || 'AI Analytics Dashboard:\n- Built self-serve metrics system utilized by 20,000+ monthly active users.'}</p>
              </div>

              <div>
                <SectionTitle title="Education" variant="startup" />
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.education_details || 'B.S. in Computer Science & Engineering'}</p>
              </div>
            </div>
          </div>
        )}

        {/* PAGE 2 */}
        {showPage2 && (
          <div className="w-full bg-white border border-teal-200 shadow-md rounded-2xl p-8 space-y-6 min-h-[640px]">
            <div className="flex justify-between items-center border-b-2 border-teal-500 pb-3">
              <div>
                <h2 className="text-lg font-black text-slate-900">{fullName}</h2>
                <p className="text-xs text-teal-600 font-bold uppercase tracking-wider">{title} — Page 2 (Certifications & Milestones)</p>
              </div>
              <span className="bg-teal-50 text-teal-800 border border-teal-200 text-xs font-black px-3 py-1 rounded-lg">
                Page 2 of 2
              </span>
            </div>

            <div>
              <SectionTitle title="Certifications & Accreditations" variant="startup" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{defaultCerts}</p>
            </div>

            <div>
              <SectionTitle title="Milestones & Achievements" variant="startup" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{defaultAchievements}</p>
            </div>

            <div>
              <SectionTitle title={customHeading} variant="startup" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{defaultCustom}</p>
            </div>
          </div>
        )}

      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════════
     TEMPLATE 5: SWISS MINIMALIST (Clean High-Contrast Grid)
     ══════════════════════════════════════════════════════════════ */
  if (templateUsed === 'minimalist' || templateUsed === 'minimalist-swiss') {
    return (
      <div className="w-full space-y-6 font-sans">
        
        {/* PAGE 1 */}
        {showPage1 && (
          <div className="w-full bg-white border border-slate-200 shadow-md rounded-2xl p-8 min-h-[680px]">
            <div className="border-b-2 border-slate-900 pb-5 mb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-3">
              <div>
                <h2 className="text-3xl font-black tracking-tighter text-slate-900 uppercase">{fullName}</h2>
                <p className="text-xs font-bold text-slate-600 tracking-widest uppercase mt-1">{title}</p>
              </div>
              <div className="text-xs text-slate-500 text-left md:text-right font-medium">
                <p>{email}</p>
                <p>{phone} • {location}</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <SectionTitle title="01. Skills & Toolkit" variant="minimal" />
                {renderSkillChips('minimal')}
              </div>

              <div>
                <SectionTitle title="02. Professional Experience" variant="minimal" />
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.experience_details || 'Software Engineer | Innovation Studio\n- Developed high-performance modular frontend and backend architectures.'}</p>
              </div>

              <div>
                <SectionTitle title="03. Selected Projects" variant="minimal" />
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.project_details || 'Mobile Banking App Redesign:\n- Restructured user journey flows, increasing conversion ratios by 15%.'}</p>
              </div>

              <div>
                <SectionTitle title="04. Academic Education" variant="minimal" />
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.education_details || 'B.Tech in Artificial Intelligence & Data Science'}</p>
              </div>
            </div>
          </div>
        )}

        {/* PAGE 2 */}
        {showPage2 && (
          <div className="w-full bg-white border border-slate-200 shadow-md rounded-2xl p-8 space-y-6 min-h-[640px]">
            <div className="flex justify-between items-center border-b-2 border-slate-900 pb-3">
              <div>
                <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">{fullName}</h2>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">{title} — Page 02</p>
              </div>
              <span className="bg-slate-900 text-white text-xs font-mono font-bold px-3 py-1 rounded-lg">
                PAGE 02 / 02
              </span>
            </div>

            <div>
              <SectionTitle title="05. Credentials & Certifications" variant="minimal" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{defaultCerts}</p>
            </div>

            <div>
              <SectionTitle title="06. Key Honors & Recognition" variant="minimal" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{defaultAchievements}</p>
            </div>

            <div>
              <SectionTitle title={customHeading} variant="minimal" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{defaultCustom}</p>
            </div>
          </div>
        )}

      </div>
    );
  }

  /* ══════════════════════════════════════════════════════════════
     DEFAULT / TEMPLATE 6: CLASSIC HARVARD IVY LEAGUE (ATS Master)
     ══════════════════════════════════════════════════════════════ */
  return (
    <div className="w-full space-y-6 font-serif">
      
      {/* PAGE 1 */}
      {showPage1 && (
        <div className="w-full bg-white border border-slate-200 shadow-md rounded-2xl p-8 min-h-[680px]">
          <div className="text-center border-b-2 border-slate-900 pb-4 mb-6">
            <h2 className="text-2xl font-bold uppercase tracking-wider text-slate-900">{fullName}</h2>
            <p className="text-xs font-sans font-bold text-indigo-700 mt-1 uppercase tracking-widest">{title}</p>
            <p className="text-xs text-slate-600 font-sans mt-1.5">
              {email} | {phone} | {location}
            </p>
          </div>

          <div className="space-y-5 font-sans">
            <div>
              <SectionTitle title="Technical Competencies" variant="classic" />
              {renderSkillChips('indigo')}
            </div>

            <div>
              <SectionTitle title="Professional Experience" variant="classic" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.experience_details || 'Software Engineer | Enterprise Solutions\n- Built robust full-stack features and automated data pipelines.'}</p>
            </div>

            {content.internships_details && (
              <div>
                <SectionTitle title="Internships" variant="classic" />
                <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.internships_details}</p>
              </div>
            )}

            <div>
              <SectionTitle title="Key Projects & Architecture" variant="classic" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.project_details || 'Cloud Architecture Optimization:\n- Reduced latency by 30% through caching and query optimization.'}</p>
            </div>

            <div>
              <SectionTitle title="Education" variant="classic" />
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{content.education_details || 'Bachelor of Technology in Engineering'}</p>
            </div>
          </div>
        </div>
      )}

      {/* PAGE 2 */}
      {showPage2 && (
        <div className="w-full bg-white border border-slate-200 shadow-md rounded-2xl p-8 space-y-6 font-sans min-h-[640px]">
          <div className="text-center border-b-2 border-slate-900 pb-3 font-serif">
            <h2 className="text-xl font-bold uppercase tracking-wider text-slate-900">{fullName}</h2>
            <p className="text-xs font-bold text-indigo-700 uppercase tracking-widest mt-0.5">Page 2 — Certifications & Leadership Credentials</p>
          </div>

          <div>
            <SectionTitle title="Certifications & Training" variant="classic" />
            <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{defaultCerts}</p>
          </div>

          <div>
            <SectionTitle title="Honors & Achievements" variant="classic" />
            <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{defaultAchievements}</p>
          </div>

          <div>
            <SectionTitle title={customHeading} variant="classic" />
            <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">{defaultCustom}</p>
          </div>
        </div>
      )}

    </div>
  );
};

