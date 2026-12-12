import { useState } from "react";
import { UserCircle2, Calendar, Trophy, Settings, Sparkles, CheckCircle2, BookOpen, Utensils, Edit3, ArrowRight, Star, Bell, Mic, Palette, Play, Wind, Music, Pencil, Dumbbell, Heart, Coffee, Moon } from "lucide-react";
import { AppShell } from "@/components/AppShell";

type CheckInState = 0 | 1 | 2 | 3;

interface Activity {
  id: string;
  title: string;
  desc: string;
  icon: React.ElementType;
  color: string;
  btnLabel: string;
  time: string;
  place: string;
}

const GOOD_ACTIVITIES: Activity[] = [
  { id: "snack", title: "Snack Time", desc: "Fuel your brain with something yummy and healthy!", icon: Utensils, color: "bg-secondary/20 border-secondary text-secondary-foreground", btnLabel: "I'm munching!", time: "4:00 PM", place: "Kitchen" },
  { id: "homework", title: "Homework Hero", desc: "You're feeling great — perfect time to knock out some tasks!", icon: Edit3, color: "bg-accent/20 border-accent text-accent-foreground", btnLabel: "Let's do this!", time: "4:30 PM", place: "Desk" },
  { id: "reading", title: "Reading Time", desc: "Pick a book you love and dive into a new adventure!", icon: BookOpen, color: "bg-primary/20 border-primary text-primary", btnLabel: "Start reading!", time: "5:00 PM", place: "Living Room" },
];

const BAD_ACTIVITIES: Activity[] = [
  { id: "breathe", title: "Breathing Break", desc: "Take slow deep breaths — in for 4, hold for 4, out for 4. You've got this.", icon: Wind, color: "bg-blue-100 border-blue-300 text-blue-700", btnLabel: "Start breathing", time: "Now", place: "Anywhere cozy" },
  { id: "music", title: "Calm Music", desc: "Listen to your favourite calming songs and let your mind rest.", icon: Music, color: "bg-purple-100 border-purple-300 text-purple-700", btnLabel: "Play music", time: "4:00 PM", place: "Your room" },
  { id: "journal", title: "Feelings Journal", desc: "Write or draw how you feel — getting it out always helps.", icon: Pencil, color: "bg-pink-100 border-pink-300 text-pink-700", btnLabel: "Open journal", time: "4:30 PM", place: "Quiet spot" },
  { id: "stretch", title: "Gentle Stretch", desc: "A few easy stretches to shake off the tension from your day.", icon: Dumbbell, color: "bg-green-100 border-green-300 text-green-700", btnLabel: "Let's stretch!", time: "5:00 PM", place: "Living Room" },
  { id: "snack", title: "Comfort Snack", desc: "Have a small snack you enjoy — it can really lift your mood!", icon: Coffee, color: "bg-amber-100 border-amber-300 text-amber-700", btnLabel: "Get my snack", time: "5:30 PM", place: "Kitchen" },
  { id: "rest", title: "Rest Time", desc: "It's okay to just rest. Close your eyes and take a quiet break.", icon: Moon, color: "bg-indigo-100 border-indigo-300 text-indigo-700", btnLabel: "Rest now", time: "6:00 PM", place: "Bedroom" },
];

