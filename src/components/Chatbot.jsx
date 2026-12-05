import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { X, Send, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

// AI orb: red gradient core with a spinning conic ring (replaces the old robot image).
const BotIcon = ({ size = 32 }) => (
  <span className="relative inline-flex items-center justify-center rounded-full shrink-0" style={{ width: size, height: size }}>
    <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#dc2626,#f59e0b,#7f1d1d,#dc2626)] animate-spin [animation-duration:4s]" />
    <span className="absolute inset-[2px] rounded-full bg-gradient-to-br from-red-600 via-red-800 to-black" />
    <Sparkles className="relative text-white" style={{ width: size * 0.5, height: size * 0.5 }} />
  </span>
);

const ruleBasedResponses = {
  "kisandu": "Kisandu Wethmal is a highly motivated Software Engineering student and AI enthusiast. He is passionate about building scalable web applications, designing elegant user interfaces, and implementing state-of-the-art AI/ML solutions. He is dedicated to transforming innovative ideas into high-performance software!",
  "assistance": "Kisandu can assist you in multiple ways:\n\n🤖 AI & Machine Learning Integration (LLMs, Computer Vision)\n💻 Full-Stack Web Development (React, Node.js, Spring Boot)\n🎨 UI/UX Design & Frontend Redesign\n📱 Mobile App Development & System Architecture\n\nFeel free to ask about his specific skills or contact him to collaborate!",
  "skills": "I am proficient in React, Node.js, Spring Boot, Python, and specialize in integrating Machine Learning models.",
  "contact": "You can reach me at kisanduofficially@gmail.com, or use the WhatsApp button on the screen! (+94 76 993 0678)",
  "education": "I am currently pursuing a BSc (Hons) in Software Engineering at Coventry University London.",
  "experience": "I am working as a Software Engineer Intern at the Ministry of Digital Economy, focusing on Full-Stack & AI Development.",
  "default": "Thanks for your message! I'm Kishu AI, a pre-programmed AI assistant bot. Feel free to ask about Kisandu, Kisandu's assistance, his skills, education, experience, or for contact info!"
};

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious();
    if (previous !== undefined && latest > previous && latest > 150 && !isOpen) {
      setIsVisible(false);
    } else {
      setIsVisible(true);
    }
  });

  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi! I am Kishu AI 🤖.\n\nWould you like to know more about Kisandu or how Kisandu\'s assistance can help you with your next software/AI project?' }
  ]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen]);

  const handleOptionClick = (key) => {
    const userDisplayMap = {
      kisandu: "Tell me about Kisandu.",
      assistance: "How can Kisandu assist me?",
      skills: "Tell me about your tech stack and skills.",
      contact: "How can I contact you?",
      education: "Where did you study?",
      experience: "Tell me about your work experience."
    };

    setMessages(prev => [...prev, { sender: 'user', text: userDisplayMap[key] }]);

    setTimeout(() => {
      setMessages(prev => [...prev, { sender: 'bot', text: ruleBasedResponses[key] }]);
    }, 600);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMessage = inputText.trim();
    setMessages(prev => [...prev, { sender: 'user', text: userMessage }]);
    setInputText('');

    // Determine bot response using basic keyword matching
    setTimeout(() => {
      let responseKey = 'default';
      const lowerInput = userMessage.toLowerCase();

      if (lowerInput.includes('kisandu') && (lowerInput.includes('assist') || lowerInput.includes('help') || lowerInput.includes('service') || lowerInput.includes('work'))) {
        responseKey = 'assistance';
      } else if (lowerInput.includes('assist') || lowerInput.includes('help') || lowerInput.includes('service') || lowerInput.includes('what can you do')) {
        responseKey = 'assistance';
      } else if (lowerInput.includes('kisandu') || lowerInput.includes('who is')) {
        responseKey = 'kisandu';
      } else if (lowerInput.includes('skill') || lowerInput.includes('tech') || lowerInput.includes('react') || lowerInput.includes('stack')) {
        responseKey = 'skills';
      } else if (lowerInput.includes('contact') || lowerInput.includes('email') || lowerInput.includes('whatsapp') || lowerInput.includes('phone') || lowerInput.includes('number')) {
        responseKey = 'contact';
      } else if (lowerInput.includes('education') || lowerInput.includes('study') || lowerInput.includes('degree') || lowerInput.includes('university') || lowerInput.includes('college')) {
        responseKey = 'education';
      } else if (lowerInput.includes('experience') || lowerInput.includes('work') || lowerInput.includes('job') || lowerInput.includes('intern') || lowerInput.includes('project')) {
        responseKey = 'experience';
      } else if (lowerInput.includes('hi') || lowerInput.includes('hello') || lowerInput.includes('hey')) {
        setMessages(prev => [...prev, { sender: 'bot', text: "Hello! How can I help you today? Please ask me about Kisandu or how Kisandu's assistance can help you." }]);
        return;
      }

      setMessages(prev => [...prev, { sender: 'bot', text: ruleBasedResponses[responseKey] }]);
    }, 800);
  };

  return (
    <>
      {/* Speech bubble / Tooltip next to the launcher */}
      {!isOpen && isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 1.5, duration: 0.4 }}
          className="fixed bottom-24 right-6 lg:bottom-28 lg:right-10 z-[100] bg-neutral-900 text-white text-[11px] px-3.5 py-2 rounded-xl shadow-2xl border border-red-900/60 flex items-center gap-1.5 pointer-events-none whitespace-nowrap font-medium tracking-wide uppercase"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
          Ask Anything
          {/* Subtle Speech Bubble Arrow */}
          <div className="absolute bottom-[-5px] right-6 w-2.5 h-2.5 bg-neutral-900 border-r border-b border-red-900/60 rotate-45"></div>
        </motion.div>
      )}

      <motion.button
        variants={{
          visible: { opacity: 1, y: 0, scale: 1 },
          hidden: { opacity: 0, y: 50, scale: 0.8 }
        }}
        animate={isVisible ? "visible" : "hidden"}
        initial="visible"
        transition={{ duration: 0.4, ease: "easeInOut" }}
        onClick={() => setIsOpen(true)}
        aria-label="Open Kishu AI chat"
        className="fixed bottom-6 right-6 lg:bottom-10 lg:right-10 z-[100] w-14 h-14 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(220,38,38,0.55)] hover:scale-110 transition-transform"
      >
        <div className="relative w-full h-full flex items-center justify-center">
          <BotIcon size={56} />
          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-400 border-2 border-black animate-pulse"></span>
        </div>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-4 md:right-6 lg:right-10 z-[100] w-[calc(100vw-2rem)] md:w-80 lg:w-96 bg-neutral-950/95 backdrop-blur-xl text-white shadow-2xl shadow-red-950/50 overflow-hidden flex flex-col rounded-2xl border border-white/10 max-h-[80vh]"
          >
            <div className="bg-gradient-to-r from-red-900/70 to-black text-white p-4 flex justify-between items-center border-b border-white/10 z-10">
              <div className="font-bold tracking-wide flex items-center gap-3">
                <div className="relative">
                  <BotIcon size={32} />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-400 border border-black animate-pulse"></span>
                </div>
                <div>
                  <div className="text-sm font-semibold">Kishu AI</div>
                  <div className="text-[10px] text-green-400 font-normal">Online & Ready to Help</div>
                </div>
              </div>
              <Button variant="ghost" size="icon" aria-label="Close chat" onClick={() => setIsOpen(false)} className="text-white/70 hover:text-white">
                <X />
              </Button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-transparent flex flex-col custom-scrollbar" style={{ height: '320px' }}>
              {messages.map((msg, i) => (
                <div key={i} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.sender === 'bot' && (
                    <BotIcon size={28} />
                  )}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, originY: 1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`max-w-[78%] p-3 text-sm rounded-2xl whitespace-pre-line ${msg.sender === 'user' ? 'bg-red-600 text-white rounded-br-none' : 'bg-white/[0.06] text-white/90 border border-white/10 rounded-bl-none'}`}
                  >
                    {msg.text}
                  </motion.div>
                </div>
              ))}
              {/* Dummy div to scroll to */}
              <div ref={messagesEndRef} className="h-1 w-full" />
            </div>

            {/* Quick Option Buttons */}
            <div className="p-3 border-t border-white/10 flex gap-2 overflow-x-auto whitespace-nowrap hide-scrollbar">
              <Button variant="secondary" size="sm" onClick={() => handleOptionClick('kisandu')} className="rounded-full shrink-0 hover:bg-primary">
                About Kisandu
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleOptionClick('assistance')} className="rounded-full shrink-0 hover:bg-primary">
                Kisandu's Assistance
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleOptionClick('skills')} className="rounded-full shrink-0 hover:bg-primary">
                Skills Setup
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleOptionClick('experience')} className="rounded-full shrink-0 hover:bg-primary">
                Experience
              </Button>
              <Button variant="secondary" size="sm" onClick={() => handleOptionClick('contact')} className="rounded-full shrink-0 hover:bg-primary">
                Contact Info
              </Button>
            </div>

            {/* Real Text Input */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 flex gap-2 shrink-0">
              <Input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 rounded-full"
              />
              <Button type="submit" size="icon" aria-label="Send" disabled={!inputText.trim()} className="rounded-full shrink-0">
                <Send />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chatbot;
