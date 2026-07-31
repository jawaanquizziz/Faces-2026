export interface Teammate {
  name: string;
  rollNo: string;
}

export interface EventRegistrationDetail {
  phoneNo: string;
  teammates?: Teammate[];
}

export interface EventItem {
  id: string;
  title: string;
  category: 'sports' | 'cultural';
  day: number; // 1, 2, 3
  type: 'solo' | 'duo' | 'team';
  date: string;
  time: string;
  venue: string;
  coordinators: string[];
  maxParticipants: number;
  registeredCount: number;
  description: string;
  rules: string[];
}

export interface UserSession {
  fullName: string;
  rollNo: string;
  branch: string;
  email: string;
  password?: string;
  phoneNo?: string;
  registeredEvents: string[];
  registrationDetails?: Record<string, EventRegistrationDetail>; // maps eventId -> registration data
}

export const INITIAL_EVENTS: EventItem[] = [
  // ==================== SPORTS EVENTS ====================
  // Day 1 Sports (6 events)
  {
    id: 's-football',
    title: 'Football Event',
    category: 'sports',
    day: 1,
    type: 'team',
    date: 'Day 1 - Feb 12',
    time: '3:00pm to 4:00pm',
    venue: 'AX211',
    coordinators: ['Rahul Sharma (CSE)', 'Ananya Sen (ECE)'],
    maxParticipants: 60,
    registeredCount: 4,
    description: 'A thrilling 7-a-side football tournament. Showcase your skill and teamwork on the pitch.',
    rules: ['Squad of 7+3 subs', 'No offsides', '10 min halves', 'Studs mandatory']
  },
  {
    id: 's-basketball',
    title: '3v3 Hoop Battle',
    category: 'sports',
    day: 1,
    type: 'team',
    date: 'Day 1 - Feb 12',
    time: '10:00am to 12:00pm',
    venue: 'Outdoor Court B',
    coordinators: ['Kabir Mehta (ME)', 'Sneha Patil (EEE)'],
    maxParticipants: 48,
    registeredCount: 12,
    description: 'Fast-paced half-court basketball battle. Bring your best shooters.',
    rules: ['Max 4 players per team', '12-minute match time', 'First to 21 wins']
  },
  {
    id: 's-badminton-solo',
    title: 'Badminton Championship',
    category: 'sports',
    day: 1,
    type: 'solo',
    date: 'Day 1 - Feb 12',
    time: '11:00am to 1:00pm',
    venue: 'Indoor Sports Hall A',
    coordinators: ['Pooja Iyer (CSE)'],
    maxParticipants: 32,
    registeredCount: 8,
    description: 'Solo badminton knockouts. Rally your way to the top spot.',
    rules: ['Single set of 21 points', 'Standard BWF rules', 'Bring your own racket']
  },
  {
    id: 's-tabletennis-solo',
    title: 'Table Tennis Smash',
    category: 'sports',
    day: 1,
    type: 'solo',
    date: 'Day 1 - Feb 12',
    time: '2:00pm to 4:00pm',
    venue: 'Student TT Room',
    coordinators: ['Rohan Das (IT)'],
    maxParticipants: 16,
    registeredCount: 6,
    description: 'Fast spin, quick reactions. Knockout table tennis singles tournament.',
    rules: ['Best of 3 sets', '11 points per set', 'Ref decisions are final']
  },
  {
    id: 's-chess-blitz',
    title: 'Chess Blitz Battle',
    category: 'sports',
    day: 1,
    type: 'solo',
    date: 'Day 1 - Feb 12',
    time: '1:00pm to 3:00pm',
    venue: 'Central Library Room 3',
    coordinators: ['Tanmay Roy (CSE)'],
    maxParticipants: 32,
    registeredCount: 15,
    description: 'Put your analytical brain to work in a high-speed blitz match.',
    rules: ['5 mins flat per player', 'FIDE rules apply', 'Touch-move is active']
  },
  {
    id: 's-fifa',
    title: 'FIFA Arcade Cup',
    category: 'sports',
    day: 1,
    type: 'solo',
    date: 'Day 1 - Feb 12',
    time: '4:00pm to 6:00pm',
    venue: 'Esports Lounge',
    coordinators: ['Ganesh Bhat (IT)'],
    maxParticipants: 64,
    registeredCount: 24,
    description: 'Console soccer clash. Dominate the virtual turf.',
    rules: ['6 min halves on PS5', 'Tactical defending only', 'No custom attributes']
  },
  // Day 2 Sports (5 events)
  {
    id: 's-boxcricket',
    title: 'Box Cricket Tournament',
    category: 'sports',
    day: 2,
    type: 'team',
    date: 'Day 2 - Feb 13',
    time: '9:00am to 1:00pm',
    venue: 'Indoor Quad',
    coordinators: ['Vikram Singh (CE)'],
    maxParticipants: 16,
    registeredCount: 10,
    description: 'Exciting short box cricket with unique point multipliers.',
    rules: ['6 players per team', '4 overs per innings', 'Wall hit limits apply']
  },
  {
    id: 's-volleyball',
    title: 'Volleyball Smash',
    category: 'sports',
    day: 2,
    type: 'team',
    date: 'Day 2 - Feb 13',
    time: '2:00pm to 5:00pm',
    venue: 'Main Volleyball Court',
    coordinators: ['Sameera C. (ECE)'],
    maxParticipants: 12,
    registeredCount: 6,
    description: 'High jumping, heavy spiking team volleyball battle.',
    rules: ['6 players + 2 subs', 'Best of 3 sets', '15 points final set decider']
  },
  {
    id: 's-tennis-duo',
    title: 'Lawn Tennis Doubles',
    category: 'sports',
    day: 2,
    type: 'duo',
    date: 'Day 2 - Feb 13',
    time: '10:00am to 1:00pm',
    venue: 'Lawn Tennis Court A',
    coordinators: ['Vedant B. (ME)'],
    maxParticipants: 16,
    registeredCount: 8,
    description: 'Doubles lawn tennis challenge. Coordinate your serves and volleys.',
    rules: ['Deuce Advantage applies', '1 set matches', 'Bring your own racket']
  },
  {
    id: 's-valorant',
    title: 'Valorant Arena Cup',
    category: 'sports',
    day: 2,
    type: 'team',
    date: 'Day 2 - Feb 13',
    time: '9:00am to 4:00pm',
    venue: 'Computer Center Lab 4',
    coordinators: ['Ayush Verma (CSE)'],
    maxParticipants: 16,
    registeredCount: 14,
    description: '5v5 tactical shooter showdown on high-refresh setups.',
    rules: ['5v5 custom lobby', 'Standard map pool', 'Double elimination brackets']
  },
  {
    id: 's-rocketleague',
    title: 'Rocket League Duel',
    category: 'sports',
    day: 2,
    type: 'duo',
    date: 'Day 2 - Feb 13',
    time: '3:00pm to 6:00pm',
    venue: 'Esports Lounge',
    coordinators: ['Harshita C. (CSE)'],
    maxParticipants: 24,
    registeredCount: 10,
    description: 'Flying car soccer. Hit aerial plays to score.',
    rules: ['2v2 standard match', '5 mins match length', 'Any car body allowed']
  },
  // Day 3 Sports (5 events)
  {
    id: 's-athletics-100m',
    title: 'Athletics Sprint 100m',
    category: 'sports',
    day: 3,
    type: 'solo',
    date: 'Day 3 - Feb 14',
    time: '9:00am to 11:00am',
    venue: 'Main Track Ground',
    coordinators: ['Arya G. (ME)'],
    maxParticipants: 32,
    registeredCount: 8,
    description: 'Pure explosive power. Race against the clock to see who is fastest.',
    rules: ['Lanes pre-assigned', 'False starts disqualify', 'Standard spike shoes allowed']
  },
  {
    id: 's-powerlifting',
    title: 'Powerlifting Clash',
    category: 'sports',
    day: 3,
    type: 'solo',
    date: 'Day 3 - Feb 14',
    time: '10:00am to 1:00pm',
    venue: 'Gym Arena',
    coordinators: ['Swayam R. (EEE)'],
    maxParticipants: 20,
    registeredCount: 5,
    description: 'Test your raw strength in deadlifts and squats.',
    rules: ['3 attempts per lift', 'Standard lifting gear allowed', 'Strict referee form judgment']
  },
  {
    id: 's-swimming-relay',
    title: 'Swimming Relay 4x50m',
    category: 'sports',
    day: 3,
    type: 'team',
    date: 'Day 3 - Feb 14',
    time: '11:00am to 1:00pm',
    venue: 'Campus Pool',
    coordinators: ['Anjali M. (ME)'],
    maxParticipants: 8,
    registeredCount: 4,
    description: 'Water speed challenge. Coordination at changeovers is key.',
    rules: ['4 members per relay team', 'Standard styles only', 'Goggles mandatory']
  },
  {
    id: 's-bgmi',
    title: 'BGMI Mobile Brawl',
    category: 'sports',
    day: 3,
    type: 'team',
    date: 'Day 3 - Feb 14',
    time: '1:00pm to 4:00pm',
    venue: 'Seminar Hall',
    coordinators: ['Siddhi H. (IT)'],
    maxParticipants: 25,
    registeredCount: 18,
    description: 'Squad battle royale. Fight to survive.',
    rules: ['4 active players on mobile', 'No emulator play', 'Standard point metrics apply']
  },
  {
    id: 's-carrom-duo',
    title: 'Carrom Doubles',
    category: 'sports',
    day: 3,
    type: 'duo',
    date: 'Day 3 - Feb 14',
    time: '2:00pm to 5:00pm',
    venue: 'Activity Room B',
    coordinators: ['Sahil B. (CE)'],
    maxParticipants: 32,
    registeredCount: 12,
    description: 'Duo pocketing challenge. Board strategy is required.',
    rules: ['Double elimination', 'White/black point scales', 'Premium powder provided']
  },

  // ==================== CULTURAL EVENTS ====================
  // Day 1 Cultural (6 events)
  {
    id: 'c-dance-solo',
    title: 'Street Dance Battle',
    category: 'cultural',
    day: 1,
    type: 'solo',
    date: 'Day 1 - Feb 12',
    time: '2:00pm to 5:00pm',
    venue: 'Open Air Theatre (OAT)',
    coordinators: ['Aditya B. (CSE)'],
    maxParticipants: 30,
    registeredCount: 14,
    description: '1v1 freestyle street dance battles under live DJ beats.',
    rules: ['1 min per round solo', 'No pre-selected track', 'Direct knockouts by street judges']
  },
  {
    id: 'c-rapwar',
    title: 'Rap War (Solo)',
    category: 'cultural',
    day: 1,
    type: 'solo',
    date: 'Day 1 - Feb 12',
    time: '3:00pm to 5:00pm',
    venue: 'Seminar Room 1',
    coordinators: ['Yashwardhan D. (ECE)'],
    maxParticipants: 16,
    registeredCount: 8,
    description: 'Drop bars and beat flows in this intense rap face-off.',
    rules: ['Original lyrics only', 'No explicit abuse', 'Time limit: 2 mins']
  },
  {
    id: 'c-standup',
    title: 'Standup Comedy Show',
    category: 'cultural',
    day: 1,
    type: 'solo',
    date: 'Day 1 - Feb 12',
    time: '5:00pm to 7:00pm',
    venue: 'OAT Main Stage',
    coordinators: ['Samruddhi C. (IT)'],
    maxParticipants: 15,
    registeredCount: 6,
    description: 'Tickle the audience\'s funny bone in your solo set.',
    rules: ['Time slot: 5 mins', 'Content must be original', 'No personal targeting']
  },
  {
    id: 'c-graffiti',
    title: 'Art & Graffiti Showcase',
    category: 'cultural',
    day: 1,
    type: 'solo',
    date: 'Day 1 - Feb 12',
    time: '10:00am to 1:00pm',
    venue: 'Exhibition Corridor',
    coordinators: ['Manas B. (CE)'],
    maxParticipants: 40,
    registeredCount: 20,
    description: 'Express your artistic soul on custom panels and walls.',
    rules: ['All materials provided', 'Theme will be given spot', '3 hours limit']
  },
  {
    id: 'c-facepainting',
    title: 'Face Painting Duel',
    category: 'cultural',
    day: 1,
    type: 'duo',
    date: 'Day 1 - Feb 12',
    time: '11:00am to 1:00pm',
    venue: 'Art Studio C',
    coordinators: ['Tanvi B. (ME)'],
    maxParticipants: 25,
    registeredCount: 10,
    description: 'Paint canvas on your partner\'s face matching a festival theme.',
    rules: ['2 members per team (Artist + Model)', 'Colors provided', 'No toxic cosmetics allowed']
  },
  {
    id: 'c-shortfilm',
    title: 'Short Film Screening',
    category: 'cultural',
    day: 1,
    type: 'team',
    date: 'Day 1 - Feb 12',
    time: '3:00pm to 6:00pm',
    venue: 'Main Auditorium',
    coordinators: ['Numa K. (IT)'],
    maxParticipants: 15,
    registeredCount: 5,
    description: 'Cinematography showdown. Screen your short films on the big projector.',
    rules: ['Length: 5 to 10 mins', 'Must submit raw file 1 day prior', 'Subtitles mandatory']
  },
  // Day 2 Cultural (5 events)
  {
    id: 'c-battle-bands',
    title: 'Battle of the Bands',
    category: 'cultural',
    day: 2,
    type: 'team',
    date: 'Day 2 - Feb 13',
    time: '4:00pm to 8:00pm',
    venue: 'Main Stage Ground',
    coordinators: ['Aryan A. (EE)'],
    maxParticipants: 12,
    registeredCount: 8,
    description: 'Loud amplifiers, drums, and original rock/pop music sets.',
    rules: ['Minimum 3 members per band', 'Max time 15 mins (including setup)', 'Standard drum kit provided']
  },
  {
    id: 'c-singing-solo',
    title: 'Solo Singing Show',
    category: 'cultural',
    day: 2,
    type: 'solo',
    date: 'Day 2 - Feb 13',
    time: '1:00pm to 3:00pm',
    venue: 'Seminar Hall B',
    coordinators: ['Vallari P. (IT)'],
    maxParticipants: 25,
    registeredCount: 12,
    description: 'Classical, pop, and western solo singing performances.',
    rules: ['Karaoke or single acoustic instrument allowed', 'Max time: 4 mins']
  },
  {
    id: 'c-instrumental',
    title: 'Instrumental Solo',
    category: 'cultural',
    day: 2,
    type: 'solo',
    date: 'Day 2 - Feb 13',
    time: '3:00pm to 5:00pm',
    venue: 'Seminar Hall B',
    coordinators: ['Harshita C. (CSE)'],
    maxParticipants: 15,
    registeredCount: 5,
    description: 'Perform complex scores on any portable instrument.',
    rules: ['Time slot: 5 mins', 'Bring your own instruments (except keyboards)', 'No backing tracks']
  },
  {
    id: 'c-nukkad',
    title: 'Street Play Nukkad Natak',
    category: 'cultural',
    day: 2,
    type: 'team',
    date: 'Day 2 - Feb 13',
    time: '11:00am to 1:00pm',
    venue: 'Central Quadrangle',
    coordinators: ['Jawaan S. (CSE)'],
    maxParticipants: 10,
    registeredCount: 6,
    description: 'High-energy dramas focusing on social awareness issues.',
    rules: ['Team of 8-15 members', 'No mics or speakers allowed', 'Instruments like Dholak permitted']
  },
  {
    id: 'c-photography',
    title: 'Photography Blitz',
    category: 'cultural',
    day: 2,
    type: 'solo',
    date: 'Day 2 - Feb 13',
    time: '9:00am to 5:00pm',
    venue: 'Entire Campus',
    coordinators: ['Sameera C. (ECE)'],
    maxParticipants: 100,
    registeredCount: 30,
    description: 'On-spot photography competition based on a secret theme.',
    rules: ['Photos must be taken on campus during fest hours', 'Basic editing allowed', 'Metadata check enforced']
  },
  // Day 3 Cultural (5 events)
  {
    id: 'c-fashion',
    title: 'Fashion Show',
    category: 'cultural',
    day: 3,
    type: 'team',
    date: 'Day 3 - Feb 14',
    time: '6:00pm to 8:00pm',
    venue: 'Main Festival Ground',
    coordinators: ['Vedant B. (ME)'],
    maxParticipants: 8,
    registeredCount: 6,
    description: 'Glamour, walks, and themes. Highlight departmental fashion ensembles.',
    rules: ['Team of 6-12 models + designers', 'Max slot: 8 mins', 'Music must be pre-shared']
  },
  {
    id: 'c-dj',
    title: 'FACES Beats DJ Showdown',
    category: 'cultural',
    day: 3,
    type: 'solo',
    date: 'Day 3 - Feb 14',
    time: '8:00pm to 10:00pm',
    venue: 'Main Ground',
    coordinators: ['DJ Spark (Guest)'],
    maxParticipants: 8,
    registeredCount: 5,
    description: 'Closing electronic mixing clash. Crowd hype and transitions will be evaluated.',
    rules: ['15-minute set per DJ', 'Pioneer standard controllers', 'Mixing quality evaluated by judges']
  },
  {
    id: 'c-dance-duo',
    title: 'Duet Dance Clash',
    category: 'cultural',
    day: 3,
    type: 'duo',
    date: 'Day 3 - Feb 14',
    time: '1:00pm to 3:00pm',
    venue: 'OAT Stage',
    coordinators: ['Kriti Sen (IT)'],
    maxParticipants: 15,
    registeredCount: 8,
    description: 'Duet chemistry, choreographies, and synchronizations.',
    rules: ['Duet setup only', 'Time slot: 3-5 mins', 'Any dance style allowed']
  },
  {
    id: 'c-quiz',
    title: 'Quiz Championship',
    category: 'cultural',
    day: 3,
    type: 'duo',
    date: 'Day 3 - Feb 14',
    time: '10:00am to 1:00pm',
    venue: 'Auditorium 2',
    coordinators: ['Aditya Kapoor (CSE)'],
    maxParticipants: 30,
    registeredCount: 18,
    description: 'General trivia challenge covering sports, tech, culture, and history.',
    rules: ['Team of 2 members', 'Written screening followed by stage rounds', 'No smart devices allowed']
  },
  {
    id: 'c-treasure',
    title: 'Treasure Hunt Quest',
    category: 'cultural',
    day: 3,
    type: 'team',
    date: 'Day 3 - Feb 14',
    time: '2:00pm to 5:00pm',
    venue: 'Campus Wide',
    coordinators: ['Saurav Jha (EE)'],
    maxParticipants: 30,
    registeredCount: 25,
    description: 'Solve riddles, find check-points, and search the campus for the golden artifact.',
    rules: ['Team of 3-4 members', 'Time bound challenge', 'Cheating or damage to assets results in disqualification']
  }
];

