import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles } from 'lucide-react';

// Roles list
const ROLES = [
  "Software Engineer", "Frontend Developer", "Backend Developer", "Full Stack Dev",
  "UI/UX Designer", "Product Designer", "Graphic Designer", "Product Manager",
  "Marketing Specialist", "Sales Executive", "Data Scientist", "Business Analyst",
  "HR Generalist", "Financial Analyst", "Operations Lead", "Content Writer",
  "Project Manager", "DevOps Engineer", "Cloud Architect", "Solutions Engineer"
];

const STYLES = ["classic", "modern", "minimalist", "creative", "executive"];

const NAMES = [
  "Lars Peeters", "Emma Sanchez", "Daniel Gallego", "Daniel Morton", "Olivia Wilson",
  "Sarah Jenkins", "Alex Rivera", "Mia Wong", "David Kim", "Elena Rostova",
  "Lucas Silva", "Amara Okafor", "James Carter", "Sofia Rossi", "Kenji Sato",
  "Ryan Gallagher", "Chloe Dubois", "Nikhil Sharma", "Emily Watson", "Carlos Ruiz"
];

const CATEGORIES = ["All", "Tech & Dev", "Design & Creative", "Management", "Minimalist & Modern"];

// Generate 100 templates dynamically
const TEMPLATES_CATALOG = Array.from({ length: 100 }).map((_, index) => {
  const role = ROLES[index % ROLES.length];
  const name = NAMES[index % NAMES.length];
  const style = STYLES[index % STYLES.length];
  
  // Set Category tag
  let category = "All";
  if (role.includes("Developer") || role.includes("Engineer") || role.includes("Architect") || role.includes("Scientist")) {
    category = "Tech & Dev";
  } else if (role.includes("Designer") || role.includes("Graphic") || role.includes("Writer")) {
    category = "Design & Creative";
  } else if (role.includes("Manager") || role.includes("Lead") || role.includes("Executive")) {
    category = "Management";
  } else {
    category = "Minimalist & Modern";
  }

  // Pre-configured style colors for miniatures previews
  let colorClass = "bg-slate-400";
  if (style === "modern") colorClass = "bg-indigo-600";
  else if (style === "creative") colorClass = "bg-emerald-500";
  else if (style === "executive") colorClass = "bg-slate-900";
  else if (style === "minimalist") colorClass = "bg-slate-200";

  return {
    id: `tpl-${index + 1}`,
    name,
    role,
    style,
    category,
    colorClass,
    description: `A polished ${style} resume template designed for professional ${role} applicants.`
  };
});

