import { fixtures, zones, interactionPoint, findPath } from '../../world/map.ts';
import type { Zone } from '../../world/map.ts';

const stops = [
  ['hub', 'Walk up and say hello.', 'Get close to a teammate to start a voice or video chat. Walk away and the conversation fades.',
    ['reception', 'Say hello', '👋', 'Your wave appears above your avatar for nearby teammates.'],
    ['hub-directory', 'Find a room', '💡', 'The directory helps you find your way around campus. Pick a room below to jump there.']],
  ['studio', 'Sketch it together.', 'Gather around a shared whiteboard. Draw the first line and let someone else finish the idea.',
    ['board', 'Whiteboard', '💡', 'Everyone in the workplace can add strokes to the shared board.'],
    ['studio-screen', 'Present', '🙌', 'Share a screen or slides without leaving the studio.']],
  ['stage', 'Take the floor.', 'Present a PDF, PowerPoint or screen. Teammates can follow along, raise a hand or ask questions in chat.',
    ['stage-screen', 'Share slides', '🎉', 'The room can follow the presenter as they change slides.'],
    ['stage-seat-3', 'Join the audience', '👏', 'Send applause or raise a hand from your seat.']],
  ['work', 'Find your focus.', 'Claim a desk and set a timer. Nearby conversations pause until your focus session ends.',
    ['desk-2', 'Focus desk', '🤔', 'Your availability switches to focus while the timer runs.'],
    ['desk-chair-8', 'Take a seat', '☕', 'Settle in at a chair and start your day.']],
  ['garden', 'Step outside.', 'Meet a friend for a quiet one-on-one by the fountain. Only people close by can hear you.',
    ['garden-fountain', 'Water break', '💜', 'Take a breather at the fountain between meetings.'],
    ['garden-bench', 'Get comfortable', '😴', 'The garden is a quiet spot to catch up or recharge.']],
  ['lounge', 'Meet over coffee.', 'Stop at the coffee bar, find someone on the sofa or take a quick break at the arcade.',
    ['cafe', 'Brew coffee', '☕', 'Share a coffee break with a teammate at the counter.'],
    ['lounge-arcade', 'Arcade', '💃', 'The arcade has a mini game for short breaks.']],
  ['meeting', 'Bring everyone in.', 'In the Orbit Room, everyone can hear each other from any seat. Use chat and reactions without interrupting.',
    ['meeting-west', 'Join the meeting', '👋', 'Everyone in this room shares the same conversation.'],
    ['meeting-board', 'Brainstorm', '🤔', 'Draw together while the team talks through the plan.']],
  ['sprint', 'Plan the next sprint.', 'Map the next milestone on the board and keep project files within reach on the shelf.',
    ['sprint-notices', 'Team moments', '🎉', 'Check the noticeboard for updates from the team.'],
    ['sprint-shelf', 'Project files', '💡', 'Gather related links and files in a project folder.']],
  ['library', 'Share what matters.', 'Organize documents and links in folders on shared bookshelves. Search the workplace library to find them again.',
    ['library-shelf-0', 'Bookshelf', '💡', 'Share files and links here with everyone in your workplace.'],
    ['library-sofa', 'Reading nook', '💜', 'Settle into the reading nook with a teammate.']],
] as const;

export const tourRooms = stops.map(([id, title, detail, first, second]) => ({
  zone: zones.find(z => z.id === id)!,
  title, detail,
  pins: [first, second].map(([fixtureId, label, reaction, note]) => ({
    fixture: fixtures.find(f => f.zoneId === id && f.id === fixtureId)!,
    label, reaction, note,
  })),
}));

export type Point = { x: number; y: number };
export type Pin = typeof tourRooms[number]['pins'][number];

export function tourRoute(zone: Zone, start: Point, goal: Point, pin?: Pin) {
  const destination = pin ? interactionPoint(pin.fixture) : goal;
  const path = findPath(start, {
    x: Math.min(zone.x + zone.w - 36, Math.max(zone.x + 36, destination.x)),
    y: Math.min(zone.y + zone.h - 35, Math.max(zone.y + 90, destination.y)),
  });
  return path.filter(p => p.x > zone.x && p.x < zone.x + zone.w && p.y > zone.y && p.y < zone.y + zone.h);
}