export interface Announcement {
  id: string;
  title: string;
  time: string;
  type: 'urgent' | 'info' | 'highlight';
}

export const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    title: '⚽ Football Cup finals scheduled at 4:00 PM today on Ground A. Come support your teams!',
    time: 'Just now',
    type: 'urgent'
  },
  {
    id: 'ann-2',
    title: '🎮 Esports lounge now open for free play friendly FIFA games between matches.',
    time: '15 mins ago',
    type: 'info'
  },
  {
    id: 'ann-3',
    title: '🎸 Battle of the Bands registration closed. Sound checks start at 1:00 PM tomorrow in OAT.',
    time: '1 hour ago',
    type: 'highlight'
  }
];

export interface MatchBracket {
  round: string;
  matches: {
    id: string;
    team1: string;
    score1?: number;
    team2: string;
    score2?: number;
    status: 'upcoming' | 'live' | 'completed';
    time?: string;
  }[];
}

export const FOOTBALL_BRACKET: MatchBracket[] = [
  {
    round: 'Quarter Finals',
    matches: [
      { id: 'q1', team1: 'CSE Strikerz', score1: 3, team2: 'ECE United', score2: 1, status: 'completed' },
      { id: 'q2', team1: 'ME Warriors', score1: 0, team2: 'CIVIL Kings', score2: 2, status: 'completed' },
      { id: 'q3', team1: 'EEE Titans', score1: 2, team2: 'IT Wolves', score2: 2, status: 'completed', time: 'EEE (4-3 penalties)' },
      { id: 'q4', team1: 'MCA Challengers', team2: 'MBA Dynamos', status: 'upcoming', time: 'Day 2, 09:00 AM' }
    ]
  },
  {
    round: 'Semi Finals',
    matches: [
      { id: 's1', team1: 'CSE Strikerz', team2: 'CIVIL Kings', status: 'upcoming', time: 'Day 2, 11:30 AM' },
      { id: 's2', team1: 'EEE Titans', team2: 'TBD (Winner Q4)', status: 'upcoming', time: 'Day 2, 01:00 PM' }
    ]
  },
  {
    round: 'Finals',
    matches: [
      { id: 'f1', team1: 'TBD (Winner S1)', team2: 'TBD (Winner S2)', status: 'upcoming', time: 'Day 3, 04:00 PM' }
    ]
  }
];

