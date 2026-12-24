import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpRight, Check, Footprints, Menu, Plus, Shuffle, Smile, X } from 'lucide-react';
import { characterPresets } from '../world/avatarOptions';
import { AvatarPreview } from './AvatarPreview';
import { UserPhoto } from './auth/UserPhoto';
import { CampusTour } from './front/CampusTour';
import { StudioGuide } from './front/StudioGuide';
import { StudioScene } from './front/StudioScene';
import type { AccountUser } from '../types';
import '@fontsource-variable/archivo/standard.css';
import './FrontPage.css';

const news = [
  ['Available', 'A shared resource library', 'Open a bookshelf to share files and links with everyone in your workplace. Folders keep project resources together.'],
  ['Available', 'More ways to express yourself', 'Pick from six character presets, mix outfits and accessories, and try 16 reactions, from a thoughtful pause to a celebration.'],
  ['Available', 'Profiles that travel with you', 'Your photo, handle and avatar follow you across workplaces. Each workplace keeps its own conversations and files.'],
  ['Exploring', 'A campus you can arrange', 'We’re exploring room layouts that teams can customize, from desk placement to gathering spaces.'],
  ['Exploring', 'Calendar connections', 'Today you can export a meeting to your calendar. Connecting calendars directly is an idea for a future release.'],
];
const gestures = ['wave','dance','celebrate','think','coffee','heart'] as const;
type Props = {
  onEnter: () => void;
  onHelp?: () => void;
  user?: AccountUser;
  onProfile?: () => void;
  onSignIn?: () => void;
};
export function WelcomeScreen({onEnter,onHelp,user,onProfile,onSignIn}:Props) {
  const [menu,setMenu] = useState(false);
  const [upcoming,setUpcoming] = useState(false);
  const action = user ? 'Enter workplace' : 'Get started';
  const [character, setCharacter] = useState(0);
  const [walking, setWalking] = useState(false);
  const changeCharacter = () => setCharacter(current => (current + 1) % characterPresets.length);

  useEffect(() => {
    const id = location.hash.slice(1);
    if (['tour', 'avatars', 'updates'].includes(id)) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    }
  }, []);

  return <div className="nv-front" id="home" onKeyDown={event => { if (event.key === 'Escape') setMenu(false); }}>
    <header>
      <a href="#home" className="nv-logo">nova<span>✳</span></a>
      <nav className={menu ? 'is-open' : ''} onClick={() => setMenu(false)}>
        <a href="#tour">Office tour</a><a href="#avatars">Avatars</a>
        <a href="#updates" onClick={() => setUpcoming(false)}>What’s new</a>
        <a href="#updates" onClick={() => setUpcoming(true)}>Roadmap</a>
        {onHelp && <button onClick={onHelp}>How to play</button>}
      </nav>
      <div className="nv-actions">
        {user ? <button aria-label="Your profile" onClick={onProfile}><UserPhoto name={user.name} url={user.photoUrl}/></button> : <button onClick={onSignIn}>Sign in</button>}
        <button className="nv-pill" onClick={onEnter}>{action}<ArrowUpRight size={17}/></button>
        <button className="nv-menu" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button>
      </div>
    </header>
    <main>
      <section className="nv-hero">
        <StudioScene/>
        <div className="nv-copy">
          <h1 aria-label="Work together. Play together.">
            <span className="nv-roll" aria-hidden="true"><b>Work<br/>Play<br/>Work</b></span>
            <em>Together.</em>
          </h1>
          <p>Nova is a shared 2D office for remote teams. Walk over to chat, sketch ideas, or grab a virtual coffee.</p>
          <a className="nv-pill" href="#tour">Explore all 9 rooms <ArrowDown size={20}/></a>
        </div>
        <StudioGuide character={character}/>
        <button className="nv-switch" onClick={changeCharacter}><Shuffle size={16}/> Switch avatar</button>
      </section>
      <CampusTour character={character} changeCharacter={changeCharacter}/>
      <section className="nv-cast" id="avatars">
        <div className="nv-ribbon" aria-hidden="true">{Array.from({length: 5}, (_, i) => <span key={i}>Meet ✳ Make ✳ Play ✳ </span>)}</div>
        <h2>Pick your player<span>.</span></h2>
        <p>Choose a look for the tour. In your workplace, you can mix hairstyles, outfits and accessories.</p>
        <div className="nv-lineup">
          {characterPresets.map((preset, i) => <button key={preset.label} onClick={() => setCharacter(i)}
            aria-label={preset.label} aria-pressed={character === i}>
            <AvatarPreview avatar={{ ...preset, name: preset.label }} mode={walking?'walk':gestures[i]}/>
            <span>{character === i && <Check size={15} strokeWidth={3}/>}{preset.label}</span>
          </button>)}
        </div>
        <div className="nv-cast-actions">
          <button className="nv-pill nv-preview-motion" type="button" onClick={()=>setWalking(!walking)}>
            {walking ? <><Smile size={18}/> Show reactions</> : <><Footprints size={18}/> Preview walk</>}
          </button>
          <a className="nv-pill" href="#tour">Try {characterPresets[character].label} in the office <ArrowUp size={18}/></a>
        </div>
      </section>
      <section className="nv-updates" id="updates">
        <h2>What’s new<br/>at Nova<span>✳</span></h2>
        <div className="nv-tabs">
          <button aria-pressed={!upcoming} onClick={() => setUpcoming(false)}>Latest updates</button>
          <button aria-pressed={upcoming} onClick={() => setUpcoming(true)}>Roadmap</button>
        </div>
        {news.filter(([status]) => status === (upcoming ? 'Exploring' : 'Available')).map(([status,title,detail]) =>
          <details key={title}><summary><small>{status}</small>{title}<Plus/></summary><p>{detail}</p></details>)}
      </section>
    </main>
    <footer>
      <h2>See you inside<span>.</span></h2>
      <button className="nv-pill" onClick={onEnter}>{action}<ArrowUpRight/></button>
      <a href="#home">Back to top <ArrowUp size={18}/></a>
    </footer>
  </div>;
}
