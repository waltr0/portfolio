function westLandmarks(name, ctx) {
  // Luminance drawing for a 360 x 180 sampling plane.
  const tone = v => '#' + v.repeat(3);
  const box = (v, x, y, w, h) => {
    ctx.fillStyle = tone(v);
    ctx.fillRect(x, y, w, h);
  };
  const trace = p => {
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
  };
  const shape = (v, ...p) => {
    trace(p);
    ctx.closePath();
    ctx.fillStyle = tone(v);
    ctx.fill();
  };
  const line = (v, w, ...p) => {
    trace(p);
    ctx.strokeStyle = tone(v);
    ctx.lineWidth = w;
    ctx.stroke();
  };
  const arch = (v, x, y, w, h) => {
    const r = w / 2;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.arc(x + r, y + r, r, Math.PI, 2 * Math.PI);
    ctx.lineTo(x + w, y + h);
    ctx.fillStyle = tone(v);
    ctx.fill();
  };
  const windows = (x, y, cols, rows, dx, dy, v, w = 4, h = 5) => {
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) box(v, x + i * dx, y + j * dy, w, h);
  };
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (name === 'Paris') {
    // Mansard roofs in the distance, beneath the four splayed iron piers.
    for (const [x, y, w] of [[12,159,29],[44,150,28],[75,156,21],[258,157,24],[285,149,33],[321,158,20]]) {
      box('5', x, y, w, 168 - y);
      shape('7', x - 2,y, x + 4,y - 9, x + w - 4,y - 9, x + w + 2,y);
      box('8', x + 5, y - 14, 4, 10);
      windows(x + 4, y + 3, Math.floor(w / 8), 1, 8, 0, '1');
      line('a', 2.5, x,y, x + w,y);
    }
    ctx.translate(180, 0);
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      shape('3', 2,28, 6,28, 11,65, 18,88, 32,116, 50,143, 72,166,
        44,166, 32,143, 20,118, 10,88, 4,62);
      line('f', 4, 5,28, 10,65, 18,88, 32,116, 50,143, 72,166);
      line('d', 3, 1,33, 4,61, 11,88, 19,116, 31,143, 44,166);
      line('1', 3, 4,43, 8,64, 6,69, 14,78, 11,86);
      line('0', 5, 17,93, 14,100, 26,106, 20,115, 35,124, 27,134, 52,146, 42,158, 65,163);
      line('e', 3, 13,94, 23,101, 18,111, 33,116, 30,128, 45,138, 37,145, 58,154, 50,163);
      box('c', 40,163,36,7);
      box('f', 42,163,32,3);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.moveTo(-47,163);
    ctx.bezierCurveTo(-34,115,34,115,47,163);
    ctx.strokeStyle = tone('d'); ctx.lineWidth = 5; ctx.stroke();
    line('b', 3, -18,113, 14,94, -14,94, 18,113);
    box('8', -42,114,84,11);
    box('f', -44,114,88,4);
    box('d', -42,123,84,3);
    windows(-37,118,10,1,8,0,'1',4,5);
    box('a', -24,83,48,9);
    box('f', -25,82,50,4);
    windows(-20,86,6,1,7,0,'1',4,4);
    box('e', -11,24,22,6);
    box('a', -6,17,12,7);
    line('f', 3, 0,4, 0,19);
    line('d', 3, -161,170, 161,170);
    line('7', 3, -108,176, 101,176);
  }

  if (name === 'New York') {
    // Harbor and skyline behind Liberty Island.
    for (const [x, y, w] of [[10,153,19],[32,139,19],[53,149,14],[69,128,14],[86,144,16],[105,136,10],[252,144,16],[271,132,20],[295,119,12],[310,146,22],[335,154,13]]) {
      box('5', x, y, w, 166 - y);
      box('7', x, y, 4, 166 - y);
      box('8', x, y, w, 3);
      if (y < 136) {
        box('7', x + 3, y - 6, w - 6, 6);
        line('9', 2.5, x + w / 2,y - 6, x + w / 2,y - 17);
      }
    }
    line('9', 3, 8,167, 352,167);
    line('7', 3, 33,174, 106,174);
    line('7', 3, 251,174, 324,174);
    // Flame, torch balcony and raised right arm.
    shape('f', 110,23, 107,16, 115,4, 116,12, 123,6, 127,17, 122,23);
    shape('7', 115,22, 120,14, 121,22);
    shape('b', 103,24, 130,24, 123,32, 121,47, 113,47, 111,32);
    line('f', 4, 104,25, 129,25);
    shape('9', 112,38, 117,34, 126,37, 130,50, 151,71, 143,86, 120,57);
    line('f', 4, 113,42, 122,56, 144,83);
    line('d', 3, 123,38, 129,51, 146,69);
    // Seven rays, the diadem, curled hair and a lit cheek.
    for (const [x,y] of [[135,49],[141,29],[158,17],[180,10],[202,17],[219,29],[225,49]])
      line('f', 3.7, 180,57, x,y);
    shape('5', 157,55, 160,43, 171,38, 187,38, 200,45, 202,58, 207,78, 154,79);
    line('f', 4, 157,53, 165,44, 179,41, 193,44, 201,53);
    windows(164,45,5,1,7,0,'0',4,6);
    shape('d', 167,54, 178,51, 191,54, 189,67, 183,73, 172,69);
    shape('4', 180,53, 190,54, 186,68, 178,65, 181,62);
    line('2', 2.5, 168,57, 174,57);
    line('2', 2.5, 183,57, 189,57);
    line('f', 2.5, 178,56, 176,63, 179,63);
    // Drapery is carved into the silhouette as alternating ridges and valleys.
    shape('7', 131,65, 145,59, 161,75, 171,74, 181,79, 193,73, 206,79, 220,103,
      211,120, 214,147, 144,147, 151,122, 144,100, 132,93, 138,85);
    shape('5', 144,66, 160,79, 187,89, 158,107, 172,95, 151,90, 142,82);
    shape('e', 132,67, 143,60, 149,66, 141,71, 144,91, 136,85);
    line('f', 4, 148,74, 156,82, 179,90);
    line('d', 4, 196,80, 177,96, 152,109);
    line('0', 6, 194,89, 176,105, 154,116);
    line('f', 4, 194,99, 169,119, 151,143);
    shape('1', 178,116, 163,144, 177,144, 187,107, 189,145, 198,145, 191,105);
    line('d', 4, 181,141, 187,117);
    line('d', 4, 203,120, 210,144);
    // Tablet in the left hand, with a bright bevel.
    shape('c', 198,94, 227,80, 237,106, 210,120);
    shape('2', 204,96, 226,85, 233,104, 212,115);
    line('f', 3, 198,94, 227,80, 237,106);
    shape('c', 207,108, 219,101, 223,108, 206,122, 196,119, 192,111);
    line('f', 3, 193,111, 204,114, 218,105);
    // Faceted stone plinth.
    box('d',134,146,90,6);
    shape('8', 140,152, 218,152, 224,170, 134,170);
    box('b',143,153,9,15);
    box('4',197,153,18,15);
    windows(158,155,4,1,9,0,'2',5,10);
    box('d',124,168,110,6);
    box('8',113,174,132,4);
  }

  if (name === 'Edinburgh') {
    // Castle Rock. Broken vertical faces give the ridge a jagged profile.
    shape('2', 6,173, 31,152, 47,128, 69,106, 93,102, 140,91, 241,92, 301,112,
      319,133, 335,139, 350,173);
    for (const [x,y,w] of [[21,162,30],[38,140,30],[65,127,23],[89,115,40],[122,122,31],
      [149,111,28],[175,105,25],[196,119,45],[238,120,24],[259,126,26],[281,117,36],[312,140,17]]) {
      const dx = x < 180 ? -12 : 11;
      shape('7', x,y, x+w,y+5, x+w+dx,153, x+dx,170, x+dx/2,143);
      shape('1', x+w*.65,y+6, x+w,y+5, x+w+dx,157, x+dx,171);
      line('c', 3, x+dx,159, x+dx*.5,143, x,y+4);
    }
    line('9', 3, 9,174, 350,174);
    // Saltire above the high keep.
    line('e', 3, 145,5, 145,47);
    shape('6', 146,5, 163,9, 184,5, 184,25, 163,28, 146,24);
    line('f', 3.5, 146,6, 163,17, 183,24);
    line('f', 3.5, 146,24, 163,17, 183,6);
    const battlement = (x,y,w,h) => {
      box('8',x,y+6,w,h-6);
      for (let a = x; a <= x+w-6; a+=12) box('c',a,y,7,8);
      box('f',x,y+7,w,3);
      box('5',x+w-9,y+10,9,h-10);
      line('d',3,x,y+8,x,y+h);
    };
    // Tall rectangular halls and steep crow-stepped roofs.
    for (const [x,y,w,h] of [[57,78,64,35],[177,57,70,45],[239,76,51,36]]) {
      box('9',x,y,w,h);
      shape('6', x-3,y, x+9,y-20, x+w-12,y-20, x+w+2,y);
      shape('b', x+w-20,y, x+w-10,y-20, x+w+2,y);
      line('e',3, x-2,y, x+9,y-20, x+w-11,y-20, x+w+2,y);
      box('b',x+12,y-28,7,12);box('d',x+w-24,y-27,6,10);
      windows(x+6,y+6,Math.floor((w-4)/11),2,11,14,'0',6,10);
      box('e',x,y,w,3);
    }
    battlement(107,40,71,58);
    windows(116,56,4,2,14,16,'0',7,11);
    battlement(92,57,24,50);
    arch('1',99,74,8,16);
    battlement(163,47,24,56);
    arch('2',170,65,8,15);
    // Western ramparts and the curved face of the Half Moon Battery.
    battlement(45,97,66,29);
    battlement(101,86,96,30);
    windows(111,101,7,1,12,0,'0',6,9);
    shape('6', 190,91, 227,86, 260,89, 277,96, 277,122, 250,117, 211,116, 190,120);
    shape('9', 204,91, 228,87, 242,90, 242,116, 205,117);
    line('f',4,190,91, 227,86, 260,89, 277,96);
    for (let i=0; i<7; i++) {
      const y=88+(i-3)**2*.7;
      box('a',192+i*12,y-8,7,7);
      box('1',194+i*12,y+5,6,6);
    }
    battlement(274,98,34,33);
    arch('1',283,110,14,21);
    line('d',3, 42,128, 101,117, 191,119, 215,116, 253,117, 274,122, 312,132);
  }

  if (name === 'Frankfurt') {
    // The low bank of the Main, with a second skyline behind the towers.
    for (const [x,y,w] of [[6,127,18],[27,116,22],[74,119,24],[106,103,23],[134,119,25],
      [207,92,33],[245,111,29],[279,121,19],[302,113,17],[325,130,30]]) {
      box('5',x,y,w,151-y);
      box('8',x,y,w,3);
      windows(x+4,y+7,Math.floor((w-2)/9),2,9,9,'2');
    }
    const tower = (x,y,w) => {
      box('8',x,y,w,151-y);
      box('4',x+w*.67,y,w*.33,151-y);
      box('e',x,y,3,151-y);
      box('b',x+w*.67,y,3,151-y);
      box('c',x,y,w,4);
      for (let j=y+9;j<149;j+=9) box('1',x+4,j,w*.67-5,4);
    };
    // The pyramidal crown of Messeturm, then the paired glass towers.
    tower(42,77,35);
    box('8',47,64,25,14);
    shape('7',45,64, 59,37, 74,64);
    shape('d',45,64, 59,37, 59,64);
    line('f',3,45,64,59,37,74,64);
    box('d',45,63,29,4);
    tower(87,94,23);tower(115,87,23);
    // Commerzbank Tower's mast, stepped shoulders and glazed sky gardens.
    line('f',3,180,4,180,36);
    line('b',3,186,18,186,33);
    shape('8',147,150, 147,49, 157,49, 157,36, 168,36, 168,29, 191,29, 191,43, 202,43, 202,151);
    shape('4',180,30, 191,30, 191,43, 202,43, 202,151, 180,151);
    for (let y=53;y<146;y+=8) {
      box('3',152,y,26,4);
      box('a',184,y,13,3);
    }
    for (const [x,y] of [[151,62],[181,84],[151,110],[181,133]]) {
      const width=x===151?27:17;
      box('0',x,y,width,14);
      line('b',3,x,y+13, x+width,y+3);
      line('e',3,x,y, x+width,y);
    }
    line('f',4,148,149, 148,48, 158,48, 158,35, 169,35, 169,29, 191,29, 191,43, 201,43, 201,150);
    line('d',3,180,33,180,150);
    // Main Tower, its antenna, and the cathedral spire.
    tower(219,66,33);
    line('e',3,236,36,236,65);
    box('c',226,59,20,7);
    line('d',3,249,66,254,71,254,149);
    tower(264,97,23);
    shape('8',295,150, 295,112, 300,112, 305,91, 310,73, 315,91, 321,112, 327,112, 327,150);
    line('e',3,300,112, 310,73, 321,112);
    box('d',296,111,30,4);
    windows(301,120,3,1,8,0,'1',4,20);
    line('f',4,7,152,353,152);
    // Broken reflections under the towers.
    for (const [x,w] of [[18,20],[41,39],[89,40],[146,56],[216,40],[272,14],[298,31]]) {
      box('8',x,159,w,3);
      box('6',x+6,166,w*.72,3);
      box('9',x+w*.18,173,w*.48,3);
    }
  }
  ctx.restore();
}