// Helper to interact with LocalStorage safe in Server Components
const isClient = typeof window !== 'undefined';

export function getEvents(): EventItem[] {
  if (!isClient) return INITIAL_EVENTS;
  const data = localStorage.getItem('faces_events');
  if (!data) {
    localStorage.setItem('faces_events', JSON.stringify(INITIAL_EVENTS));
    return INITIAL_EVENTS;
  }
  return JSON.parse(data);
}

export function getUserSession(): UserSession | null {
  if (!isClient) return null;
  localStorage.removeItem('faces_session'); // Clear old persistence so fresh sessions always start at splash screen
  const data = sessionStorage.getItem('faces_session');
  return data ? JSON.parse(data) : null;
}

export function getAnnouncements(): Announcement[] {
  return ANNOUNCEMENTS;
}

export function loginUser(email: string, passwordEntered: string): Promise<UserSession> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!isClient) {
        reject(new Error('Server side authentication not supported'));
        return;
      }
      
      const usersRaw = localStorage.getItem('faces_users') || '[]';
      const users: UserSession[] = JSON.parse(usersRaw);
      
      const user = users.find((u) => {
        const matchesEmail = u.email.toLowerCase() === email.toLowerCase();
        const matchesPassword = u.password 
          ? u.password === passwordEntered
          : u.rollNo.toUpperCase() === passwordEntered.toUpperCase();
        return matchesEmail && matchesPassword;
      });
      
      if (!user) {
        reject(new Error('Invalid credentials. Check your email and password!'));
        return;
      }
      
      sessionStorage.setItem('faces_session', JSON.stringify(user));
      resolve(user);
    }, 1200);
  });
}

