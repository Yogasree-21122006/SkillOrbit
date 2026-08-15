import React from 'react';

interface ResumePreviewProps {
  title: string;
  templateUsed: string;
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
  templateUsed,
  content,
  fullName = "Your Name",
  email = "email@example.com",
  phone = "+000000000",
  location = "Location"
}) => {
  const fontClass = (templateUsed === 'classic' || templateUsed === 'executive') ? 'font-serif' : 'font-sans';

  // Render Skills tags with specific colors for each layout
  const renderSkills = (isDarkBg = false) => {
    const chipBg = isDarkBg 
      ? 'bg-slate-900 text-slate-200 border-slate-800' 
      : 'bg-indigo-50 text-indigo-700 border-indigo-150';
      
    return (
      <div className="flex flex-wrap gap-1 mt-1.5">
        {content.skills && content.skills.length > 0 ? (
          content.skills.map((s, i) => (
            <span key={i} className={`${chipBg} px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border`}>
              {s}
            </span>
          ))
        ) : (
          <p className="text-xs italic text-slate-400">No skills added.</p>
        )}
      </div>
    );
  };

  // Render sections based on selected template
  if (templateUsed === 'creative') {
    // Two-Column Lars Peeters Creative Layout (High-Contrast Dark Sidebar)
    return (
      <div className={`w-full bg-white border border-slate-200 shadow-md rounded-2xl overflow-hidden flex flex-col md:flex-row min-h-[660px] ${fontClass}`}>
        
        {/* Left Column Dark Sidebar */}
        <div className="w-full md:w-[35%] bg-slate-950 text-slate-100 p-6 flex flex-col gap-6 select-none">
          <div className="text-center md:text-left">
            {content.avatar_base64 ? (
              <img src={content.avatar_base64} alt="avatar" className="h-16 w-16 rounded-2xl object-cover mb-4 border-2 border-indigo-500 shadow-md mx-auto md:mx-0" />
            ) : (
              <div className="h-12 w-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black text-lg mb-3 shadow-md mx-auto md:mx-0">
                {fullName.substring(0, 2).toUpperCase()}
              </div>
            )}
            <h2 className="text-xl font-black text-white leading-tight mt-2">{fullName}</h2>
            <p className="text-[10px] text-indigo-400 font-extrabold uppercase mt-1.5 tracking-wider">{title}</p>
          </div>

          {/* Contact info */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest border-b border-slate-900 pb-1">Contact</h4>
            <div className="text-xs text-slate-350 space-y-1.5 break-all">
              <p>✉️ {email}</p>
              <p>📞 {phone}</p>
              <p>📍 {location}</p>
            </div>
          </div>

          {/* Skills */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest border-b border-slate-900 pb-1">Skills</h4>
            {renderSkills(true)}
          </div>

          {/* Education */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest border-b border-slate-900 pb-1">Education</h4>
            {content.education_details ? (
              <p className="text-xs text-slate-350 whitespace-pre-line leading-relaxed">
                {content.education_details}
              </p>
            ) : (
              <p className="text-xs italic text-slate-550">No education described.</p>
            )}
          </div>

          {/* Certificates */}
          {content.certificates_details && (
            <div className="space-y-2">
              <h4 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest border-b border-slate-900 pb-1">Certifications</h4>
              <p className="text-xs text-slate-350 whitespace-pre-line leading-relaxed">{content.certificates_details}</p>
            </div>
          )}

          {/* Custom Section */}
          {content.custom_section_heading && content.custom_section_content && (
            <div className="space-y-2">
              <h4 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest border-b border-slate-900 pb-1">{content.custom_section_heading}</h4>
              <p className="text-xs text-slate-350 whitespace-pre-line leading-relaxed">{content.custom_section_content}</p>
            </div>
          )}
        </div>

        {/* Right Column Body */}
        <div className="w-full md:w-[65%] p-7 space-y-6">
          
          {/* Experience */}
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-indigo-650 uppercase tracking-wider border-b border-indigo-100 pb-1.5">
              Work History
            </h3>
            {content.experience_details ? (
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                {content.experience_details}
              </p>
            ) : (
              <p className="text-xs italic text-slate-400">No experience detailed.</p>
            )}
          </div>

          {/* Internships */}
          {content.internships_details && (
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-indigo-650 uppercase tracking-wider border-b border-indigo-100 pb-1.5">
                Internship Experience
              </h3>
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                {content.internships_details}
              </p>
            </div>
          )}

          {/* Projects */}
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-indigo-650 uppercase tracking-wider border-b border-indigo-100 pb-1.5">
              Key Projects
            </h3>
            {content.project_details ? (
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                {content.project_details}
              </p>
            ) : (
              <p className="text-xs italic text-slate-400">No projects specified.</p>
            )}
          </div>

          {/* Achievements */}
          {content.achievements_details && (
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-indigo-650 uppercase tracking-wider border-b border-indigo-100 pb-1.5">
                Awards & Achievements
              </h3>
              <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                {content.achievements_details}
              </p>
            </div>
          )}
        </div>

      </div>
    );
  }

  if (templateUsed === 'executive') {
    // Executive Template with Sleek Navy Header Bar
    return (
      <div className={`w-full bg-white border border-slate-200 shadow-md rounded-2xl overflow-hidden ${fontClass}`}>
        <div className="bg-slate-900 text-white p-7 flex flex-col md:flex-row items-center justify-center gap-6 text-center md:text-left select-none border-b border-slate-800">
          {content.avatar_base64 && (
            <img src={content.avatar_base64} alt="avatar" className="h-16 w-16 rounded-full object-cover border-2 border-indigo-400" />
          )}
          <div>
            <h2 className="text-2xl font-black tracking-wide uppercase text-white">{fullName}</h2>
            <p className="text-xs text-indigo-300 font-bold tracking-wider mt-1 uppercase">{title}</p>
            <div className="text-xs text-slate-400 flex flex-wrap gap-x-4 gap-y-1 mt-2.5 justify-center md:justify-start font-sans font-medium">
              <span>✉️ {email}</span>
              <span>📞 {phone}</span>
              <span>📍 {location}</span>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-6">
          {/* Skills */}
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1">Core Competencies</h3>
            {renderSkills()}
          </div>

          {/* Experience */}
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1">Professional History</h3>
            {content.experience_details ? (
              <p className="text-xs text-slate-650 whitespace-pre-line leading-relaxed">
                {content.experience_details}
              </p>
            ) : (
              <p className="text-xs italic text-slate-400">No experience detailed.</p>
            )}
          </div>

          {/* Internships */}
          {content.internships_details && (
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1">Internships</h3>
              <p className="text-xs text-slate-650 whitespace-pre-line leading-relaxed">
                {content.internships_details}
              </p>
            </div>
          )}

          {/* Projects */}
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1">Engineering Projects</h3>
            {content.project_details ? (
              <p className="text-xs text-slate-650 whitespace-pre-line leading-relaxed">
                {content.project_details}
              </p>
            ) : (
              <p className="text-xs italic text-slate-400">No projects specified.</p>
            )}
          </div>

          {/* Certificates */}
          {content.certificates_details && (
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1">Certifications</h3>
              <p className="text-xs text-slate-650 whitespace-pre-line leading-relaxed">
                {content.certificates_details}
              </p>
            </div>
          )}

          {/* Achievements */}
          {content.achievements_details && (
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1">Achievements</h3>
              <p className="text-xs text-slate-650 whitespace-pre-line leading-relaxed">
                {content.achievements_details}
              </p>
            </div>
          )}

          {/* Education */}
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1">Academic Credentials</h3>
            {content.education_details ? (
              <p className="text-xs text-slate-650 whitespace-pre-line leading-relaxed">
                {content.education_details}
              </p>
            ) : (
              <p className="text-xs italic text-slate-400">No education described.</p>
            )}
          </div>

          {/* Custom Section */}
          {content.custom_section_heading && content.custom_section_content && (
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1">{content.custom_section_heading}</h3>
              <p className="text-xs text-slate-650 whitespace-pre-line leading-relaxed">
                {content.custom_section_content}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Fallback defaults: Classic, Modern, Minimalist
  const borderTop = templateUsed === 'modern' ? 'border-t-4 border-indigo-650' : '';
  const canvasPadding = templateUsed === 'minimalist' ? 'p-6' : 'p-8';
  const dividerColor = templateUsed === 'minimalist' ? 'border-slate-100' : 'border-slate-200';
  const headingAlign = templateUsed === 'classic' ? 'text-center' : 'text-left';

  return (
    <div className={`w-full bg-white border border-slate-200 shadow-md rounded-2xl ${fontClass} ${borderTop} ${canvasPadding}`}>
      
      {/* Header */}
      <div className={`border-b pb-4 mb-6 flex flex-col md:flex-row items-center gap-4 ${headingAlign === 'text-center' ? 'md:justify-center' : 'md:justify-between'} ${dividerColor} select-none`}>
        <div className={headingAlign}>
          <h2 className="text-2xl font-extrabold text-slate-900">{fullName}</h2>
          <p className="text-xs sm:text-sm text-indigo-600 font-bold mt-1 uppercase tracking-wider">{title}</p>
          <p className="text-xs text-slate-450 mt-1">
            {email} | {phone} | {location}
          </p>
        </div>
        {content.avatar_base64 && (
          <img src={content.avatar_base64} alt="avatar" className="h-16 w-16 rounded-xl object-cover border border-slate-200 shadow-sm" />
        )}
      </div>

      {/* Skills */}
      <div className="mb-6">
        <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider border-b pb-1.5 mb-2 border-slate-150">
          Core Technologies
        </h3>
        {renderSkills()}
      </div>

      {/* Experience */}
      <div className="mb-6">
        <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider border-b pb-1.5 mb-2 border-slate-150">
          Experience History
        </h3>
        {content.experience_details ? (
          <p className="text-xs text-slate-650 whitespace-pre-line leading-relaxed">
            {content.experience_details}
          </p>
        ) : (
          <p className="text-xs italic text-slate-400">No experience detailed.</p>
        )}
      </div>

      {/* Internships */}
      {content.internships_details && (
        <div className="mb-6">
          <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider border-b pb-1.5 mb-2 border-slate-150">
            Internship Experience
          </h3>
          <p className="text-xs text-slate-650 whitespace-pre-line leading-relaxed">
            {content.internships_details}
          </p>
        </div>
      )}

      {/* Projects */}
      <div className="mb-6">
        <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider border-b pb-1.5 mb-2 border-slate-150">
          Key Projects
        </h3>
        {content.project_details ? (
          <p className="text-xs text-slate-650 whitespace-pre-line leading-relaxed">
            {content.project_details}
          </p>
        ) : (
          <p className="text-xs italic text-slate-400">No projects specified.</p>
        )}
      </div>

      {/* Certificates */}
      {content.certificates_details && (
        <div className="mb-6">
          <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider border-b pb-1.5 mb-2 border-slate-150">
            Certifications
          </h3>
          <p className="text-xs text-slate-650 whitespace-pre-line leading-relaxed">
            {content.certificates_details}
          </p>
        </div>
      )}

      {/* Achievements */}
      {content.achievements_details && (
        <div className="mb-6">
          <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider border-b pb-1.5 mb-2 border-slate-150">
            Achievements
          </h3>
          <p className="text-xs text-slate-650 whitespace-pre-line leading-relaxed">
            {content.achievements_details}
          </p>
        </div>
      )}

      {/* Education */}
      <div className="mb-6">
        <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider border-b pb-1.5 mb-2 border-slate-150">
          Education Credentials
        </h3>
        {content.education_details ? (
          <p className="text-xs text-slate-650 whitespace-pre-line leading-relaxed">
            {content.education_details}
          </p>
        ) : (
          <p className="text-xs italic text-slate-400">No education described.</p>
        )}
      </div>

      {/* Custom Section */}
      {content.custom_section_heading && content.custom_section_content && (
        <div className="mb-6">
          <h3 className="text-sm font-extrabold text-slate-805 uppercase tracking-wider border-b pb-1.5 mb-2 border-slate-150">
            {content.custom_section_heading}
          </h3>
          <p className="text-xs text-slate-650 whitespace-pre-line leading-relaxed">
            {content.custom_section_content}
          </p>
        </div>
      )}

    </div>
  );
};