function eastLandmarks(name, ctx) {
  // Grayscale plates for the binary renderer. Coordinates are in a 360 × 180 frame.
  const tone = n => '#' + n.repeat(3);
  const path = points => {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  };
  const fill = n => { ctx.fillStyle = tone(n); ctx.fill(); };
  const stroke = (n, w) => { ctx.strokeStyle = tone(n); ctx.lineWidth = w; ctx.stroke(); };
  const poly = (n, ...pts) => { path(pts); ctx.closePath(); fill(n); };
  const line = (n, w, ...pts) => { path(pts); stroke(n, w); };
  const box = (n, x, y, w, h) => { ctx.fillStyle = tone(n); ctx.fillRect(x, y, w, h); };
  const oval = (n, x, y, rx, ry) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
    fill(n);
  };
  const blocks = (base, buildings) => {
    for (const [x, w, h] of buildings) {
      const top = base - h;
      box('4', x, top, w, h);
      line('9', 2.8, x, base, x, top, x + w - 1, top);
      for (let y = top + 5; y < base - 3; y += 8) {
        box('b', x + 4, y, Math.max(3, w - 8), 2.5);
      }
    }
  };
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (name === 'Dubai') {
    // Emirates Towers, their sloping roofs facing in opposite directions.
    blocks(154, [[9,12,20],[22,14,34],[40,12,22],[77,20,31],[97,11,43],[110,16,19],
      [123,24,33],[217,19,24],[236,17,35],[251,14,47],[294,17,26],[310,21,36],[332,16,19]]);
    for (const [x, y, dir] of [[72,65,-1],[87,76,1]]) {
      const outer = x + dir * 23;
      poly('7', x,y, outer,y+25, outer,153, x,153);
      poly('3', x,y, x+dir*9,y+23, x+dir*9,153, x,153);
      line('f', 3.4, x,151, x,y, outer,y+25, outer,151);
      line('d', 2.6, x,y-9, x,y+4, x+dir*9,y+23, outer,y+25);
      for (let j = y + 33; j < 151; j += 9) line('a', 2.7, x+dir*6,j, outer-3*dir,j);
    }
    // Burj Khalifa. Staggered setbacks follow the three wings of the core.
    const west = [179,26,179,42,175,42,175,56,170,56,170,75,165,75,165,92,
      158,92,158,110,151,110,151,128,142,128,142,154];
    const east = [182,37,182,49,186,49,186,65,191,65,191,81,196,81,196,100,
      203,100,203,118,210,118,210,137,219,137,219,154];
    poly('a', ...west, 181,154, 181,26);
    poly('5', ...east, 180,154, 180,33);
    for (const [x, y] of [[152,112],[160,94],[167,77],[173,58],[189,67],[194,83],[201,102],[208,120]]) {
      line(x < 180 ? '3' : 'd', 3.2, x,y, x,154);
    }
    line('f', 3.8, ...west);
    line('d', 3.5, ...east);
    line('f', 3.2, 180,5, 180,154);
    line('e', 3, 184,67, 184,154);
    for (const [y, w] of [[81,10],[99,16],[118,22],[137,29]]) {
      line('f', 2.8, 180-w,y, 181,y-3, 180+w,y);
    }
    // The Address, with its open split crown.
    poly('6', 264,153, 266,98, 276,87, 278,76, 285,76, 294,96, 297,153);
    poly('3', 282,81, 294,96, 297,153, 283,153);
    line('d', 3.2, 264,153, 266,98, 276,87, 278,76, 285,76, 294,96, 297,153);
    line('f', 3.2, 281,65, 281,83, 274,103, 274,151);
    for (let y=101; y<150; y+=9) line('b', 2.5, 269,y, 289,y);
    blocks(155, [[25,18,15],[41,22,10],[96,18,19],[115,16,28],[225,18,15],[243,30,10],[297,24,14]]);
    line('e', 3.4, 7,155, 353,155);
    line('9', 2.6, 31,162, 97,162, 112,166, 207,166, 221,163, 305,163);
    line('c', 2.7, 131,173, 197,173);
  } else if (name === 'Shanghai') {
    // Pudong, viewed across the Huangpu. Three distinct tower crowns.
    blocks(151, [[8,19,27],[27,14,46],[40,15,34],[54,21,26],[117,22,29],[140,14,45],
      [157,13,32],[183,20,40],[225,18,34],[279,14,48],[294,17,59],[312,20,38],[333,15,22]]);
    // Jin Mao's diminishing tiers.
    line('d', 3, 175,49, 175,90);
    for (let i=0; i<6; i++) {
      const x=169-2*i, y=63+10*i, w=12+4*i;
      box('7', x,y,w,151-y);
      line('d', 3, x-1,y+6, x+2,y, x+w-2,y, x+w+1,y+6);
    }
    line('c', 3, 175,82, 175,151);
    // World Financial Center with its trapezoidal aperture.
    poly('7', 192,151, 201,40, 229,40, 236,151);
    poly('3', 214,151, 229,40, 236,151);
    line('e', 3.3, 192,151, 201,40, 229,40, 236,151);
    poly('0', 204,46, 226,46, 221,61, 208,61);
    line('f', 2.9, 204,64, 225,64, 201,151);
    // Shanghai Tower's twisting glass shell.
    ctx.beginPath();
    ctx.moveTo(234,151);
    ctx.bezierCurveTo(238,107,243,53,248,19);
    ctx.quadraticCurveTo(258,10,273,14);
    ctx.bezierCurveTo(263,53,299,107,280,151);
    ctx.closePath(); fill('7'); stroke('e',3.4);
    ctx.beginPath();
    ctx.moveTo(271,17);
    ctx.bezierCurveTo(243,44,290,91,242,151);
    ctx.lineTo(269,151);
    ctx.bezierCurveTo(297,110,262,52,271,17);
    fill('2');
    ctx.beginPath();ctx.moveTo(271,17);ctx.bezierCurveTo(243,44,290,91,242,151);stroke('f',4);
    line('b', 3.2, 246,30, 271,20);
    // Oriental Pearl Tower's orbs, ring decks and tripod.
    line('f',3.2, 97,7, 97,43);
    box('b',94,24,6,17);
    for (const x of [89,97,105]) line('d', 4, x,54, x,150);
    for (const x of [61,130]) line('d', 5.5, 97,97, x,150);
    for (const y of [74,84,94]) line('e',3.1, 84,y, 110,y);
    for (const [y,r] of [[34,6],[54,14],[112,23]]) {
      oval('f',97,y,r+1,r);
      oval('6',97,y,r-2,r-3);
      if (r>7) {
        oval('b',94,y-r*.24,r*.62,r*.35);
        line('1',3.3, 97-r,y+1, 97+r,y+1);
        line('f',3.2, 95-r,y+5, 99+r,y+5);
      }
    }
    blocks(152, [[26,16,15],[44,11,24],[131,26,18],[185,17,23],[210,23,17],[275,25,14],[309,28,23]]);
    line('f', 3.5, 7,153, 353,153);
    for (const [x,w] of [[29,23],[75,44],[147,28],[196,25],[235,57],[311,19]]) {
      line('9',3, x,161, x+w,161);
      line('6',3, x+w*.2,168, x+w*.8,168);
    }
    line('9',2.7, 89,175, 107,175);
    line('8',2.7, 241,175, 267,175);
  } else if (name === 'Tokyo') {
    // Fuji's broad skirts and asymmetric snow line.
    const ridge=[9,136, 73,126, 132,111, 180,91, 208,74, 236,45, 246,46, 253,44,
      267,62, 287,79, 316,97, 354,111];
    poly('5', ...ridge, 354,155, 9,155);
    poly('7', 40,146, 154,103, 205,77, 240,49, 203,98, 156,127, 108,143);
    poly('3', 251,50, 261,82, 285,107, 319,121, 280,92);
    poly('e', 197,81, 211,70, 236,45, 246,46, 253,44, 267,62, 286,78,
      263,69, 274,85, 251,66, 254,80, 241,60, 220,92, 229,69, 204,89, 218,72);
    line('c',3, ...ridge);
    line('a',3, 228,80, 206,103, 174,119);
    line('9',3, 262,85, 284,110, 311,123);
    blocks(168, [[7,25,45],[31,19,65],[50,13,38],[64,17,24],[152,12,29],[172,21,51],
      [194,14,34],[209,14,45],[225,21,24],[246,15,58],[264,17,37],[282,22,28],[303,17,61],
      [320,13,72],[335,17,36]]);
    // Tokyo Tower: striped aerial, two observatories, open lattice and arched base.
    const cx=117;
    poly('0', 66,169, 90,121, 103,90, 112,41, 122,41, 131,90, 144,121, 169,169);
    line('f',3.6, cx,5, cx,51);
    for (const y of [17,26,35]) box('c',cx-4,y,8,5);
    for (const side of [-1,1]) {
      line('e',4.3, cx+side*4,42, cx+side*8,69, cx+side*15,100, cx+side*29,137, cx+side*50,169);
      line('a',3.2, cx+side*8,104, cx+side*19,136, cx+side*34,168);
      line('e',3.2, cx+side*11,114, cx+side*29,135, cx+side*21,137, cx+side*43,159, cx+side*33,161);
    }
    for (const [y,a,b] of [[52,4,8],[69,8,11],[85,11,15]]) {
      line('c',2.8, cx-a,y, cx+b,y+15, cx-b,y+15, cx+a,y);
    }
    for (const [y,w,h] of [[41,12,12],[93,25,17]]) {
      poly('c', cx-w,y+4, cx-w+5,y, cx+w-5,y, cx+w,y+4, cx+w-2,y+h, cx-w+2,y+h);
      box('1',cx-w+2,y+4,2*w-4,4);
      line('f',3, cx-w,y+1, cx+w,y+1);
    }
    line('c',3.5, 94,123, 140,123);
    ctx.beginPath();ctx.moveTo(82,169);ctx.bezierCurveTo(95,111,139,111,152,169);stroke('f',4.4);
    line('8',3, 100,110, 128,125);
    line('8',3, 134,110, 106,125);
    line('f',3.5, 9,169, 353,169);
  } else if (name === 'Giza') {
    // Desert plateau, distant pyramids and the Great Pyramid's two planes.
    function pyramid(x, y, left, right, floor, face) {
      poly(face, left,floor, x,y, x-8,floor);
      poly('3', x-8,floor, x,y, right,floor);
      for (let j=y+14; j<floor-3; j+=11) {
        const t=(j-y)/(floor-y);
        line('6',2.6, x-(x-left)*t+4,j, x-8*t-2,j+2);
      }
      line('c',3.3, left,floor, x,y, right,floor);
      line('e',3, x,y, x-8,floor);
    }
    pyramid(293,54,228,354,119,'7');
    pyramid(55,67,6,123,123,'8');
    pyramid(107,12,9,208,123,'9');
    poly('5',5,121, 74,116, 141,121, 212,115, 288,121, 354,119, 354,154, 5,154);
    line('b',3, 8,124, 80,118, 159,124, 221,119, 350,123);
    // Reclining lion, raised chest and paws in profile, facing west on the plate.
    const body=[93,165, 96,153, 108,148, 167,143, 174,125, 185,110, 203,101,
      230,101, 261,120, 291,121, 315,127, 328,137, 333,151, 331,163];
    poly('0',...body);line('0',14,...body);
    poly('8',...body);line('d',3.6,...body);
    poly('5', 219,126, 260,121, 282,126, 268,146, 287,156, 229,157);
    poly('b', 187,113, 199,119, 194,139, 182,149, 177,132);
    line('4',3.5, 237,135, 269,137, 287,129, 309,135);
    line('d',3, 303,137, 286,142, 284,151, 305,154);
    line('e',4, 123,165, 134,154, 185,151, 217,137);
    line('4',3.6, 110,155, 171,151, 182,145);
    // Nemes headcloth, stepped lappets and weathered facial profile.
    const cloth=[180,64, 184,53, 196,46, 218,43, 239,49, 252,62, 251,75, 240,92,
      254,113, 247,121, 215,125, 207,110, 190,98];
    poly('0',...cloth);line('0',17,...cloth,180,64);
    poly('6',...cloth);line('e',3.4,...cloth,180,64);
    poly('3', 218,65, 248,61, 250,75, 238,94, 251,112, 235,117, 221,90);
    for (const [x,y,x2,y2] of [[222,66,249,63],[226,75,247,73],[230,84,241,83],
      [224,94,239,92],[219,104,244,101],[220,114,248,110]]) line('d',2.8, x,y,x2,y2);
    line('0',12, 185,105, 183,93, 174,88, 181,78, 180,64);
    poly('d', 180,64, 191,59, 211,61, 223,76, 219,91, 210,101, 206,110,
      187,110, 182,103, 181,94, 173,89, 181,80);
    poly('7', 201,79, 217,71, 214,93, 202,106, 186,108, 195,99);
    line('f',3.5,180,64, 187,58, 203,57, 216,65);
    line('0',5.3, 181,75, 190,72, 201,74);
    line('0',4.5, 183,95, 195,95);
    line('e',3.3, 208,64, 217,81, 225,88, 228,75);
    line('5',3, 188,110, 210,110, 217,101);
    line('d',3, 12,154, 52,151, 86,153);
    line('a',3, 45,165, 124,165, 195,167, 333,164, 350,166);
    line('8',2.8, 101,174, 270,174);
  }
  ctx.restore();
}