export function registerUser(
  fullName: string, 
  rollNo: string, 
  branch: string, 
  email: string, 
  passwordGenerated: string,
  phoneNo?: string
): Promise<UserSession> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!isClient) {
        reject(new Error('Server side registration not supported'));
        return;
      }
      
      if (!fullName || !rollNo || !branch || !email || !passwordGenerated) {
        reject(new Error('All registration fields are required!'));
        return;
      }
      
      const usersRaw = localStorage.getItem('faces_users') || '[]';
      const users: UserSession[] = JSON.parse(usersRaw);
      
      const duplicate = users.some(
        (u) => u.email.toLowerCase() === email.toLowerCase() || u.rollNo.toUpperCase() === rollNo.toUpperCase()
      );
      
      if (duplicate) {
        const existing = users.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.rollNo.toUpperCase() === rollNo.toUpperCase()
        );
        if (existing) {
          if (!existing.password) {
            existing.password = passwordGenerated;
            localStorage.setItem(
              'faces_users', 
              JSON.stringify(users.map((u) => u.email.toLowerCase() === existing.email.toLowerCase() ? existing : u))
            );
          }
          sessionStorage.setItem('faces_session', JSON.stringify(existing));
          resolve(existing);
          return;
        }
        reject(new Error('A student with this Email or Roll Number is already registered!'));
        return;
      }
      
      const newUser: UserSession = {
        fullName,
        rollNo: rollNo.toUpperCase(),
        branch,
        email: email.toLowerCase(),
        password: passwordGenerated,
        phoneNo,
        registeredEvents: [],
        registrationDetails: {}
      };
      
      users.push(newUser);
      localStorage.setItem('faces_users', JSON.stringify(users));
      sessionStorage.setItem('faces_session', JSON.stringify(newUser));
      resolve(newUser);
    }, 3200);
  });
}