const CheckIns = () => {
  const [checkInState, setCheckInState] = useState<CheckInState>(0);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("Check-in");
  const [completedActivities, setCompletedActivities] = useState<Set<string>>(new Set());
  const [celebActivity, setCelebActivity] = useState<string | null>(null);
  const [totalStars, setTotalStars] = useState(350);

  const isGoodMood = selectedMood === 'Great' || selectedMood === 'Good';
  const planActivities = isGoodMood ? GOOD_ACTIVITIES : BAD_ACTIVITIES;

  const handleActivityClick = (id: string, title: string) => {
    if (completedActivities.has(id)) return;
    setCelebActivity(title);
    setCompletedActivities(prev => new Set([...prev, id]));
    setTotalStars(s => s + 50);
  };

  const handleCelebClose = () => {
    setCelebActivity(null);
  };

  const handleStartCheckIn = () => setCheckInState(1);

  const handleMoodSelect = (mood: string) => {
    setSelectedMood(mood);
    setCheckInState(2);
  };

  const navItems = [
    { label: "Check-in", icon: Sparkles },
    { label: "My Plan", icon: Calendar },
    { label: "Rewards", icon: Trophy },
    { label: "Settings", icon: Settings },
  ];

  const moodOptions = [
    { text: "Great", colorClass: "bg-[#e8f5e9] border-[#a5d6a7] text-[#2e7d32] hover:bg-[#c8e6c9]" },
    { text: "Good", colorClass: "bg-[#e3f2fd] border-[#90caf9] text-[#1565c0] hover:bg-[#bbdefb]" },
    { text: "Okay", colorClass: "bg-[#fff3e0] border-[#ffcc80] text-[#ef6c00] hover:bg-[#ffe0b2]" },
    { text: "Meh", colorClass: "bg-[#f3e5f5] border-[#ce93d8] text-[#7b1fa2] hover:bg-[#e1bee7]" },
    { text: "Sad", colorClass: "bg-[#ffebee] border-[#ef9a9a] text-[#c62828] hover:bg-[#ffcdd2]" }
  ];

  const renderCheckInTab = () => {
    if (checkInState === 0) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center animate-fade-up min-h-[500px] relative overflow-hidden">
          
          {/* Animated decorative shapes for Start Screen */}
          <div className="absolute top-10 left-10 text-secondary animate-float-slow opacity-60">
            <Star fill="currentColor" size={48} />
          </div>
          <div className="absolute bottom-20 right-10 text-primary animate-float-fast opacity-60">
            <Sparkles fill="currentColor" size={56} />
          </div>
          <div className="absolute top-20 right-20 text-accent animate-float-slow opacity-60" style={{ animationDelay: '1s' }}>
            <div className="w-12 h-12 rounded-full bg-accent/40 border-4 border-accent border-dashed animate-[spin_10s_linear_infinite]" />
          </div>
          <div className="absolute bottom-10 left-20 text-muted-foreground animate-float-fast opacity-40" style={{ animationDelay: '0.5s' }}>
            <div className="w-16 h-16 rounded-[2rem] bg-foreground/5 border-4 border-foreground/10 rotate-12" />
          </div>

          <div className="w-32 h-32 rounded-full bg-primary/20 border-2 border-primary flex items-center justify-center mb-8 shadow-pop-sm relative z-10 animate-pulse-glow">
            <Sparkles size={64} className="text-primary" />
          </div>
          <h1 className="text-5xl font-black text-foreground mb-4 relative z-10">Time to Check-in!</h1>
          <p className="text-xl text-muted-foreground font-bold mb-10 max-w-lg leading-relaxed relative z-10">
            Let's take a quick moment to see how you're feeling and plan the rest of your day.
          </p>
          <button 
            onClick={handleStartCheckIn}
            className="px-12 py-5 rounded-full border-2 border-foreground font-black text-2xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-pop hover:-translate-y-2 hover:shadow-pop-md transition-all active:scale-95 flex items-center gap-4 relative z-10"
          >
            Start Check-in <Play size={24} fill="currentColor" />
          </button>
        </div>
      );
    }

    if (checkInState === 1) {
      return (
        <div className="animate-fade-up flex flex-col h-full">
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-black text-primary mb-2 tracking-tight">Hey Buddy!</h1>
            <h2 className="text-3xl font-bold text-foreground">How was your school day?</h2>
          </div>

          <div className="calm-card p-8 md:p-12 bg-background/80 backdrop-blur-sm border-2 border-foreground shadow-pop mb-8">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {moodOptions.map((mood, index) => (
                <button
                  key={mood.text}
                  onClick={() => handleMoodSelect(mood.text)}
                  className={`py-8 px-4 rounded-2xl border-2 shadow-pop-sm hover:-translate-y-2 hover:shadow-pop active:scale-95 transition-all flex items-center justify-center group ${mood.colorClass}`}
                  style={{ animation: `fade-up 0.4s ease ${index * 80}ms forwards`, opacity: 0 }}
                >
                  <span className="font-black text-2xl md:text-3xl transition-transform group-hover:scale-110">{mood.text}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mt-auto">
            <div className="calm-card p-6 border-2 border-foreground shadow-pop-sm bg-background/80 backdrop-blur-sm flex flex-col justify-center items-center">
              <h3 className="text-sm font-black text-primary uppercase tracking-widest mb-4">Daily Progress</h3>
              <div className="flex gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className={`w-8 h-8 rounded-full border-2 border-foreground shadow-sm ${i <= 2 ? 'bg-secondary scale-110' : 'bg-muted'}`} />
                ))}
              </div>
              <p className="font-bold text-muted-foreground text-sm">2 out of 5 bubbles filled!</p>
            </div>
            
            <div className="calm-card p-6 border-2 border-foreground shadow-pop-sm bg-background/80 backdrop-blur-sm flex items-center gap-6">
              <div className="w-16 h-16 shrink-0 rounded-full bg-secondary border-2 border-foreground flex items-center justify-center shadow-sm">
                <Trophy size={28} className="text-secondary-foreground" />
              </div>
              <div>
                <h3 className="text-xl font-black mb-1">Almost there!</h3>
                <p className="text-sm font-bold text-muted-foreground leading-snug">Check-in today to earn 50 Stars for your collection.</p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    const done = completedActivities.size;
    const total = planActivities.length;

    return (
      <div className="animate-fade-up">
        {/* Celebration popup */}
        {celebActivity && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={handleCelebClose}>
            <div className="bg-background border-4 border-foreground rounded-[2rem] shadow-pop p-10 flex flex-col items-center gap-4 max-w-sm mx-4 animate-fade-up" onClick={e => e.stopPropagation()}>
              <div className="text-6xl">🎉</div>
              <h2 className="text-3xl font-black text-center text-primary">Amazing!</h2>
              <p className="text-lg font-bold text-center text-muted-foreground">You completed <span className="text-foreground">{celebActivity}</span>!</p>
              <p className="text-sm font-bold text-secondary">+50 ⭐ Stars earned!</p>
              <button onClick={handleCelebClose} className="mt-2 px-8 py-3 rounded-full border-2 border-foreground font-black bg-primary text-primary-foreground hover:bg-primary/90 shadow-pop-sm active:scale-95 transition-all">
                Keep going! 🚀
              </button>
            </div>
          </div>
        )}

        <div className="mb-6">
          <h1 className="text-4xl md:text-5xl font-black text-primary mb-2 tracking-tight">
            {isGoodMood ? "Awesome! Let's make today great! 🌟" : selectedMood === 'Okay' ? "Thanks for sharing! 💛" : "I'm here for you. Let's take it easy. 🌿"}
          </h1>
          <h2 className="text-2xl font-bold text-foreground">
            {isGoodMood ? "Here's your power-packed afternoon plan:" : "Here's your gentle reset plan for today:"}
          </h2>
        </div>

        {/* Progress bar */}
        <div className="calm-card p-5 border-2 border-foreground shadow-pop-sm bg-background/80 mb-6 flex items-center gap-4">
          <div className="flex-1">
            <div className="flex justify-between mb-2">
              <span className="font-black text-sm">{done} of {total} activities done</span>
              <span className="font-bold text-sm text-secondary">{done * 50} ⭐ earned today</span>
            </div>
            <div className="w-full h-4 rounded-full bg-muted border-2 border-foreground overflow-hidden">
              <div className="h-full bg-primary transition-all duration-500 rounded-full" style={{ width: `${total > 0 ? (done / total) * 100 : 0}%` }} />
            </div>
          </div>
          {done === total && total > 0 && <span className="text-2xl">🏆</span>}
        </div>

        <div className="grid md:grid-cols-3 gap-5 mb-6">
          {planActivities.map((act) => {
            const Icon = act.icon;
            const done = completedActivities.has(act.id);
            return (
              <div key={act.id} className={`calm-card border-2 border-foreground shadow-pop flex flex-col bg-background overflow-hidden group transition-all ${done ? 'opacity-70' : 'hover:-translate-y-2'}`}>
                <div className={`h-28 flex items-center justify-center border-b-2 border-foreground relative overflow-hidden ${act.color.split(' ')[0]}`}>
                  <Icon size={44} className="opacity-30 group-hover:scale-110 transition-transform" />
                  <div className={`absolute top-3 right-3 w-9 h-9 rounded-full border-2 border-foreground flex items-center justify-center shadow-sm ${act.color.split(' ')[0]}`}>
                    {done ? <CheckCircle2 size={18} className="text-green-600" /> : <Icon size={18} />}
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-lg font-black mb-1">{act.title}</h3>
                  <p className="text-xs font-bold text-muted-foreground mb-4 leading-relaxed flex-1">{act.desc}</p>
                  <button
                    onClick={() => !done && handleActivityClick(act.id, act.title)}
                    className={`w-full py-3 rounded-full border-2 border-foreground font-black transition-all shadow-sm active:scale-95 ${
                      done
                        ? 'bg-green-100 text-green-700 cursor-default'
                        : 'bg-primary/20 text-primary hover:bg-primary hover:text-primary-foreground'
                    }`}
                  >
                    {done ? '✅ Done!' : act.btnLabel}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-center mt-4">
          <button
            onClick={() => { setCheckInState(0); setSelectedMood(null); }}
            className="text-sm font-black text-muted-foreground hover:text-foreground underline underline-offset-4"
          >
            Restart Check-in (Demo)
          </button>
        </div>
      </div>
    );
  };

  const renderMyPlan = () => {
    const activities = selectedMood ? planActivities : GOOD_ACTIVITIES;
    return (
    <div className="animate-fade-up max-w-4xl mx-auto w-full h-full flex flex-col">
      <div className="mb-8 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-accent border-2 border-foreground flex items-center justify-center shadow-pop-sm">
          <Calendar size={32} className="text-accent-foreground" />
        </div>
        <div>
          <h1 className="text-4xl font-black text-foreground mb-1">My Plan</h1>
          <p className="text-lg font-bold text-muted-foreground">{selectedMood ? (isGoodMood ? "Your power-packed afternoon plan!" : "Your gentle reset plan for today.") : "Complete your check-in to see your plan!"}</p>
        </div>
      </div>

      <div className="space-y-4">
        {activities.map((act) => {
          const Icon = act.icon;
          const done = completedActivities.has(act.id);
          return (
            <div key={act.id} className={`calm-card p-6 flex items-center gap-6 bg-background border-2 border-foreground shadow-pop-sm hover:-translate-y-1 transition-all ${done ? 'opacity-60' : ''}`}>
              <div className={`w-16 h-16 rounded-2xl border-2 border-foreground flex items-center justify-center shrink-0 ${act.color.split(' ')[0]}`}>
                <Icon size={32} />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-black mb-1">{act.title}</h3>
                <p className="font-bold text-muted-foreground">{act.time} • {act.place}</p>
              </div>
              <button
                onClick={() => !done && handleActivityClick(act.id, act.title)}
                className={`w-12 h-12 rounded-full border-2 border-foreground flex items-center justify-center shadow-sm transition-all active:scale-95 ${
                  done ? 'bg-green-100' : 'bg-primary hover:bg-primary/80'
                }`}
              >
                {done ? <CheckCircle2 size={24} className="text-green-600" /> : <ArrowRight size={24} className="text-primary-foreground" />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
  };

  const renderRewards = () => (
    <div className="animate-fade-up max-w-4xl mx-auto w-full">
      <div className="mb-8 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-secondary border-2 border-foreground flex items-center justify-center shadow-pop-sm">
          <Trophy size={32} className="text-secondary-foreground" />
        </div>
        <div>
          <h1 className="text-4xl font-black text-foreground mb-1">Rewards</h1>
          <p className="text-lg font-bold text-muted-foreground">Keep checking in to earn more stars!</p>
        </div>
      </div>

      <div className="calm-card p-8 bg-background border-2 border-foreground shadow-pop mb-8 flex flex-col items-center justify-center py-12">
        <div className="w-32 h-32 rounded-full bg-primary/20 flex items-center justify-center mb-6 border-4 border-primary">
          <Star size={64} className="text-primary fill-primary" />
        </div>
        <h2 className="text-6xl font-black mb-4 text-foreground">{totalStars}</h2>
        <p className="text-xl font-bold text-muted-foreground">Total Stars Collected</p>
      </div>

      <h3 className="text-2xl font-black mb-6">Badges</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1,2,3,4].map((i) => (
          <div key={i} className="calm-card p-6 bg-background border-2 border-foreground shadow-pop-sm flex flex-col items-center justify-center text-center">
            <div className={`w-16 h-16 rounded-full border-2 border-foreground flex items-center justify-center mb-3 shadow-sm ${i === 1 ? 'bg-secondary' : 'bg-muted'}`}>
              <Trophy size={28} className={i === 1 ? 'text-secondary-foreground' : 'text-muted-foreground'} />
            </div>
            <h4 className="font-bold text-sm">{i === 1 ? '7-Day Streak' : 'Locked Badge'}</h4>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="animate-fade-up max-w-4xl mx-auto w-full">
      <div className="mb-8 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-foreground border-2 border-foreground flex items-center justify-center shadow-pop-sm">
          <Settings size={32} className="text-background" />
        </div>
        <div>
          <h1 className="text-4xl font-black text-foreground mb-1">Settings</h1>
          <p className="text-lg font-bold text-muted-foreground">Customize your experience.</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="calm-card p-6 bg-background border-2 border-foreground shadow-pop-sm flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary">
              <Bell size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black">Check-in Reminders</h3>
              <p className="text-sm font-bold text-muted-foreground">Get notified when it's time to check-in.</p>
            </div>
          </div>
          <div className="w-14 h-8 rounded-full bg-primary border-2 border-foreground relative cursor-pointer shadow-inner">
            <div className="absolute right-1 top-1 w-5 h-5 rounded-full bg-background border-2 border-foreground" />
          </div>
        </div>

        <div className="calm-card p-6 bg-background border-2 border-foreground shadow-pop-sm flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center text-secondary">
              <Mic size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black">Voice Assistant</h3>
              <p className="text-sm font-bold text-muted-foreground">Allow Buddy to read questions out loud.</p>
            </div>
          </div>
          <div className="w-14 h-8 rounded-full bg-primary border-2 border-foreground relative cursor-pointer shadow-inner">
            <div className="absolute right-1 top-1 w-5 h-5 rounded-full bg-background border-2 border-foreground" />
          </div>
        </div>

        <div className="calm-card p-6 bg-background border-2 border-foreground shadow-pop-sm flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center text-accent">
              <Palette size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black">Dark Mode</h3>
              <p className="text-sm font-bold text-muted-foreground">Switch to a darker theme.</p>
            </div>
          </div>
          <div className="w-14 h-8 rounded-full bg-muted border-2 border-foreground relative cursor-pointer shadow-inner">
            <div className="absolute left-1 top-1 w-5 h-5 rounded-full bg-background border-2 border-foreground" />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <AppShell fullWidth>
      <style>{`
        @keyframes float-slow {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(10deg); }
        }
        @keyframes float-fast {
          0%, 100% { transform: translateY(0) rotate(0deg) scale(1); }
          50% { transform: translateY(-30px) rotate(-15deg) scale(1.1); }
        }
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.4; transform: scale(1); box-shadow: 0 0 0 0 rgba(var(--primary), 0.4); }
          50% { opacity: 1; transform: scale(1.05); box-shadow: 0 0 30px 10px rgba(var(--primary), 0.2); }
        }
        .animate-float-slow { animation: float-slow 6s ease-in-out infinite; }
        .animate-float-fast { animation: float-fast 4s ease-in-out infinite; }
        .animate-pulse-glow { animation: pulse-glow 3s ease-in-out infinite; }
      `}</style>
      <div className="flex flex-col lg:flex-row gap-8 mt-4 lg:mt-6 h-[calc(100vh-200px)] min-h-[750px]">
        
        {/* Left Sidebar */}
        <div className="w-full lg:w-[280px] shrink-0 calm-card p-6 flex flex-col items-center bg-background border-2 border-foreground shadow-pop relative z-20 h-full">
          <div className="w-24 h-24 rounded-full bg-secondary border-2 border-foreground shadow-pop-sm flex items-center justify-center mb-4">
            <UserCircle2 size={48} className="text-secondary-foreground" />
          </div>
          <h2 className="text-2xl font-black text-center mb-1">Hey Buddy!</h2>
          <p className="text-muted-foreground font-bold text-sm mb-8">Ready for fun?</p>

          <nav className="w-full space-y-3">
            {navItems.map((item) => (
              <button 
                key={item.label}
                onClick={() => setActiveTab(item.label)}
                className={`w-full flex items-center gap-3 px-5 py-3 rounded-full border-2 font-bold transition-all ${
                  activeTab === item.label 
                    ? "bg-primary border-foreground text-primary-foreground shadow-pop-sm translate-x-1" 
                    : "bg-background border-transparent hover:border-foreground/20 hover:bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                <item.icon size={20} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col gap-6 relative w-full rounded-[2.5rem] border-2 border-transparent lg:border-foreground/10 lg:bg-background/40 lg:shadow-inner lg:p-8 overflow-y-auto overflow-x-hidden backdrop-blur-sm h-full scrollbar-hide">
          
          {/* Abstract background elements */}
          <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl pointer-events-none -z-20 animate-pulse-glow" style={{ animationDuration: '8s' }} />
          <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-secondary/5 rounded-full blur-3xl pointer-events-none -z-20 animate-pulse-glow" style={{ animationDuration: '6s', animationDelay: '2s' }} />
          
          {/* Dynamic Grid Pattern Background */}
          <div className="absolute inset-0 pointer-events-none -z-30 opacity-30" 
               style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(0,0,0,0.1) 1px, transparent 0)', backgroundSize: '24px 24px' }} />

          {/* Cute Floating Background Icons */}
          <div className="absolute top-[5%] right-[5%] w-48 h-48 opacity-40 pointer-events-none -z-10 animate-float-slow">
            <img src="/icons/cloud.png" alt="" className="w-full h-full object-contain" style={{ mixBlendMode: 'multiply' }} />
          </div>
          <div className="absolute bottom-[10%] left-[8%] w-32 h-32 opacity-50 pointer-events-none -z-10 animate-float-fast">
            <img src="/icons/star.png" alt="" className="w-full h-full object-contain" style={{ mixBlendMode: 'multiply' }} />
          </div>
          <div className="absolute top-[45%] right-[25%] w-40 h-40 opacity-25 pointer-events-none -z-10 animate-float-slow" style={{ animationDelay: '2s' }}>
            <img src="/icons/owl.png" alt="" className="w-full h-full object-contain" style={{ mixBlendMode: 'multiply' }} />
          </div>
          <div className="absolute top-[25%] left-[15%] w-36 h-36 opacity-30 pointer-events-none -z-10 animate-float-fast" style={{ animationDelay: '1s' }}>
            <img src="/icons/cloud.png" alt="" className="w-full h-full object-contain" style={{ mixBlendMode: 'multiply', transform: 'scaleX(-1)' }} />
          </div>
          
          {/* Duplicated Icons */}
          <div className="absolute bottom-[25%] right-[10%] w-24 h-24 opacity-40 pointer-events-none -z-10 animate-float-slow" style={{ animationDelay: '3s' }}>
            <img src="/icons/star.png" alt="" className="w-full h-full object-contain" style={{ mixBlendMode: 'multiply', transform: 'rotate(15deg)' }} />
          </div>
          <div className="absolute top-[15%] left-[40%] w-28 h-28 opacity-20 pointer-events-none -z-10 animate-float-fast" style={{ animationDelay: '1.5s' }}>
            <img src="/icons/owl.png" alt="" className="w-full h-full object-contain" style={{ mixBlendMode: 'multiply', transform: 'scaleX(-1)' }} />
          </div>
          <div className="absolute bottom-[40%] left-[2%] w-40 h-40 opacity-25 pointer-events-none -z-10 animate-float-slow" style={{ animationDelay: '4s' }}>
            <img src="/icons/cloud.png" alt="" className="w-full h-full object-contain" style={{ mixBlendMode: 'multiply' }} />
          </div>
          <div className="absolute top-[60%] left-[30%] w-20 h-20 opacity-45 pointer-events-none -z-10 animate-float-fast" style={{ animationDelay: '2.5s' }}>
            <img src="/icons/star.png" alt="" className="w-full h-full object-contain" style={{ mixBlendMode: 'multiply', transform: 'rotate(-20deg)' }} />
          </div>
          <div className="absolute bottom-[5%] right-[40%] w-32 h-32 opacity-30 pointer-events-none -z-10 animate-float-slow" style={{ animationDelay: '0.5s' }}>
            <img src="/icons/cloud.png" alt="" className="w-full h-full object-contain" style={{ mixBlendMode: 'multiply', transform: 'scaleX(-1)' }} />
          </div>

          {activeTab === "Check-in" && renderCheckInTab()}
          {activeTab === "My Plan" && renderMyPlan()}
          {activeTab === "Rewards" && renderRewards()}
          {activeTab === "Settings" && renderSettings()}
        </div>
      </div>
    </AppShell>
  );
};

export default CheckIns;