function northLandmarks(name, ctx) {
  const { PI, sin, cos, exp } = Math;
  let seed = 7829;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tone = v => { const g = Math.round(v); return 'rgb('+g+','+g+','+g+')'; };
  function shape(points,v,width=0) {
    ctx.beginPath();
    for (let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
    if(width){ctx.lineWidth=width;ctx.strokeStyle=tone(v);ctx.stroke();}
    else{ctx.closePath();ctx.fillStyle=tone(v);ctx.fill();}
  }
  function rect(x,y,w,h,v){ctx.fillStyle=tone(v);ctx.fillRect(x,y,w,h);}
  function oval(x,y,w,h,v){
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,2*PI);ctx.fillStyle=tone(v);ctx.fill();
  }
  function ripple(x,y,w,v){shape([x,y,x+w,y],v,2.6);}
  function bank(x,y,r,v){
    rect(x-1.4,y-r,2.8,r,v);
    for(let n=0;n<4;n++){
      const w=r*(.085+.033*n), bottom=y-r*(.62-.18*n);
      shape([x-w,bottom,x,y-r*(1-.176*n),x+w,bottom,x,bottom-r*.055],v);
    }
  }
  ctx.save();
  ctx.lineJoin='round';ctx.lineCap='round';
  if(name==='Buldana'){
    // Foreshortened, uneven rings of basalt, woodland and shoreline at Lonar.
    function rim(a,k) {
      const r=k*(1+.018*sin(7*a)+.012*cos(13*a)-.014*sin(3*a));
      return [180+158*r*cos(a)+4*sin(3*a),92+68*r*sin(a)+2*cos(5*a)-12*(1-k)];
    }
    function ring(k,v,width=0,start=-PI,end=PI){
      const pts=[];
      for(let i=0;i<=144;i++)pts.push(...rim(start+i*(end-start)/144,k));
      shape(pts,v,width);
    }
    // Broken Deccan plateau beyond the rim.
    shape([8,59,24,48,57,42,73,30,98,31,107,23,127,23,151,12,186,13,199,19,
      226,16,251,24,279,22,299,36,319,39,351,65,332,117,264,154,139,163,47,137],74);
    shape([9,52,50,36,75,20,109,19,125,11,141,11],162,3);
    shape([260,13,282,14,299,26,330,36,351,50],161,3);
    for(let i=0;i<52;i++){
      const a=rand()*2*PI;
      shape([...rim(a,1),...rim(a+.023,1.075),...rim(a+.066,1.09)],85+rand()*90,2.7);
    }
    ring(1.03,119);ring(1.04,222,3);
    ring(.97,58);ring(.96,227,3.2,-PI,0);
    for(let i=0;i<82;i++){
      const a=i*2*PI/82, v=rand();
      shape([...rim(a,.936),...rim(a+.071,.94),...rim(a+.05,.67),...rim(a-.01,.80)],70+v*105);
      if(i%4===0)shape([...rim(a,.94),...rim(a-.02,.84),...rim(a+.03,.75)],223,2.6);
    }
    ring(.786,133);
    for(let i=0;i<176;i++){
      const [x,y]=rim(2*PI*i/176,.73+rand()*.085);
      oval(x,y,3+rand()*6,2+rand()*3,55+rand()*140);
    }
    ring(.683,242);ring(.641,38);
    ring(.573,110,2.8,-2.92,-1.28);ring(.555,128,2.6,-1.17,-.4);
    ring(.572,149,2.6,.45,1.27);ring(.58,189,2.7,1.56,2.67);
    for(let i=0;i<23;i++){
      const a=rand()*2*PI, k=Math.sqrt(rand());
      ripple(166+68*k*cos(a),88+22*k*sin(a),5+rand()*18,75+rand()*71);
    }
    // A small lakeside shrine and its stepped roof.
    const [x,y]=rim(2.43,.682);
    rect(x-17,y-2,35,5,230);rect(x-9,y-12,17,11,183);
    shape([x-12,y-11,x-7,y-16,x-8,y-18,x-4,y-21,x,y-30,x+4,y-21,
      x+8,y-18,x+7,y-16,x+12,y-11],237);
    rect(x-3,y-8,6,7,4);
    ring(.859,43,4,.24,2.17);ring(.89,205,3,.31,1.83);
    ring(1,222,3.4,.55,2.49);
    for(let i=0;i<12;i++){
      const [a,b]=rim(.56+i*.186,1.06);
      oval(a,b,4+rand()*5,3+rand()*3,55+rand()*82);
    }
  } else if(name==='Yellowknife'){
    // Draped aurora curtains. Each ray rises from a continuous folded lower edge.
    const arch=x=>44+16*sin(x*.028-.45)+25*exp(-(((x-208)/44)**2))+8*sin(x*.043);
    for(let i=0;i<53;i++){
      const x=9+rand()*342,y=6+rand()*82;
      if(y<arch(x)-29||y>arch(x)+14)oval(x,y,1.6,1.7,105+rand()*144);
    }
    function curtain(lo,hi,bottom,height,light){
      const line=[];
      for(let x=lo;x<hi;x+=2){
        const k=(x-lo)/(hi-lo),y=bottom(x),amp=sin(PI*k)**.5;
        const h=Math.min(y-3,(height+7*cos(x*.16)+rand()*13)*amp);
        const lean=11*sin(x*.017)-3;
        for(let n=0;n<5;n++){
          const a=n/5,b=(n+1)/5;
          shape([x+lean*a,y-h*a,x+lean*b,y-h*b],light*amp*(1-a)*(.58+rand()*.41),3.2);
        }
        line.push(x,y);
      }
      shape(line,light,3.6);
    }
    curtain(20,276,x=>27+14*cos(x*.036-.84)+10*sin(x*.017),20,150);
    curtain(7,348,arch,40,251);
    curtain(68,329,x=>82+14*cos(x*.032)+8*sin(x*.059),15,209);
    shape([0,105,41,87,81,98,133,92,154,100,218,98,249,91,278,97,316,83,360,96,360,112,0,112],106);
    for(let i=0;i<64;i++)bank(5+i*5.5,112,9+rand()*15,84+rand()*62);
    rect(7,110,346,3.5,224);
    for(let i=0;i<23;i++){
      const x=36+rand()*286,y=113+rand()*52;
      ripple(x,y,4+rand()*14,62+rand()*68);
    }
    for(let j=0;j<12;j++){
      const y=116+4.8*j;
      for(let i=0;i<4;i++){
        const x=[85,143,205,257][i]+21*sin(j*.56+i)+rand()*10;
        ripple(x,y,4+rand()*18,Math.max(64,221-11*j-i*15));
      }
    }
    // Dark spruce silhouettes on two near islands, backlit edges and reflected tips.
    for(const side of [0,1]){
      ctx.save();
      if(side){ctx.translate(360,0);ctx.scale(-1,1);}
      shape([0,117,47,115,77,124,100,130,66,139,26,138,0,142],55);
      for(const [x,y,h] of [[11,136,51],[25,133,87],[44,132,64],[59,133,42],[75,133,26],[87,133,16]]){
        const t=side?h*(x===44?1.32:.74):h;
        bank(x,y,t+9,226);bank(x-1,y,t+3,20);bank(x-1,y,t,97);
        shape([x-t*.13,y+5,x+4,y+5,x-1,y+6+t*.28],84);
      }
      ripple(7,136,82,208);ripple(22,144,35,132);ripple(54,153,24,185);
      ctx.restore();
    }
  } else if(name==='Zurich'){
    // The Grossmünster, its two lantern roofs and the old town above the Limmat.
    function arch(x,y,w,h,v){
      oval(x,y+w/2,w/2,w/2,v);rect(x-w/2,y+w/2,w,h-w/2,v);
    }
    function tower(x,top){
      const y=top+29;
      rect(x-13,y,27,110-y,167);rect(x+6,y,9,110-y,83);
      shape([x-14,108,x-14,y,x+14,y,x+14,108],228,2.8);
      for(const h of [y+4,y+29,y+49])rect(x-15,h,31,3,240);
      for(const dx of [-7,1]){
        arch(x+dx,y+9,5.5,17,6);arch(x+dx,y+34,5,11,26);
      }
      arch(x+10,y+9,4.5,16,19);
      shape([x-13,y,x-11,y-12,x-6,y-18,x-2,y-21,x,y-28,x+3,y-21,
        x+8,y-17,x+12,y-10,x+13,y],185);
      shape([x-12,y-4,x-7,y-16,x,y-21,x+7,y-16,x+12,y-4],245,2.8);
      for(const dx of [-6,2])arch(x+dx,y-12,4.8,11,23);
      for(const dx of [-13,13])shape([x+dx-3,y,x+dx,y-17,x+dx+3,y],248);
      rect(x-16,y-1,33,3.7,252);
    }
    shape([5,96,38,71,53,79,95,50,121,68,145,60,206,76,241,68,262,57,
      277,64,290,53,313,72,328,67,356,85,356,127,5,127],56);
    shape([55,77,95,50,117,68,105,64,96,67,92,58,84,65,78,64],127);
    shape([240,70,262,57,277,64,290,53,311,71],151,3);
    shape([123,85,152,57,239,57,263,86,264,118,123,118],114);
    shape([188,57,239,57,263,86,190,86],81);
    shape([183,57,239,57,263,86,189,86],213,3);
    for(let x=207;x<=252;x+=11)arch(x,91,6.4,17,9);
    tower(125,5);tower(178,5);
    shape([139,108,139,75,151,55,164,75,164,110],191);
    shape([139,75,151,55,164,75],243,3);
    oval(151,83,8.2,8.2,15);oval(151,83,3,3,208);
    arch(151,94,10,17,10);
    for(const [x,w,y] of [[5,29,103],[35,21,91],[57,30,98],[88,23,86],[110,24,109],
      [135,30,111],[166,24,106],[192,27,114],[218,26,107],[246,27,97],[275,21,88],[297,27,95],[325,28,104]]){
      rect(x,y,w,132-y,106+rand()*86);
      shape([x-1,y,x+w*.42,y-14,x+w-5,y-14,x+w+2,y],78);
      shape([x-1,y,x+w*.42,y-14,x+w-5,y-14,x+w+2,y],205,2.6);
      for(let j=x+5;j<x+w-1;j+=8)for(let k=y+5;k<126;k+=11)rect(j-2.5,k,5,6,23);
    }
    shape([3,131,122,128,253,128,356,130],237,3);
    for(let j=0;j<83;j++){
      const x=9+rand()*338,y=136+rand()*37;
      ripple(x,y,4+rand()*9,72+rand()*91);
    }
    for(const x of [124,177]){
      for(let j=0;j<7;j++)ripple(x-11+rand()*10,136+j*6,16+rand()*8,224-j*17);
    }
    shape([1,135,29,130,68,129,113,131,213,134,355,135,356,153,4,153],136);
    for(let j=0;j<5;j++)oval(35+72*j,153,28,15,8);
    shape([4,134,41,131,95,130,236,135,356,135],244,3.2);
    for(let j=0;j<5;j++){
      ripple(19+72*j,151,29,113);
      ripple(9+72*j,165,23,168);
      ripple(41+72*j,162,15,142);
    }
  }
  ctx.restore();
}