export function logoutUser(): void {
  if (!isClient) return;
  sessionStorage.removeItem('faces_session');
  localStorage.removeItem('faces_session');
}

export function toggleEventRegistration(
  eventId: string, 
  detail?: EventRegistrationDetail
): UserSession | null {
  if (!isClient) return null;
  const session = getUserSession();
  if (!session) return null;
  
  const events = getEvents();
  const event = events.find((e) => e.id === eventId);
  if (!event) return session;
  
  const registeredIndex = session.registeredEvents.indexOf(eventId);
  
  if (registeredIndex > -1) {
    // Unregister
    session.registeredEvents.splice(registeredIndex, 1);
    if (session.registrationDetails) {
      delete session.registrationDetails[eventId];
    }
    event.registeredCount = Math.max(0, event.registeredCount - 1);
  } else {
    // Register
    session.registeredEvents.push(eventId);
    if (!session.registrationDetails) {
      session.registrationDetails = {};
    }
    if (detail) {
      session.registrationDetails[eventId] = detail;
    } else {
      session.registrationDetails[eventId] = { phoneNo: session.phoneNo || '' };
    }
    event.registeredCount++;
  }
  
  // Update events list
  localStorage.setItem('faces_events', JSON.stringify(events));
  
  // Update user in users list
  const usersRaw = localStorage.getItem('faces_users') || '[]';
  const users: UserSession[] = JSON.parse(usersRaw);
  const updatedUsers = users.map((u) => 
    u.email.toLowerCase() === session.email.toLowerCase() ? session : u
  );
  localStorage.setItem('faces_users', JSON.stringify(updatedUsers));
  
  // Update current session
  sessionStorage.setItem('faces_session', JSON.stringify(session));
  
  return session;
}
