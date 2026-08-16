import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles, FileText, Layout, Layers } from 'lucide-react';

// Roles list
const ROLES = [
  "Software Engineer", "Frontend Developer", "Backend Developer", "Full Stack Dev",
  "UI/UX Designer", "Product Designer", "Graphic Designer", "Product Manager",
  "Marketing Specialist", "Sales Executive", "Data Scientist", "Business Analyst",
  "HR Generalist", "Financial Analyst", "Operations Lead", "Content Writer",
  "Project Manager", "DevOps Engineer", "Cloud Architect", "Solutions Engineer"
];

// 6 Truly Distinct Architectural Styles
const STYLES = ["creative", "classic", "executive", "developer", "startup", "minimalist"];

const STYLE_NAMES: Record<string, string> = {
  creative: "Silicon Valley Two-Column",
  classic: "Harvard Ivy League ATS",
  executive: "Executive Navy & Gold",
  developer: "Terminal & Code Stack",
  startup: "Startup Teal & Emerald",
  minimalist: "Swiss Minimalist Grid"
};

const NAMES = [
  "Lars Peeters", "Emma Sanchez", "Daniel Gallego", "Daniel Morton", "Olivia Wilson",
  "Sarah Jenkins", "Alex Rivera", "Mia Wong", "David Kim", "Elena Rostova",
  "Lucas Silva", "Amara Okafor", "James Carter", "Sofia Rossi", "Kenji Sato",
  "Ryan Gallagher", "Chloe Dubois", "Nikhil Sharma", "Emily Watson", "Carlos Ruiz"
];

const CATEGORIES = ["All", "Tech & Dev", "Design & Creative", "Management", "Minimalist & Modern"];

// Generate 100 templates dynamically with 1-page vs 2-page distribution
const TEMPLATES_CATALOG = Array.from({ length: 100 }).map((_, index) => {
  const role = ROLES[index % ROLES.length];
  const name = NAMES[index % NAMES.length];
  const style = STYLES[index % STYLES.length];
  const pageCount: 1 | 2 = index % 2 === 0 ? 1 : 2;
  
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
  let colorClass = "bg-indigo-600";
  if (style === "creative") colorClass = "bg-slate-900";
  else if (style === "executive") colorClass = "bg-amber-600";
  else if (style === "developer") colorClass = "bg-emerald-500";
  else if (style === "startup") colorClass = "bg-teal-500";
  else if (style === "minimalist") colorClass = "bg-slate-300";
  else if (style === "classic") colorClass = "bg-slate-700";

  return {
    id: `tpl-${index + 1}`,
    name,
    role,
    style,
    styleName: STYLE_NAMES[style] || style,
    pageCount,
    category,
    colorClass,
    description: `A distinct ${pageCount}-page ${STYLE_NAMES[style]} resume layout optimized for ${role} candidates.`
  };
});

