import { drawRoomAtmosphere } from './components/RoomAtmosphere';
import { pillows } from './components/Sofa';
import { fixtures, zones, WORLD } from './map';
import type { Context } from './components/primitives';
import { rect } from './components/primitives';
import { drawRoomFloor } from './components/RoomFloor';
import { drawRoomDecor } from './components/RoomDecor';
import { drawRoomArchitecture } from './components/RoomArchitecture';
import { drawCorridors } from './components/Corridor';
import { drawFixture } from './components';

export function drawMap(c:Context,includeFixtures=true) {
  c.save();
  c.lineCap='round'; c.lineJoin='round';
  c.fillStyle='#3c3846'; c.fillRect(0,0,WORLD.width,WORLD.height);
  drawCorridors(c);
  zones.forEach((z,index)=>{
    rect(c,z.x+4,z.y+13,z.w,z.h,16,'#241a2e88');
    drawRoomFloor(c,z);
    drawRoomDecor(c,z);
    drawRoomArchitecture(c,z,index+1);
    if(includeFixtures) drawRoomAtmosphere(c,z,0);
  });
  if(includeFixtures) for(const f of fixtures) {
    drawFixture(c,f);
    if(f.type==='sofa') pillows(c,f);
  }
  c.restore();
}

