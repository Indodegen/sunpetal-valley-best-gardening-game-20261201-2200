import { CANVAS_W, CANVAS_H, SEASONS, DAYS_PER_SEASON, DAY_LENGTH, TARGET_COINS,
  PLANTS, PLANT_KEYS, STAGE_NAMES, STAGE_THRESH, GRID_COLS, GRID_ROWS, BED_SIZE, BED_GAP, GRID_X, GRID_Y,
  TOOL_NAMES, TOOLS } from './config.js';

const SEASON_COLOR = { Spring: '#7ed957', Summer: '#ffd84a', Autumn: '#ff8a3d', Winter: '#9fd3ff' };
const SEASON_ICON_CHAR = { Spring: '🌸', Summer: '☀', Autumn: '🍂', Winter: '❄' };

export function render(ctx, w, images) {
  // sky
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  if (w.dusk) {
    grad.addColorStop(0, '#2a1a3a');
    grad.addColorStop(0.35, '#5a2a4a');
    grad.addColorStop(0.65, '#c97a4a');
    grad.addColorStop(1, '#3a2a1a');
  } else {
    grad.addColorStop(0, '#ffb07a');
    grad.addColorStop(0.45, '#ffd9a8');
    grad.addColorStop(1, '#a8d8a0');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // sun/moon
  if (w.dusk) {
    ctx.fillStyle = 'rgba(255,180,120,0.9)';
    ctx.beginPath(); ctx.arc(CANVAS_W - 140, 90, 34, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,240,180,0.85)';
    ctx.beginPath(); ctx.arc(CANVAS_W - 120, 80, 46, 0, Math.PI * 2); ctx.fill();
  }

  // ground tiles
  ctx.fillStyle = w.dusk ? '#3a4a2a' : '#7fb069';
  ctx.fillRect(0, CANVAS_H * 0.75, CANVAS_W, CANVAS_H * 0.25);
  ctx.fillStyle = w.dusk ? '#2a3a1a' : '#6a9a55';
  for (let x = 0; x < CANVAS_W; x += 40) {
    ctx.fillRect(x, CANVAS_H * 0.75 + 10, 20, 4);
  }

  // long shadows for dusk
  if (w.dusk) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    for (const bed of w.beds) {
      ctx.save();
      ctx.translate(bed.x + BED_SIZE / 2 + 38, bed.y + BED_SIZE + 6);
      ctx.scale(1, 0.25);
      ctx.beginPath(); ctx.arc(0, 0, BED_SIZE * 0.55, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.save();
    ctx.translate(w.gardener.x + 30, w.gardener.y + 40);
    ctx.scale(1, 0.22);
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // golden hour overlay
  if (!w.dusk) {
    ctx.fillStyle = 'rgba(255,170,80,0.18)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  } else {
    ctx.fillStyle = 'rgba(80,40,90,0.22)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  // rain
  if (w.rain > 0) {
    ctx.strokeStyle = 'rgba(180,210,255,0.6)';
    ctx.lineWidth = 1;
    for (const p of w.particles) {
      if (p.type === 'rain') {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x, p.y + 8);
        ctx.stroke();
      }
    }
  }
  // leaves
  for (const p of w.particles) {
    if (p.type === 'leaf') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.sin(p.phase) * 0.6);
      ctx.fillStyle = ['#d97706','#b45309','#f59e0b','#92400e','#ea580c'][Math.floor((p.x + p.y) % 5)];
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    }
  }

  // insects
  for (const ins of w.insects) {
    ctx.save();
    ctx.translate(ins.x, ins.y);
    if (ins.type === 'bee') {
      ctx.fillStyle = '#f7d23b';
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 4, Math.sin(ins.phase) * 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#333';
      ctx.fillRect(-2, -2, 4, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.ellipse(-4, -3, 5, 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4, -3, 5, 2, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#ff8ac8';
      ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, Math.sin(ins.phase) * 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5a2a4a';
      ctx.fillRect(-1, -4, 2, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath(); ctx.ellipse(-5, 0, 4, 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5, 0, 4, 2, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // beds
  for (const bed of w.beds) {
    drawBed(ctx, w, bed);
  }

  // market stall
  drawStall(ctx, w.marketStall, 'Market');
  // shop
  drawStall(ctx, w.shop, 'Shop');
  // order board: keep it in the empty band under the season calendar strip
  // (above the beds) so it never hides a plant
  const boardW = w.orderBoard.w;
  const boardH = w.orderBoard.h;
  const boardX = Math.round(CANVAS_W / 2 - boardW / 2);
  const boardY = 64;
  drawBoard(ctx, { x: boardX, y: boardY, w: boardW, h: boardH }, w.quest);

  // sparkles
  for (const bed of w.beds) {
    for (const s of bed.sparkles) {
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(bed.x + s.x, bed.y + s.y, 2 + s.life * 2, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // floating texts
  for (const ft of w.floatingTexts) {
    ctx.globalAlpha = Math.max(0, ft.life);
    ctx.fillStyle = ft.color;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.globalAlpha = 1;
  }

  // gardener
  drawGardener(ctx, w);

  // HUD
  drawHUD(ctx, w);

  // cover title block (top, above HUD; Orders box is lower so no overlap)
  if (w.shot === 'cover') {
    const title = 'SUNPETAL VALLEY';
    ctx.font = 'bold 42px sans-serif';
    const tw = ctx.measureText(title).width;
    const pad = 18;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(CANVAS_W / 2 - tw / 2 - pad, 8, tw + pad * 2, 52);
    ctx.fillStyle = '#fff8e1';
    ctx.textAlign = 'center';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(title, CANVAS_W / 2, 46);
    ctx.font = '15px sans-serif';
    ctx.fillStyle = '#ffd9a8';
    ctx.fillText('A cozy gardening adventure', CANVAS_W / 2, 56);
  }

  // game over
  if (w.gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText(w.won ? 'YOU WIN!' : 'GAME OVER', CANVAS_W / 2, CANVAS_H / 2 - 40);
    ctx.font = '20px sans-serif';
    ctx.fillText(`Coins: ${w.coins} / ${TARGET_COINS}`, CANVAS_W / 2, CANVAS_H / 2);
    ctx.fillText(`Days survived: ${w.stats.daysSurvived}`, CANVAS_W / 2, CANVAS_H / 2 + 30);
    ctx.fillText('Press R to restart', CANVAS_W / 2, CANVAS_H / 2 + 70);
  }
}

function drawBed(ctx, w, bed) {
  let soilColor = bed.tilled ? '#5a3a22' : '#6b4a2a';
  if (bed.moisture > 0.1) {
    soilColor = bed.tilled ? '#3e2816' : '#4a3018';
  }
  ctx.fillStyle = soilColor;
  ctx.fillRect(bed.x, bed.y, BED_SIZE, BED_SIZE);
  ctx.strokeStyle = '#2a1a10';
  ctx.lineWidth = 2;
  ctx.strokeRect(bed.x, bed.y, BED_SIZE, BED_SIZE);
  if (bed.tilled) {
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(bed.x + 8, bed.y + 12 + i * 20);
      ctx.lineTo(bed.x + BED_SIZE - 8, bed.y + 12 + i * 20);
      ctx.stroke();
    }
  }
  if (bed.plant) {
    const p = bed.plant;
    const cx = bed.x + BED_SIZE / 2;
    const cy = bed.y + BED_SIZE / 2 + 6;
    const color = PLANTS[p.type].color;
    const stage = p.stage;
    if (stage === 0) {
      ctx.fillStyle = '#8b5a2b';
      ctx.beginPath(); ctx.arc(cx, cy + 8, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5a3a1a';
      ctx.beginPath(); ctx.arc(cx - 1, cy + 7, 2, 0, Math.PI * 2); ctx.fill();
    } else if (stage === 1) {
      ctx.strokeStyle = '#4caf50'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, cy + 10); ctx.lineTo(cx, cy - 6); ctx.stroke();
      ctx.fillStyle = '#66bb6a';
      ctx.beginPath(); ctx.ellipse(cx, cy - 8, 6, 4, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#81c784';
      ctx.beginPath(); ctx.ellipse(cx + 4, cy - 4, 5, 3, 0.5, 0, Math.PI * 2); ctx.fill();
    } else if (stage === 2) {
      ctx.strokeStyle = '#388e3c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy + 14); ctx.lineTo(cx, cy - 12); ctx.stroke();
      ctx.fillStyle = '#4caf50';
      for (let a = 0; a < 4; a++) {
        const ang = (a / 4) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(cx + Math.cos(ang) * 12, cy - 4 + Math.sin(ang) * 7, 9, 6, ang, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#2e7d32';
      ctx.beginPath(); ctx.arc(cx, cy - 14, 4, 0, Math.PI * 2); ctx.fill();
    } else if (stage === 3) {
      ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy + 16); ctx.lineTo(cx, cy - 16); ctx.stroke();
      ctx.fillStyle = '#388e3c';
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(cx + Math.cos(ang) * 13, cy - 2 + Math.sin(ang) * 9, 9, 6, ang, 0, Math.PI * 2); ctx.fill();
      }
      // buds
      ctx.fillStyle = color;
      for (let a = 0; a < 4; a++) {
        const ang = (a / 4) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * 10, cy - 12 + Math.sin(ang) * 6, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(cx, cy - 18, 4, 0, Math.PI * 2); ctx.fill();
    } else {
      // ripe
      ctx.strokeStyle = '#1b5e20'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx, cy + 18); ctx.lineTo(cx, cy - 18); ctx.stroke();
      ctx.fillStyle = '#2e7d32';
      for (let a = 0; a < 4; a++) {
        const ang = (a / 4) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(cx + Math.cos(ang) * 13, cy + Math.sin(ang) * 8, 9, 6, ang, 0, Math.PI * 2); ctx.fill();
      }
      // fruits by type
      if (p.type === 'pumpkin') {
        ctx.fillStyle = '#ff7a1a';
        ctx.beginPath(); ctx.arc(cx, cy - 6, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff9a3a';
        ctx.beginPath(); ctx.arc(cx - 4, cy - 10, 6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#c95a0a'; ctx.lineWidth = 1.5;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath(); ctx.arc(cx + i * 6, cy - 6, 14, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = '#2e7d32';
        ctx.fillRect(cx - 2, cy - 22, 4, 8);
      } else if (p.type === 'tomato') {
        ctx.fillStyle = '#e84a3a';
        for (let a = 0; a < 4; a++) {
          const ang = (a / 4) * Math.PI * 2;
          ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * 9, cy - 4 + Math.sin(ang) * 6, 7, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#2e7d32';
        ctx.beginPath(); ctx.arc(cx, cy - 14, 4, 0, Math.PI * 2); ctx.fill();
      } else if (p.type === 'sunpetal') {
        // large yellow flower
        ctx.fillStyle = color;
        for (let a = 0; a < 8; a++) {
          const ang = (a / 8) * Math.PI * 2;
          ctx.beginPath(); ctx.ellipse(cx + Math.cos(ang) * 13, cy - 6 + Math.sin(ang) * 13, 8, 5, ang, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#8b5a2b';
        ctx.beginPath(); ctx.arc(cx, cy - 6, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd84a';
        ctx.beginPath(); ctx.arc(cx, cy - 6, 4, 0, Math.PI * 2); ctx.fill();
      } else if (p.type === 'strawberry') {
        ctx.fillStyle = '#ff3d6b';
        for (let a = 0; a < 3; a++) {
          const ang = (a / 3) * Math.PI * 2;
          ctx.beginPath(); ctx.ellipse(cx + Math.cos(ang) * 6, cy - 2 + Math.sin(ang) * 5, 8, 9, ang, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#ffe0e0';
        for (let i = 0; i < 6; i++) {
          ctx.beginPath(); ctx.arc(cx + (i % 3 - 1) * 4, cy - 4 + Math.floor(i / 3) * 4, 1, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#2e7d32';
        ctx.beginPath(); ctx.moveTo(cx - 6, cy - 12); ctx.lineTo(cx, cy - 16); ctx.lineTo(cx + 6, cy - 12); ctx.closePath(); ctx.fill();
      } else {
        // carrot
        ctx.fillStyle = '#ff8a3d';
        ctx.beginPath(); ctx.moveTo(cx, cy - 16); ctx.lineTo(cx - 7, cy + 6); ctx.lineTo(cx + 7, cy + 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#4caf50';
        ctx.fillRect(cx - 1, cy - 20, 2, 6);
      }
      // highlight
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath(); ctx.arc(cx - 3, cy - 8, 3, 0, Math.PI * 2); ctx.fill();
    }
    // dry indicator
    if (bed.moisture < 0.15) {
      ctx.fillStyle = 'rgba(180,120,60,0.5)';
      ctx.fillRect(bed.x, bed.y, BED_SIZE, BED_SIZE);
      ctx.fillStyle = '#fff';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('dry', cx, bed.y + BED_SIZE - 6);
    }
  }
}

function drawStall(ctx, stall, label) {
  ctx.fillStyle = '#8d5524';
  ctx.fillRect(stall.x, stall.y, stall.w, stall.h);
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.moveTo(stall.x - 8, stall.y);
  ctx.lineTo(stall.x + stall.w / 2, stall.y - 28);
  ctx.lineTo(stall.x + stall.w + 8, stall.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, stall.x + stall.w / 2, stall.y + stall.h / 2 + 4);
}

function drawBoard(ctx, board, quest) {
  ctx.fillStyle = '#d4a017';
  ctx.fillRect(board.x, board.y, board.w, board.h);
  ctx.strokeStyle = '#8d5524';
  ctx.strokeRect(board.x, board.y, board.w, board.h);
  ctx.fillStyle = '#3a2a10';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Orders', board.x + board.w / 2, board.y + 16);
  if (quest) {
    ctx.font = '9px sans-serif';
    ctx.fillText(quest.desc, board.x + board.w / 2, board.y + 30);
  }
}

function drawGardener(ctx, w) {
  const g = w.gardener;
  const s = 1.6;
  // body
  ctx.fillStyle = '#4a90d9';
  ctx.fillRect(g.x - 12 * s, g.y - 8 * s, 24 * s, 30 * s);
  // head
  ctx.fillStyle = '#f5c9a0';
  ctx.beginPath(); ctx.arc(g.x, g.y - 18 * s, 10 * s, 0, Math.PI * 2); ctx.fill();
  // hat
  ctx.fillStyle = '#e8b923';
  ctx.fillRect(g.x - 12 * s, g.y - 28 * s, 24 * s, 6 * s);
  ctx.fillRect(g.x - 6 * s, g.y - 34 * s, 12 * s, 8 * s);
  // watering can in hand (always visible, larger, clear spout)
  const hx = g.x + 16 * s;
  const hy = g.y + 2 * s;
  ctx.fillStyle = '#6fa8dc';
  ctx.fillRect(hx, hy - 6 * s, 26 * s, 16 * s);
  ctx.fillStyle = '#4a7fb5';
  ctx.fillRect(hx + 2 * s, hy - 10 * s, 22 * s, 6 * s);
  // spout
  ctx.strokeStyle = '#4a7fb5'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(hx + 26 * s, hy); ctx.lineTo(hx + 42 * s, hy - 16 * s); ctx.stroke();
  ctx.fillStyle = '#4a7fb5';
  ctx.beginPath(); ctx.arc(hx + 42 * s, hy - 16 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
  // handle
  ctx.strokeStyle = '#3a6a9a'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.arc(hx + 8 * s, hy - 8 * s, 8 * s, Math.PI, 0); ctx.stroke();
  // water drops hint
  ctx.fillStyle = 'rgba(120,180,255,0.7)';
  ctx.beginPath(); ctx.arc(hx + 44 * s, hy - 14 * s, 2 * s, 0, Math.PI * 2); ctx.fill();
}

function drawHUD(ctx, w) {
  // top bar
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 0, CANVAS_W, 44);

  const season = SEASONS[w.seasonIndex];
  const dayProgress = w.timeOfDay / DAY_LENGTH;

  // cover: move calendar left to avoid big title
  const calX = (w.shot === 'cover') ? 260 : Math.floor(CANVAS_W / 2);

  // title small (except cover)
  if (w.shot !== 'cover') {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SUNPETAL VALLEY', 12, 28);
  }

  // calendar strip: 7 cells
  const cellW = 20, cellH = 16, gap = 3;
  const stripW = 7 * cellW + 6 * gap;
  const startX = calX - stripW / 2 + 10;
  const stripY = 24;
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const x = startX + (d - 1) * (cellW + gap);
    const isCurrent = d === w.day;
    ctx.fillStyle = isCurrent ? SEASON_COLOR[season] : 'rgba(255,255,255,0.18)';
    ctx.fillRect(x, stripY, cellW, cellH);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.strokeRect(x, stripY, cellW, cellH);
    ctx.fillStyle = isCurrent ? '#1a1a1a' : '#fff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + cellW / 2, stripY + 12);
  }
  // single season label: season name + day (only once, no standalone season text)
  ctx.fillStyle = '#ffd9a8';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${season} Day ${w.day}/${DAYS_PER_SEASON}`, calX, stripY - 10);

  // timer bar
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(calX - 80, 40, 160, 3);
  ctx.fillStyle = '#7ed957';
  ctx.fillRect(calX - 80, 40, 160 * dayProgress, 3);

  // coins pill dark
  const coinsText = `Coins: ${w.coins}`;
  const targetText = `Target ${TARGET_COINS}`;
  ctx.font = 'bold 18px sans-serif';
  const cw = ctx.measureText(coinsText).width;
  ctx.font = '12px sans-serif';
  const tw2 = ctx.measureText(targetText).width;
  const pillW = Math.max(cw, tw2) + 24;
  const pillX = CANVAS_W - pillW - 8;
  ctx.fillStyle = 'rgba(0,0,0,0.62)';
  roundRect(ctx, pillX, 4, pillW, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd84a';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(coinsText, CANVAS_W - 16, 22);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(targetText, CANVAS_W - 16, 36);

  // mute indicator
  ctx.fillStyle = '#fff';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(w.muted ? 'Muted (M)' : 'Sound on (M)', CANVAS_W - 12, CANVAS_H - 8);

  // tools
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, CANVAS_H - 52, 360, 52);
  for (let i = 0; i < 4; i++) {
    const x = 8 + i * 88;
    const y = CANVAS_H - 48;
    const selected = w.gardener.tool === i;
    ctx.fillStyle = selected ? '#ffd9a8' : 'rgba(255,255,255,0.15)';
    ctx.fillRect(x, y, 80, 40);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(x, y, 80, 40);
    ctx.fillStyle = selected ? '#2a1a10' : '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${i + 1}`, x + 8, y + 14);
    ctx.fillText(TOOL_NAMES[i], x + 40, y + 26);
  }

  // seed inventory panel (left)
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(8, 52, 230, 190);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Seeds', 16, 70);
  let yy = 86;
  for (const k of PLANT_KEYS) {
    const sel = w.gardener.selectedSeed === k;
    if (sel) {
      ctx.fillStyle = 'rgba(255,217,168,0.3)';
      ctx.fillRect(12, yy - 12, 222, 18);
    }
    ctx.fillStyle = PLANTS[k].color;
    ctx.beginPath(); ctx.arc(24, yy - 4, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '12px sans-serif';
    ctx.fillText(`${PLANTS[k].name}: ${w.seedInv[k] || 0}`, 36, yy);
    yy += 20;
  }
  ctx.fillStyle = '#ffd9a8';
  ctx.font = '10px sans-serif';
  ctx.fillText('Q: cycle seed  |  E near shop buy', 16, 232);

  // harvest inventory panel (right)
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(CANVAS_W - 238, 52, 230, 190);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Harvest', CANVAS_W - 230, 70);
  yy = 86;
  let any = false;
  for (const k of PLANT_KEYS) {
    const n = w.harvestInv[k] || 0;
    if (n > 0) any = true;
    ctx.fillStyle = PLANTS[k].color;
    ctx.beginPath(); ctx.arc(CANVAS_W - 222, yy - 4, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '12px sans-serif';
    ctx.fillText(`${PLANTS[k].name}: ${n}`, CANVAS_W - 210, yy);
    yy += 20;
  }
  if (!any) {
    ctx.fillStyle = '#aaa';
    ctx.font = '11px sans-serif';
    ctx.fillText('Empty', CANVAS_W - 210, 86);
  }
  ctx.fillStyle = '#ffd9a8';
  ctx.font = '10px sans-serif';
  ctx.fillText('E near stall to sell', CANVAS_W - 230, 232);

  // quest panel
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(370, CANVAS_H - 52, 420, 52);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  if (w.quest) {
    ctx.fillText(`Quest: ${w.quest.desc}`, 380, CANVAS_H - 34);
    ctx.fillStyle = '#7ed957';
    ctx.fillRect(380, CANVAS_H - 26, 300 * (w.quest.progress / w.quest.count), 8);
    ctx.strokeStyle = '#fff'; ctx.strokeRect(380, CANVAS_H - 26, 300, 8);
    ctx.fillStyle = '#ffd9a8';
    ctx.font = '11px sans-serif';
    ctx.fillText(`${w.quest.progress}/${w.quest.count}  reward ${w.quest.reward}`, 690, CANVAS_H - 18);
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