// Draw once at high resolution and sample the luminosity of each digit cell.
// Only glyphs are copied to the visible image. Zoom redraws the same characters.
function binarySketch(canvas) {
  const g = canvas.getContext('2d');
  const master = document.createElement('canvas');
  master.width = 720;
  master.height = 360;
  const source = master.getContext('2d', {willReadFrequently:true});
  const cols = 140, rows = 43;
  let glyphs = [], focus = null;
  function sample(name) {
    source.clearRect(0,0,720,360);
    source.save();
    source.scale(2,2);
    westLandmarks(name,source);
    eastLandmarks(name,source);
    northLandmarks(name,source);
    source.restore();
    const pixels = source.getImageData(0,0,720,360).data;
    glyphs = [];
    // Read the visible digits in row order, eight bits at a time.
    const signature = Array.from('WALTR0 / '+name, c=>c.charCodeAt(0).toString(2).padStart(8,'0')).join('');
    for (let j=0; j<rows; j++) {
      for (let i=0; i<cols; i++) {
        let luminance = 0, peak = 0, count = 0;
        for (let y=Math.round(360*j/rows); y<Math.round(360*(j+1)/rows); y++) {
          for (let x=Math.round(720*i/cols); x<Math.round(720*(i+1)/cols); x++) {
            const pos = (720*y+x)*4;
            const v = pixels[pos]*pixels[pos+3]/65025;
            luminance += v;
            peak = Math.max(peak,v);
            count++;
          }
        }
        const light = .89*luminance/count + .11*peak;
        if (light<.06) continue;
        const bit = signature[glyphs.length % signature.length];
        glyphs.push([i+.5,j+.5,bit,Math.min(1,1.36*light**1.18)]);
      }
    }
  }
  function paint() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || !glyphs.length) return;
    const ratio = Math.max(2,Math.min(3,window.devicePixelRatio || 1));
    const width = Math.round(w*ratio), height = Math.round(h*ratio);
    if (canvas.width!==width || canvas.height!==height) {
      canvas.width = width;
      canvas.height = height;
    }
    g.setTransform(ratio,0,0,ratio,0,0);
    g.clearRect(0,0,w,h);
    const scale = focus ? 2.85 : 1;
    const field = Math.min(w,h*2)*scale;
    const dx = field/cols, dy = field/2/rows;
    const offsetX = focus ? -(field-w)*focus.x : (w-field)/2;
    const offsetY = focus ? -(field/2-h)*focus.y : (h-field/2)/2;
    const gradient = g.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,'#fff');
    gradient.addColorStop(.54,'#ffe6e9');
    gradient.addColorStop(.83,'#ff7681');
    gradient.addColorStop(1,'#ff4154');
    g.fillStyle = gradient;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '750 '+(dx*1.62)+'px Jet, monospace';
    for (const [col,row,bit,light] of glyphs) {
      const x = offsetX+col*dx, y = offsetY+row*dy;
      if (x<-dx || x>w+dx || y<-dy || y>h+dy) continue;
      g.globalAlpha = light;
      g.fillText(bit,x,y);
    }
    g.globalAlpha = 1;
  }
  const button = canvas.parentElement;
  function zoom(point) {
    focus = point;
    button.setAttribute('aria-pressed',String(!!point));
    button.title = point ? 'Show the whole sketch' : 'Enlarge the binary sketch';
    paint();
  }
  function coordinates(event) {
    const box = canvas.getBoundingClientRect();
    const clamp = n=>Math.max(0,Math.min(1,n));
    return {x:clamp((event.clientX-box.left)/box.width),y:clamp((event.clientY-box.top)/box.height)};
  }
  let touch=null, moved=false;
  button.addEventListener('click',e=>{
    if(moved && e.detail){moved=false;return;}
    const point=e.detail ? coordinates(e) : {x:.5,y:.5};
    const onIcon=point.x>.84 && point.y>.74;
    zoom(focus ? null : onIcon ? {x:.5,y:.5} : point);
  });
  button.addEventListener('pointerdown',e=>{
    moved=false;
    if (!focus || e.pointerType==='mouse')return;
    touch={x:e.clientX,y:e.clientY,start:focus};
    button.setPointerCapture(e.pointerId);
  });
  button.addEventListener('lostpointercapture',()=>{touch=null;});
  button.addEventListener('pointermove',e=>{
    if(!focus)return;
    if(e.pointerType==='mouse'){focus=coordinates(e);paint();return;}
    if(!touch)return;
    const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
    if(Math.hypot(dx,dy)<5)return;
    moved=true;
    const clamp=v=>Math.max(0,Math.min(1,v));
    focus={x:clamp(touch.start.x-dx/(canvas.clientWidth*1.85)),y:clamp(touch.start.y-dy/(canvas.clientHeight*1.85))};
    paint();
  });
  button.addEventListener('keydown',e=>{
    if (!focus) return;
    if (e.key==='Escape') {e.stopPropagation();zoom(null);return;}
    const dir = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (!dir) return;
    e.stopPropagation();
    e.preventDefault();
    focus.x=Math.max(0,Math.min(1,focus.x+dir[0]*.14));
    focus.y=Math.max(0,Math.min(1,focus.y+dir[1]*.14));
    paint();
  });
  new ResizeObserver(paint).observe(canvas);
  document.fonts.ready.then(paint);
  return name => {touch=null;moved=false;sample(name);zoom(null);};
}