// Miniature styled mockups representing the 6 completely different visual designs
const TemplateMiniature: React.FC<{ style: string; name: string; pageCount: number }> = ({ style, name, pageCount }) => {
  const initial = name.substring(0, 1).toUpperCase();

  // 1. Creative Silicon Valley Sidebar Layout
  if (style === 'creative') {
    return (
      <div className="border border-slate-200 bg-white rounded-lg shadow-inner h-full overflow-hidden flex text-[4px] font-sans">
        {/* Left Dark Sidebar */}
        <div className="w-[34%] bg-slate-900 text-slate-300 p-1.5 flex flex-col items-center gap-1 pt-2">
          <div className="h-4 w-4 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-[5px]">
            {initial}
          </div>
          <div className="w-full space-y-0.5 mt-1">
            <div className="h-0.5 bg-indigo-400 rounded w-4/5 mx-auto"></div>
            <div className="h-0.5 bg-slate-600 rounded w-full"></div>
            <div className="h-0.5 bg-slate-600 rounded w-3/4"></div>
          </div>
        </div>
        {/* Right Main Body */}
        <div className="w-[66%] p-2 flex flex-col justify-between bg-white text-slate-800">
          <div>
            <div className="h-1.5 bg-slate-900 rounded w-14"></div>
            <div className="h-0.5 bg-indigo-600 rounded w-10 mt-0.5"></div>
          </div>
          <div className="space-y-0.5">
            <div className="h-0.5 bg-indigo-500 rounded w-8"></div>
            <div className="h-0.5 bg-slate-200 rounded w-full"></div>
            <div className="h-0.5 bg-slate-100 rounded w-11/12"></div>
          </div>
          {pageCount === 2 && (
            <div className="border-t border-dashed border-indigo-300 pt-0.5 text-[3px] text-indigo-500 font-bold text-right">
              Page 1/2
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. Executive Navy & Gold Layout
  if (style === 'executive') {
    return (
      <div className="border border-slate-200 bg-white rounded-lg shadow-inner h-full overflow-hidden flex flex-col text-[4px] font-serif">
        <div className="bg-slate-900 text-white p-1.5 text-center border-b border-amber-500 space-y-0.5">
          <div className="h-1.5 bg-white rounded w-16 mx-auto"></div>
          <div className="h-0.5 bg-amber-400 rounded w-10 mx-auto"></div>
        </div>
        <div className="p-2 flex-grow flex flex-col justify-between bg-white">
          <div className="space-y-1">
            <div className="h-0.5 bg-amber-600 rounded w-12"></div>
            <div className="h-0.5 bg-slate-200 rounded w-full"></div>
            <div className="h-0.5 bg-slate-100 rounded w-5/6"></div>
          </div>
          <div className="space-y-1">
            <div className="h-0.5 bg-slate-800 rounded w-10"></div>
            <div className="h-0.5 bg-slate-200 rounded w-full"></div>
          </div>
          {pageCount === 2 && (
            <div className="border-t border-dashed border-amber-400 pt-0.5 text-[3px] text-amber-700 font-bold text-right">
              2-Page Executive
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3. Developer / Terminal Monospace Layout
  if (style === 'developer') {
    return (
      <div className="border border-slate-800 bg-white rounded-lg shadow-inner h-full overflow-hidden flex flex-col text-[4px] font-mono">
        <div className="bg-slate-900 text-emerald-400 p-1 flex items-center justify-between border-b border-slate-800">
          <div className="flex gap-0.5">
            <div className="h-1 w-1 rounded-full bg-red-400"></div>
            <div className="h-1 w-1 rounded-full bg-amber-400"></div>
            <div className="h-1 w-1 rounded-full bg-emerald-400"></div>
          </div>
          <span className="text-[3px] text-slate-500 font-bold">{`<dev />`}</span>
        </div>
        <div className="p-2 flex-grow flex flex-col justify-between bg-white text-slate-800 font-sans">
          <div>
            <div className="h-1 bg-slate-900 rounded w-12"></div>
            <div className="h-0.5 bg-emerald-500 rounded w-8 mt-0.5"></div>
          </div>
          <div className="flex gap-1">
            <div className="h-2 w-4 bg-slate-900 text-emerald-400 rounded text-[3px] flex items-center justify-center font-mono">TS</div>
            <div className="h-2 w-4 bg-slate-900 text-emerald-400 rounded text-[3px] flex items-center justify-center font-mono">PY</div>
            <div className="h-2 w-4 bg-slate-900 text-emerald-400 rounded text-[3px] flex items-center justify-center font-mono">K8</div>
          </div>
          <div className="space-y-0.5">
            <div className="h-0.5 bg-slate-200 rounded w-full"></div>
            <div className="h-0.5 bg-slate-100 rounded w-4/5"></div>
          </div>
        </div>
      </div>
    );
  }

  // 4. Startup Teal & Emerald Layout
  if (style === 'startup') {
    return (
      <div className="border border-teal-200 bg-white rounded-lg shadow-inner h-full overflow-hidden flex flex-col text-[4px] font-sans">
        <div className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white p-1.5 flex items-center justify-between">
          <div>
            <div className="h-1.5 bg-white rounded w-14"></div>
            <div className="h-0.5 bg-teal-200 rounded w-8 mt-0.5"></div>
          </div>
          <div className="h-3 w-3 rounded-full bg-white/20"></div>
        </div>
        <div className="p-2 flex-grow flex flex-col justify-between bg-white">
          <div className="space-y-1">
            <div className="h-0.5 bg-teal-600 rounded w-10"></div>
            <div className="h-0.5 bg-slate-200 rounded w-full"></div>
            <div className="h-0.5 bg-slate-100 rounded w-11/12"></div>
          </div>
          <div className="flex gap-1">
            <div className="h-2 bg-emerald-50 text-emerald-700 border border-emerald-200 px-1 rounded flex items-center font-bold text-[3px]">Impact +40%</div>
          </div>
        </div>
      </div>
    );
  }

  // 5. Swiss Minimalist Clean Grid
  if (style === 'minimalist') {
    return (
      <div className="border border-slate-300 bg-white rounded-lg shadow-inner h-full p-2.5 flex flex-col justify-between text-[4px] font-sans">
        <div className="border-b border-slate-900 pb-1 flex justify-between items-end">
          <div>
            <div className="h-2 bg-slate-900 rounded w-16"></div>
            <div className="h-0.5 bg-slate-500 rounded w-8 mt-0.5"></div>
          </div>
          <span className="text-[3px] font-mono text-slate-400">01</span>
        </div>
        <div className="space-y-1.5">
          <div className="space-y-0.5">
            <div className="h-0.5 bg-slate-800 rounded w-8"></div>
            <div className="h-0.5 bg-slate-200 rounded w-full"></div>
          </div>
          <div className="space-y-0.5">
            <div className="h-0.5 bg-slate-800 rounded w-8"></div>
            <div className="h-0.5 bg-slate-100 rounded w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  // 6. Classic Harvard Ivy League ATS Serif
  return (
    <div className="border border-slate-200 bg-white rounded-lg shadow-inner h-full p-2 flex flex-col justify-between text-[4px] font-serif">
      <div className="text-center space-y-0.5 border-b-2 border-slate-900 pb-1">
        <div className="h-1.5 bg-slate-900 rounded w-16 mx-auto"></div>
        <div className="h-0.5 bg-slate-500 rounded w-10 mx-auto"></div>
      </div>
      <div className="space-y-1 mt-1 font-sans">
        <div className="text-center text-[3px] uppercase font-bold text-slate-800">
          --- Experience ---
        </div>
        <div className="space-y-0.5">
          <div className="h-0.5 bg-slate-300 rounded w-full"></div>
          <div className="h-0.5 bg-slate-100 rounded w-11/12"></div>
        </div>
        <div className="text-center text-[3px] uppercase font-bold text-slate-800">
          --- Education ---
        </div>
      </div>
    </div>
  );
};

export const TemplateGallery: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [pageFilter, setPageFilter] = useState<'all' | 1 | 2>('all');
  const [selectedStyle, setSelectedStyle] = useState<string>('all');

  // Filter templates based on category, search query, page count, and style
  const filteredTemplates = TEMPLATES_CATALOG.filter(t => {
    const matchesSearch = t.role.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.style.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.styleName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory;
    const matchesPage = pageFilter === 'all' || t.pageCount === pageFilter;
    const matchesStyle = selectedStyle === 'all' || t.style === selectedStyle;
    
    return matchesSearch && matchesCategory && matchesPage && matchesStyle;
  });

  const handleUseTemplate = (t: any) => {
    navigate(`/resume/new?template=${t.style}&role=${encodeURIComponent(t.role)}&name=${encodeURIComponent(t.name)}&pages=${t.pageCount}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
      
      {/* Visual Header */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-2xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="bg-indigo-600 text-white text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded-lg">
              100 Canva Designs
            </span>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-1 rounded-lg">
              1-Page & 2-Page Options
            </span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-2">
            <Sparkles className="h-7 w-7 text-indigo-600 animate-pulse" />
            Distinct Resume Template Catalog
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Choose from 6 completely distinct visual architectures (Two-Column, Ivy League, Executive, Terminal Dev, Startup, Minimalist) with dedicated 1-Page and 2-Page layouts.
          </p>
        </div>
      </div>

      {/* Filter and Search controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        
        {/* Row 1: Page Filter & Search */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-slate-100 pb-4">
          
          {/* 1-Page vs 2-Page Toggle Filter */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 w-full md:w-auto">
            <button
              onClick={() => setPageFilter('all')}
              className={`flex-1 md:flex-none px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                pageFilter === 'all'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All Formats ({TEMPLATES_CATALOG.length})
            </button>
            <button
              onClick={() => setPageFilter(1)}
              className={`flex-1 md:flex-none px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                pageFilter === 1
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              1-Page Compact (50)
            </button>
            <button
              onClick={() => setPageFilter(2)}
              className={`flex-1 md:flex-none px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                pageFilter === 2
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              2-Page Senior (50)
            </button>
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
              placeholder="Search by role, style, or name..."
              className="block w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm"
            />
          </div>
        </div>

        {/* Row 2: Category Tabs & Style Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span>Style:</span>
            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-slate-800 font-bold text-xs outline-none cursor-pointer"
            >
              <option value="all">All 6 Visual Styles</option>
              <option value="creative">Silicon Valley Two-Column</option>
              <option value="classic">Harvard Ivy League ATS</option>
              <option value="executive">Executive Navy & Gold</option>
              <option value="developer">Terminal & Code Stack</option>
              <option value="startup">Startup Teal & Emerald</option>
              <option value="minimalist">Swiss Minimalist Grid</option>
            </select>
          </div>
        </div>

      </div>

      {/* Templates Catalog Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredTemplates.map((t, idx) => (
          <div
            key={t.id}
            onClick={() => handleUseTemplate(t)}
            className="group bg-white border border-slate-200 hover:border-indigo-500 shadow-sm hover:shadow-xl rounded-2xl overflow-hidden cursor-pointer flex flex-col h-[360px] justify-between transition-all duration-200 transform hover:-translate-y-1"
          >
            {/* Visual Miniature Preview (Canva Card representation) */}
            <div className="bg-slate-50 h-[190px] border-b border-slate-100 p-3.5 relative flex flex-col justify-between overflow-hidden">
              
              {/* Dynamic Styled Layout Preview */}
              <TemplateMiniature style={t.style} name={t.name} pageCount={t.pageCount} />

              {/* Format Badge overlay on miniature */}
              <div className="absolute top-2 right-2">
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider shadow-sm border ${
                  t.pageCount === 1 
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                }`}>
                  {t.pageCount === 1 ? '📄 1-Page' : '📑 2-Page'}
                </span>
              </div>

              {/* Hover Overlay Button */}
              <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <button className="bg-white text-indigo-600 px-4 py-2 rounded-xl text-xs font-bold shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-200 flex items-center gap-1.5">
                  <Layout className="h-3.5 w-3.5" />
                  Customize {t.pageCount}-Page Layout
                </button>
              </div>

            </div>

            {/* Template Metadata Footer */}
            <div className="p-4 flex-grow flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start gap-1">
                  <h4 className="font-extrabold text-slate-950 text-sm line-clamp-1 leading-snug">{t.name}</h4>
                  <span className="inline-flex shrink-0 items-center rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[9px] font-bold text-slate-700">
                    {t.styleName}
                  </span>
                </div>
                <p className="text-xs font-bold text-indigo-600 mt-1 uppercase tracking-wider">{t.role}</p>
                <p className="text-[11px] text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">{t.description}</p>
              </div>
              
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-2 text-xs text-slate-400">
                <span className="font-medium">Canva #{idx + 1}</span>
                <span className="font-bold text-indigo-600 group-hover:underline flex items-center gap-1">
                  Open Canvas &rarr;
                </span>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};