// Miniature styled mockups representing the template layouts in detail (Lars Peeters sidebar, etc.)
const TemplateMiniature: React.FC<{ style: string; name: string; role: string; colorClass: string }> = ({ style, name, role, colorClass }) => {
  const initial = name.substring(0, 1).toUpperCase();

  if (style === 'creative') {
    // Lars Peeters style: Two columns. Yellow/dark sidebar on the left, white on the right.
    return (
      <div className="border border-slate-200 bg-white rounded-lg shadow-inner h-full overflow-hidden flex text-[4px] font-sans">
        {/* Left Sidebar */}
        <div className="w-[30%] bg-slate-800 text-slate-300 p-1 flex flex-col items-center gap-1.5 pt-2">
          <div className="h-4 w-4 rounded-full bg-amber-400 text-slate-955 flex items-center justify-center font-black text-[6px]">
            {initial}
          </div>
          <div className="w-full space-y-0.5 px-0.5">
            <div className="h-0.5 bg-slate-500 rounded w-full"></div>
            <div className="h-0.5 bg-slate-500 rounded w-4/5"></div>
            <div className="h-0.5 bg-slate-500 rounded w-5/6"></div>
          </div>
        </div>
        {/* Right Body */}
        <div className="w-[70%] p-2 flex flex-col justify-between bg-white text-slate-800">
          <div>
            <div className="h-1.5 bg-slate-900 rounded w-16"></div>
            <div className="h-0.5 bg-indigo-500 rounded w-10 mt-0.5"></div>
          </div>
          <div className="space-y-0.5">
            <div className="h-0.5 bg-slate-200 rounded w-10"></div>
            <div className="h-0.5 bg-slate-100 rounded w-full"></div>
            <div className="h-0.5 bg-slate-100 rounded w-11/12"></div>
          </div>
          <div className="space-y-0.5">
            <div className="h-0.5 bg-slate-200 rounded w-10"></div>
            <div className="h-0.5 bg-slate-100 rounded w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  if (style === 'executive') {
    // Executive layout: Dark top header banner block
    return (
      <div className="border border-slate-200 bg-white rounded-lg shadow-inner h-full overflow-hidden flex flex-col text-[4px] font-serif">
        <div className="bg-slate-900 text-white p-1 text-center space-y-0.5">
          <div className="h-1 bg-white rounded w-14 mx-auto"></div>
          <div className="h-0.5 bg-indigo-300 rounded w-10 mx-auto"></div>
        </div>
        <div className="p-2 flex-grow flex gap-2 bg-white">
          <div className="w-1/2 space-y-1">
            <div className="h-0.5 bg-slate-500 rounded w-8"></div>
            <div className="h-0.5 bg-slate-100 rounded w-full"></div>
            <div className="h-0.5 bg-slate-100 rounded w-5/6"></div>
          </div>
          <div className="w-1/2 space-y-1">
            <div className="h-0.5 bg-slate-500 rounded w-8"></div>
            <div className="h-0.5 bg-slate-100 rounded w-full"></div>
            <div className="h-0.5 bg-slate-100 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (style === 'modern') {
    // Modern Indigo: Bold left-border headings, tidy column format
    return (
      <div className="border border-slate-200 bg-white rounded-lg shadow-inner h-full p-2 flex flex-col justify-between text-[4px] font-sans">
        <div className="flex justify-between items-center border-b border-slate-100 pb-1">
          <div>
            <div className="h-1.5 bg-slate-900 rounded w-16"></div>
            <div className="h-0.5 bg-indigo-600 rounded w-12 mt-0.5"></div>
          </div>
          <div className={`h-4.5 w-4.5 rounded-md ${colorClass} text-white flex items-center justify-center font-bold text-[6px]`}>
            {initial}
          </div>
        </div>
        <div className="space-y-1 mt-1">
          <div className="border-l-2 border-indigo-600 pl-1 space-y-0.5">
            <div className="h-0.5 bg-slate-700 rounded w-10"></div>
            <div className="h-0.5 bg-slate-100 rounded w-full"></div>
          </div>
          <div className="border-l-2 border-indigo-600 pl-1 space-y-0.5">
            <div className="h-0.5 bg-slate-700 rounded w-10"></div>
            <div className="h-0.5 bg-slate-100 rounded w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  if (style === 'minimalist') {
    // Minimalist Clean: Sleek thin margins, slate text blocks, large layout space
    return (
      <div className="border border-slate-200 bg-white rounded-lg shadow-inner h-full p-2.5 flex flex-col justify-between text-[4px] font-sans">
        <div className="space-y-0.5">
          <div className="h-0.5 bg-slate-400 rounded w-10"></div>
          <div className="h-1.5 bg-slate-800 rounded w-20"></div>
          <div className="h-0.5 bg-slate-200 rounded w-full mt-1"></div>
        </div>
        <div className="space-y-1">
          <div className="space-y-0.5">
            <div className="h-0.5 bg-slate-300 rounded w-8"></div>
            <div className="h-0.5 bg-slate-100 rounded w-full"></div>
          </div>
          <div className="space-y-0.5">
            <div className="h-0.5 bg-slate-300 rounded w-8"></div>
            <div className="h-0.5 bg-slate-100 rounded w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  // Classic Corporate: serif Centered top name details and double line dividers
  return (
    <div className="border border-slate-200 bg-white rounded-lg shadow-inner h-full p-2 flex flex-col justify-between text-[4px] font-serif">
      <div className="text-center space-y-0.5 border-b border-slate-100 pb-1">
        <div className="h-1.5 bg-slate-900 rounded w-16 mx-auto"></div>
        <div className="h-0.5 bg-slate-400 rounded w-10 mx-auto"></div>
      </div>
      <div className="space-y-1 mt-1">
        <div className="space-y-0.5">
          <div className="h-0.5 bg-slate-600 rounded w-10"></div>
          <div className="h-0.5 bg-slate-100 rounded w-full"></div>
        </div>
        <div className="space-y-0.5">
          <div className="h-0.5 bg-slate-600 rounded w-10"></div>
          <div className="h-0.5 bg-slate-100 rounded w-full"></div>
        </div>
      </div>
    </div>
  );
};

export const TemplateGallery: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Filter templates based on category and search query
  const filteredTemplates = TEMPLATES_CATALOG.filter(t => {
    const matchesSearch = t.role.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.style.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleUseTemplate = (t: any) => {
    navigate(`/resume/new?template=${t.style}&role=${encodeURIComponent(t.role)}&name=${encodeURIComponent(t.name)}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
      
      {/* Visual Header */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-2xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-2">
            <Sparkles className="h-7 w-7 text-indigo-600 animate-pulse" />
            Resume Template Catalog
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Choose from 100 professionally styled visual layouts inspired by Canva. Filter by category, select a card, and customize it immediately.
          </p>
        </div>
      </div>

      {/* Filter and Search controls */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition duration-150 ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search bar */}
        <div className="relative w-full md:w-80">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4.5 w-4.5 text-slate-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search roles or styles..."
            className="block w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm"
          />
        </div>

      </div>

      {/* Templates Catalog Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredTemplates.map((t, idx) => (
          <div
            key={t.id}
            onClick={() => handleUseTemplate(t)}
            className="group bg-white border border-slate-200 hover:border-indigo-500 shadow-sm hover:shadow-lg rounded-2xl overflow-hidden cursor-pointer flex flex-col h-[340px] justify-between transition-all duration-200 transform hover:-translate-y-1"
          >
            {/* Visual Miniature Preview (Canva Card representation) */}
            <div className="bg-slate-50 h-[190px] border-b border-slate-100 p-4 relative flex flex-col justify-between overflow-hidden">
              
              {/* Dynamic Styled Layout Preview */}
              <TemplateMiniature style={t.style} name={t.name} role={t.role} colorClass={t.colorClass} />

              {/* Hover Overlay Button */}
              <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-3xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <button className="bg-white text-indigo-600 px-4 py-2 rounded-xl text-xs font-bold shadow-md transform translate-y-2 group-hover:translate-y-0 transition-transform duration-200">
                  Use this Template
                </button>
              </div>

            </div>

            {/* Template Metadata Footer */}
            <div className="p-4 flex-grow flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start gap-1">
                  <h4 className="font-extrabold text-slate-950 text-sm line-clamp-1 leading-snug">{t.name}</h4>
                  <span className="inline-flex shrink-0 items-center rounded-full bg-indigo-50 border border-indigo-100 px-2 py-0.5 text-3xs font-semibold text-indigo-700 capitalize">
                    {t.style}
                  </span>
                </div>
                <p className="text-3xs font-bold text-slate-400 mt-1 uppercase tracking-wider">{t.role}</p>
                <p className="text-3xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">{t.description}</p>
              </div>
              
              <div className="flex items-center justify-between pt-3 border-t border-slate-50 mt-2 text-3xs text-slate-400">
                <span>Canva Template #{idx + 1}</span>
                <span className="font-bold text-indigo-600 group-hover:underline">Edit now &rarr;</span>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};
