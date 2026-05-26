import FAQ from '@/components/faq/FAQ';
import React, { useState, useEffect } from 'react';

const LandingPage = () => {
  const [activeSection, setActiveSection] = useState('home');
  const [openFaq, setOpenFaq] = useState(null);
  const [showMore, setShowMore] = useState(false);
  const [activeTab, setActiveTab] = useState('m.t. everest');

  const text =
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem ipsum dolor sit amet, consectetur adipiscing elit.";

  // FAQ data with answers
  const faqs = [
    {
      question: "What is your professional background and expertise?",
      answer: "I am a professional high-altitude mountaineer and Sherpa guide based in the Himalayas. My expertise lies in leading expeditions to 8000-meter peaks, logistical planning for high-altitude camps, and managing safety protocols in extreme weather conditions."
    },
    {
      question: "How many mountains have you climbed?",
      answer: "I have successfully summited over 14 peaks above 8000 meters, including all the major peaks of the Himalayas. This includes multiple ascents of Mt. Everest, K2, and Lhotse."
    },
    {
      question: "How many persons have you rescued?",
      answer: "Throughout my career, I have been involved in numerous rescue operations in the 'Death Zone'. While exact numbers are hard to track, I have personally assisted in bringing down dozens of climbers from critical situations where their lives were at risk."
    },
    {
      question: "What is your best climb ever?",
      answer: "My winter ascent of K2 stands out as one of my most significant achievements. The conditions were incredibly harsh, and the team had to push through extreme physical and mental exhaustion to reach the summit safely."
    },
    {
      question: "Have you seen anyone die during your climb?",
      answer: "Unfortunately, yes. High-altitude climbing is dangerous, and I have witnessed the harsh reality of the mountains. These experiences have only strengthened my resolve to ensure better safety measures and preparedness for every client I guide."
    }
  ];

  const expeditionData = [
    {
      mountainName: 'M.t. Everest',
      images: [
        'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=400&h=300&fit=crop',
      ],
      description:
        'Mount Everest is the highest mountain in the world, famous for its breathtaking snowy peaks and challenging climbing routes.',
    },

    {
      mountainName: 'K2',
      images: [
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=400&h=300&fit=crop',
      ],
      description:
        'K2 is known as one of the most dangerous mountains to climb due to its steep slopes and extreme weather conditions.',
    },

    {
      mountainName: 'Annapurna',
      images: [
        'https://images.unsplash.com/photo-1528164344705-47542687000d?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=300&fit=crop',
      ],
      description:
        'Annapurna offers beautiful trekking routes, stunning landscapes, and a rich cultural experience in the Himalayas.',
    },
  ];

  const activeMountain = expeditionData.find(
    (item) => item.mountainName.toLowerCase() === activeTab
  );
  // Navigation items mapped to section IDs
  const navItems = [
    { label: 'Home', id: 'home' },
    { label: 'About Me', id: 'about' },
    { label: 'Expeditions', id: 'expeditions' },
    { label: 'Blog', id: 'blog' },
    { label: 'Achievements', id: 'achievements' },
  ];

  // Smooth scroll to section
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(sectionId);
    }
  };

  // Update active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      const sections = navItems.map(item => document.getElementById(item.id));
      const scrollPosition = window.scrollY + 100; // Offset for navbar

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(navItems[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-gray-800 font-sans">
      {/* Navigation */}
      <nav className="sticky top-0 bg-slate-100/95 backdrop-blur-sm z-50 px-4 sm:px-6 lg:px-8 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center h-16">
            <div
              className="text-gray-800 font-semibold text-lg cursor-pointer hover:text-red-600 transition"
              onClick={() => scrollToSection('home')}
            >
              Gelje sherpa
            </div>
            <div className="hidden md:flex text-lg space-x-8">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  className={`text-sm tracking-wider hover:text-red-600 transition ${activeSection === item.id
                    ? 'text-black font-semibold'
                    : 'text-gray-800'
                    }`}
                  onClick={() => scrollToSection(item.id)}
                >
                  {item.label}
                </button>
              ))}
              <div className="relative">
                <input
                  type="text"
                  placeholder="search.."
                  className="bg-gray-800 text-white text-sm px-4 py-2 pl-10 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <svg className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        id="home"
        className="relative bg-cover bg-center bg-no-repeat py-20 px-4 sm:px-6 lg:px-8 scroll-mt-20"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&h=900&fit=crop')",
        }}
      >
        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-black/50"></div>

        {/* Content */}
        <div
          className="relative z-10 max-w-4xl mx-auto text-white"
        >
          <h1 className="text-6xl sm:text-7xl font-bold leading-tight">
            <span className="block">A</span>
            <span className="block">Sherpa</span>
            <span className="block">Professional</span>
          </h1>
        </div>
      </section>

      {/* About Me Section */}
      <section id="about" className="bg-gray-600 py-16 px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2
                className={`text-7xl font-bold mb-6 transition-colors duration-300 ${showMore ? "text-red-500" : "text-blue-100"
                  }`}
              >
                About me
              </h2>

              <p
                className={`text-2xl mb-6 leading-relaxed transition-all duration-300 ${showMore
                  ? "text-blue-100/90"
                  : "text-blue-100/90 line-clamp-2"
                  }`}
              >
                {text}
              </p>

              <button
                onClick={() => setShowMore(!showMore)}
                className={`border px-6 py-2 rounded transition flex items-center gap-2 ${showMore
                  ? "border-red-500 text-red-500 bg-red-500 text-white"
                  : "border-blue-100 text-blue-100 bg-blue-100 text-teal-800"
                  }`}
              >
                {showMore ? "Show less" : "Show more"}
                <span>{showMore ? "↑" : "→"}</span>
              </button>
            </div>
            <div className="flex justify-center lg:justify-end">
              <img
                src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=500&h=600&fit=crop"
                alt="Gelje Sherpa"
                className="rounded-lg shadow-xl w-full max-w-md"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Expeditions Section */}
      <section
        id="expeditions"
        className="bg-slate-200 py-16 px-4 sm:px-6 lg:px-8 scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto">

          {/* Heading */}
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Some of my Greatest Expedition
            </h2>

            <p className="text-gray-600 max-w-2xl mx-auto">
              {activeMountain.description}
            </p>
          </div>

          {/* Tabs */}
          <div className="flex justify-center gap-8 mb-8">
            {expeditionData.map((item) => (
              <button
                key={item.mountainName}
                onClick={() => setActiveTab(item.mountainName.toLowerCase())}
                className={`text-sm font-medium pb-2 border-b-2 transition ${activeTab === item.mountainName.toLowerCase()
                  ? 'border-gray-800 text-gray-800'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
              >
                {item.mountainName}
              </button>
            ))}
          </div>

          {/* Image Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {activeMountain.images.map((img, index) => (
              <div key={index} className="space-y-3">
                <div className="aspect-[4/3] rounded-lg overflow-hidden">
                  <img
                    src={img}
                    alt={`${activeMountain.mountainName} ${index + 1}`}
                    className="w-full h-full object-cover hover:scale-105 transition duration-300"
                  />
                </div>

                <p className="text-sm text-gray-600 text-center">
                  {activeMountain.mountainName} Expedition {index + 1}
                </p>
              </div>
            ))}
          </div>

          {/* Button */}
          <div className="text-center">
            <button className="bg-gray-700 text-white px-8 py-2 rounded hover:bg-gray-800 transition">
              View All
            </button>
          </div>
        </div>
      </section>

      {/* Story/Blog Section */}
      <section id="blog" className="bg-gray-500 py-16 px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-start mb-12">
            <div className="max-w-md">
              <h2 className="text-2xl font-bold text-blue-100 mb-4">Some of my Story</h2>
              <p className="text-blue-100/90">Lorem ipsum dolor sit amet, consectetur adipiscing elit.Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
            </div>
            <button className="bg-blue-200 text-teal-900 px-6 py-2 rounded hover:bg-blue-300 transition">
              View All
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="bg-teal-700/50 p-6 rounded-lg border border-teal-600">
                <div className="w-10 h-10 bg-blue-100 rounded flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-teal-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className="text-blue-100 text-sm leading-relaxed">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut et massa mi. Aliquam in hendrerit urna. Pellentesque sit amet sapien fringilla, mattis ligula consectetur, ultrices mauris.
                </p>
                <div className="mt-4 w-10 h-10 bg-blue-100 rounded-full"></div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Archive/Achievements Section */}
      <section id="achievements" className="g-slate-200 py-16 px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
            <h2 className="text-3xl font-bold text-gray-800">Achievements</h2>
            <div className="flex flex-col items-start lg:items-end justify-center">
              <p className="text-lg text-gray-800 mb-2">
                We were running like <span className="font-semibold">Usain Bolt </span> at altitude, brother.
              </p>
              <button className="text-gray-600 hover:text-gray-800 flex items-center gap-2 text-sm">
                Show more <span>→</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&h=600&fit=crop',
              'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=500&h=600&fit=crop',
              'https://images.unsplash.com/photo-1528164344705-47542687000d?w=400&h=600&fit=crop',
            ].map((img, index) => (
              <div key={index} className="aspect-[3/4] rounded-lg overflow-hidden">
                <img
                  src={img}
                  alt={`Archive ${index + 1}`}
                  className="w-full h-full object-cover hover:scale-105 transition duration-300"
                />
              </div>
            ))}
          </div>
        </div>
      </section>



      {/* FAQ Section with Answers */}
      <section id="faq" className="bg-slate-100 py-16 px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-800 mb-8">Frequently Asked Questions</h2>
          <div className="space-y-1">
            <FAQ />


          </div>
        </div>
      </section>

      {/* Footer/Contact Section */}
      <footer id="contact" className="bg-gray-500 py-12 px-4 sm:px-6 lg:px-8 border-t border-teal-700 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-3xl font-bold text-blue-100">Gelje Sherpa</h3>
            </div>
            <div className="lg:ml-auto w-full max-w-md">
              <h4 className="text-blue-100 text-lg mb-4">Direct communication</h4>
              <div className="space-y-3">
                <input
                  type="email"
                  placeholder="Enter E-mail here"
                  className="w-full px-4 py-2 bg-transparent border border-blue-100/30 rounded text-blue-100 placeholder-blue-100/50 focus:outline-none focus:border-blue-100"
                />
                <textarea
                  placeholder="Write your suggestion here"
                  rows={3}
                  className="w-full px-4 py-2 bg-transparent border border-blue-100/30 rounded text-blue-100 placeholder-blue-100/50 focus:outline-none focus:border-blue-100 resize-none"
                />
                <button className="w-full bg-blue-200 text-teal-900 py-2 rounded hover:bg-blue-300 transition font-medium">
                  Send
                </button>
              </div>
            </div>

            <div >
               @<span > {new Date().getFullYear()} </span> Gelje Sherpa. All rights reserved.
            </div>

           
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;