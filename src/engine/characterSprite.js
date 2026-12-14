export const DEFAULT_CHARACTER = {
  name: 'MARCO SANTOS',
  gradeSection: 'GRADE 11 - STEM',
  dialogue: '"Meet me by the wooden bench after bell-I saved the last iced milk tea!"',
  skinTone: 'golden_honey',      // 'fair_warm' | 'sunlit_peach' | 'golden_honey' | 'warm_morena' | 'toasted_caramel' | 'deep_umber'
  skin: '#E6A87C',
  eyeShape: 'bright_round',      // 'bright_round' | 'cool_sharp' | 'gentle_droop' | 'happy_arc'
  irisColor: 'amber',            // 'charcoal' | 'amber' | 'cerulean' | 'emerald' | 'plum' | 'sunset'
  eyebrows: 'natural',           // 'natural' | 'bold' | 'soft_tilt' | 'angled'
  mouth: 'cheerful_smile',       // 'cheerful_smile' | 'calm_line' | 'playful_3' | 'excited_grin'
  cheekDetail: 'soft_blush',     // 'clean' | 'soft_blush' | 'freckles' | 'nose_bandage'
  hairStyle: 'messy',            // 'messy' | 'bob' | 'ponytail' | 'spiky'
  hairColor: '#24272E',
  outfit: 'lanyard_polo',        // 'lanyard_polo' | 'polo_tie' | 'vest' | 'cardigan' | 'pe'
  outfitColor: '#3B78C4',
  accessory: 'iced_drink',       // 'none' | 'glasses' | 'headphones' | 'id_lanyard' | 'iced_drink'
  sceneBg: 'hallway',            // 'hallway' | 'courtyard' | 'none'
  locationLabel: '2F WEST CORRIDOR',
};

export const SKIN_PALETTES = {
  fair_warm: { label: 'Fair Warm', base: '#F7CBAF', shade: '#D99E7E', outline: '#3B231A' },
  sunlit_peach: { label: 'Sunlit Peach', base: '#F4BC94', shade: '#CF8F68', outline: '#3A2117' },
  golden_honey: { label: 'Golden Honey', base: '#E6A87C', shade: '#BD7C54', outline: '#361E14' },
  warm_morena: { label: 'Warm Morena', base: '#C68256', shade: '#9B5D37', outline: '#2E1810' },
  toasted_caramel: { label: 'Toasted Caramel', base: '#A6633B', shade: '#7C4424', outline: '#26130C' },
  deep_umber: { label: 'Deep Umber', base: '#6E3F26', shade: '#4D2917', outline: '#1B0D08' },
};

export const IRIS_COLORS = {
  charcoal: '#20242B',
  amber: '#7A3E12',
  cerulean: '#2368A2',
  emerald: '#1E7E48',
  plum: '#6B348A',
  sunset: '#C95A18',
};

export const CAMPUS_PRESETS = [
  {
    id: 'hallway_regular',
    label: 'Hallway Regular',
    config: {
      name: 'MARCO SANTOS',
      gradeSection: 'GRADE 11 - STEM',
      dialogue: '"Meet me by the wooden bench after bell-I saved the last iced milk tea!"',
      skinTone: 'golden_honey',
      skin: '#E6A87C',
      eyeShape: 'bright_round',
      irisColor: 'amber',
      eyebrows: 'natural',
      mouth: 'cheerful_smile',
      cheekDetail: 'soft_blush',
      hairStyle: 'messy',
      hairColor: '#24272E',
      outfit: 'lanyard_polo',
      outfitColor: '#3B78C4',
      accessory: 'iced_drink',
      sceneBg: 'hallway',
      locationLabel: '2F WEST CORRIDOR',
    },
  },
  {
    id: 'class_president',
    label: 'Class President',
    config: {
      name: 'CLAIRE REYES',
      gradeSection: 'GRADE 12 - HUMSS',
      dialogue: '"Check the evacuation map before dismissal—keep the stairwell clear!"',
      skinTone: 'sunlit_peach',
      skin: '#F4BC94',
      eyeShape: 'cool_sharp',
      irisColor: 'cerulean',
      eyebrows: 'angled',
      mouth: 'calm_line',
      cheekDetail: 'clean',
      hairStyle: 'bob',
      hairColor: '#3A241B',
      outfit: 'polo_tie',
      outfitColor: '#275E9E',
      accessory: 'id_lanyard',
      sceneBg: 'hallway',
      locationLabel: '2F WEST CORRIDOR',
    },
  },
  {
    id: 'after_school',
    label: 'After-School Gamer',
    config: {
      name: 'LEO MENDOZA',
      gradeSection: 'GRADE 11 - ICT',
      dialogue: '"One more drill run and then we hit the courtyard before curfew."',
      skinTone: 'warm_morena',
      skin: '#C68256',
      eyeShape: 'happy_arc',
      irisColor: 'emerald',
      eyebrows: 'bold',
      mouth: 'playful_3',
      cheekDetail: 'freckles',
      hairStyle: 'spiky',
      hairColor: '#1B1D24',
      outfit: 'cardigan',
      outfitColor: '#D96B27',
      accessory: 'headphones',
      sceneBg: 'courtyard',
      locationLabel: 'MAIN COURTYARD',
    },
  },
  {
    id: 'art_club_ace',
    label: 'Art Club Ace',
    config: {
      name: 'MIA VILLANUEVA',
      gradeSection: 'GRADE 12 - ARTS',
      dialogue: '"I sketched the alternate exit route in my notebook just in case!"',
      skinTone: 'fair_warm',
      skin: '#F7CBAF',
      eyeShape: 'gentle_droop',
      irisColor: 'plum',
      eyebrows: 'soft_tilt',
      mouth: 'excited_grin',
      cheekDetail: 'nose_bandage',
      hairStyle: 'ponytail',
      hairColor: '#5B3423',
      outfit: 'vest',
      outfitColor: '#2E856E',
      accessory: 'glasses',
      sceneBg: 'hallway',
      locationLabel: '2F WEST CORRIDOR',
    },
  },
];

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function getSkin(config) {
  if (config.skinTone && SKIN_PALETTES[config.skinTone]) {
    return SKIN_PALETTES[config.skinTone];
  }
  const base = config.skin || '#E6A87C';
  return { base, shade: '#B57752', outline: '#321B12' };
}

export function drawHallwayScene(ctx) {
  // Sky & tropical foliage beyond corridor
  px(ctx, 0, 0, 160, 108, '#7DC5F8');
  px(ctx, 42, 42, 74, 52, '#5BA858');
  px(ctx, 50, 34, 58, 22, '#74BE6A');
  px(ctx, 118, 52, 42, 46, '#4E944C');

  // Ceiling & upper beam
  px(ctx, 0, 0, 160, 16, '#5B7C99');
  px(ctx, 0, 16, 160, 4, '#425E78');

  // Left wall (upper cream-blue & lower school blue)
  ctx.fillStyle = '#B8DEF7';
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.lineTo(44, 30);
  ctx.lineTo(44, 74);
  ctx.lineTo(0, 88);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#3D82BE';
  ctx.beginPath();
  ctx.moveTo(0, 88);
  ctx.lineTo(44, 74);
  ctx.lineTo(44, 102);
  ctx.lineTo(0, 146);
  ctx.closePath();
  ctx.fill();

  // Louver window on left wall
  px(ctx, 5, 25, 25, 38, '#2D4860');
  for (let y = 27; y < 61; y += 4) {
    px(ctx, 7, y, 21, 2, '#D7EEFC');
  }

  // Corridor balcony railing & vertical balusters
  px(ctx, 42, 82, 76, 3, '#E8F3FC');
  px(ctx, 42, 95, 76, 2, '#B6CDE0');
  for (let x = 44; x < 116; x += 5) {
    px(ctx, x, 85, 2, 12, '#DCEAF6');
  }

  // Right pillars & wooden corridor bench
  px(ctx, 114, 18, 12, 86, '#75B4E6');
  px(ctx, 114, 74, 12, 30, '#2F6DA3');
  px(ctx, 132, 12, 16, 104, '#8AC2EB');
  px(ctx, 132, 76, 16, 40, '#3D82BE');

  px(ctx, 122, 110, 38, 5, '#9A613E');
  px(ctx, 122, 121, 38, 5, '#78482B');
  px(ctx, 126, 126, 4, 22, '#54301B');
  px(ctx, 152, 126, 4, 22, '#54301B');

  // Terracotta tiled floor + central runner highlight
  px(ctx, 0, 102, 160, 98, '#9B5042');
  px(ctx, 54, 102, 52, 98, '#B86757');
  for (let y = 108; y < 200; y += 11) {
    px(ctx, 0, y, 160, 1, '#75372C');
  }
  for (let x = 18; x < 154; x += 22) {
    px(ctx, x, 102, 1, 100, '#75372C');
  }
}

export function renderCharacterCanvas(canvas, config, options = {}) {
  if (!canvas) return;
  const {
    direction = 0, // 0 = front, 1 = right/side, 2 = back
    showDialogue = true,
    showHudTags = true,
    wavePhase = 0, // 0 = idle, >0 = waving arm
    backgroundImage = null,
  } = options;

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const cfg = { ...DEFAULT_CHARACTER, ...(config || {}) };
  const skin = getSkin(cfg);
  const iris = IRIS_COLORS[cfg.irisColor] || IRIS_COLORS.amber;

  if (backgroundImage) {
    ctx.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height);
  } else if (cfg.sceneBg === 'hallway') {
    drawHallwayScene(ctx);
  } else if (cfg.sceneBg === 'courtyard') {
    px(ctx, 0, 0, 160, 118, '#7DC5F8');
    px(ctx, 0, 118, 160, 82, '#5E9C50');
    px(ctx, 0, 116, 160, 4, '#477D3B');
  }

  // Top corridor HUD tags (LOC & FRONT)
  if (showHudTags && cfg.sceneBg !== 'none') {
    const locText = `LOC: ${(cfg.locationLabel || '2F WEST CORRIDOR').toUpperCase()}`;
    px(ctx, 6, 6, Math.min(92, locText.length * 4 + 8), 11, '#121821');
    ctx.strokeStyle = '#68A8DC';
    ctx.lineWidth = 1;
    ctx.strokeRect(6.5, 6.5, Math.min(91, locText.length * 4 + 7), 10);
    ctx.fillStyle = '#9ED4FF';
    ctx.font = 'bold 6px monospace';
    ctx.fillText(locText.slice(0, 21), 10, 13.5);

    const dirLabel = direction === 2 ? 'BACK' : direction === 1 ? 'SIDE' : 'FRONT';
    px(ctx, 128, 6, 26, 11, '#7A3E12');
    ctx.strokeStyle = '#F2994A';
    ctx.strokeRect(128.5, 6.5, 25, 10);
    ctx.fillStyle = '#FFF3E0';
    ctx.font = 'bold 6px monospace';
    ctx.fillText(dirLabel, 132, 13.5);
  }

  const cx = 80;
  const cy = 78;

  // Ground shadow
  px(ctx, cx - 15, cy + 68, 30, 5, 'rgba(26, 10, 8, 0.48)');

  // Back hair layers
  if (cfg.hairStyle === 'ponytail') {
    px(ctx, cx + 8, cy + 4, 8, 20, skin.outline);
    px(ctx, cx + 9, cy + 5, 6, 18, cfg.hairColor);
  }
  if (cfg.hairStyle === 'bob') {
    px(ctx, cx - 15, cy + 3, 30, 24, skin.outline);
    px(ctx, cx - 14, cy + 4, 28, 22, cfg.hairColor);
  }

  // Legs & school trousers/shoes
  px(ctx, cx - 10, cy + 45, 8, 19, '#1A222D');
  px(ctx, cx + 2, cy + 45, 8, 19, '#1A222D');
  px(ctx, cx - 9, cy + 46, 6, 17, '#2A384A');
  px(ctx, cx + 3, cy + 46, 6, 17, '#2A384A');
  px(ctx, cx - 11, cy + 64, 9, 5, '#14171C');
  px(ctx, cx + 2, cy + 64, 9, 5, '#14171C');

  // Torso / Uniform with outline
  const torsoBase = cfg.outfit === 'pe' ? cfg.outfitColor || '#3B78C4' : '#F4F7FA';
  px(ctx, cx - 13, cy + 23, 26, 24, skin.outline);
  px(ctx, cx - 12, cy + 24, 24, 22, torsoBase);
  px(ctx, cx + 7, cy + 24, 5, 22, cfg.outfit === 'pe' ? '#275691' : '#DCE4EE');

  if (cfg.outfit === 'polo_tie') {
    px(ctx, cx - 2, cy + 26, 4, 14, cfg.outfitColor || '#3B78C4');
    px(ctx, cx - 6, cy + 24, 12, 3, '#DCE6F0');
  } else if (cfg.outfit === 'vest') {
    px(ctx, cx - 11, cy + 24, 22, 21, cfg.outfitColor || '#3B78C4');
    px(ctx, cx - 4, cy + 24, 8, 10, '#F4F7FA');
  } else if (cfg.outfit === 'cardigan') {
    px(ctx, cx - 12, cy + 24, 24, 22, cfg.outfitColor || '#3B78C4');
    px(ctx, cx - 4, cy + 24, 8, 22, '#F4F7FA');
  } else if (cfg.outfit === 'lanyard_polo') {
    // School lanyard & badge over polo
    px(ctx, cx - 7, cy + 24, 2, 12, cfg.outfitColor || '#3B78C4');
    px(ctx, cx + 5, cy + 24, 2, 12, cfg.outfitColor || '#3B78C4');
    px(ctx, cx - 2, cy + 35, 4, 2, cfg.outfitColor || '#3B78C4');
    px(ctx, cx - 3, cy + 37, 6, 6, '#FFFFFF');
    px(ctx, cx - 2, cy + 38, 4, 2, '#6BA8E5');
  }

  // Left arm (supports wave animation!)
  const waveOffset = wavePhase > 0 ? Math.round(Math.sin(wavePhase * Math.PI * 2) * 5) : 0;
  if (wavePhase > 0) {
    px(ctx, cx - 18, cy + 12 + waveOffset, 6, 15, skin.outline);
    px(ctx, cx - 17, cy + 13 + waveOffset, 4, 13, skin.base);
  } else {
    px(ctx, cx - 17, cy + 24, 5, 19, skin.outline);
    px(ctx, cx - 16, cy + 25, 3, 17, skin.base);
  }

  // Right arm (holds iced milk tea when accessory === 'iced_drink')
  px(ctx, cx + 12, cy + 24, 5, 19, skin.outline);
  px(ctx, cx + 13, cy + 25, 3, 17, skin.shade);

  if (cfg.accessory === 'iced_drink' && direction !== 2) {
    px(ctx, cx + 13, cy + 34, 8, 10, '#1B222C');
    px(ctx, cx + 14, cy + 35, 6, 8, '#D7B48A');
    px(ctx, cx + 14, cy + 35, 6, 3, '#F5EBDC');
    px(ctx, cx + 16, cy + 31, 2, 4, '#E87424');
  } else if (cfg.accessory === 'id_lanyard' && cfg.outfit !== 'lanyard_polo') {
    px(ctx, cx - 1, cy + 25, 2, 10, '#E87424');
    px(ctx, cx - 3, cy + 35, 6, 6, '#FFFFFF');
  }

  // Head with crisp dark pixel outline & right-side cheek shade
  px(ctx, cx - 13, cy - 1, 26, 25, skin.outline);
  px(ctx, cx - 12, cy, 24, 23, skin.base);
  px(ctx, cx + 8, cy, 4, 23, skin.shade);

  // Face features (eyes, eyebrows, cheeks, mouth)
  if (direction !== 2) {
    const ox = direction === 1 ? 3 : 0;

    // Eyebrows
    if (cfg.eyebrows === 'bold') {
      px(ctx, cx - 9 + ox, cy + 8, 5, 2, cfg.hairColor);
      px(ctx, cx + 4 + ox, cy + 8, 5, 2, cfg.hairColor);
    } else if (cfg.eyebrows === 'angled') {
      px(ctx, cx - 9 + ox, cy + 8, 5, 1, cfg.hairColor);
      px(ctx, cx - 5 + ox, cy + 9, 2, 1, cfg.hairColor);
      px(ctx, cx + 4 + ox, cy + 9, 2, 1, cfg.hairColor);
      px(ctx, cx + 5 + ox, cy + 8, 5, 1, cfg.hairColor);
    } else if (cfg.eyebrows === 'soft_tilt') {
      px(ctx, cx - 8 + ox, cy + 9, 4, 1, cfg.hairColor);
      px(ctx, cx + 4 + ox, cy + 9, 4, 1, cfg.hairColor);
    } else {
      px(ctx, cx - 8 + ox, cy + 9, 4, 1, cfg.hairColor);
      px(ctx, cx + 4 + ox, cy + 9, 4, 1, cfg.hairColor);
    }

    // Eyes
    if (cfg.eyeShape === 'happy_arc') {
      px(ctx, cx - 8 + ox, cy + 13, 4, 2, iris);
      px(ctx, cx + 4 + ox, cy + 13, 4, 2, iris);
    } else if (cfg.eyeShape === 'gentle_droop') {
      px(ctx, cx - 8 + ox, cy + 12, 4, 3, '#FFFFFF');
      px(ctx, cx - 7 + ox, cy + 13, 2, 2, iris);
      px(ctx, cx + 4 + ox, cy + 12, 4, 3, '#FFFFFF');
      px(ctx, cx + 5 + ox, cy + 13, 2, 2, iris);
    } else if (cfg.eyeShape === 'cool_sharp') {
      px(ctx, cx - 8 + ox, cy + 12, 5, 2, iris);
      px(ctx, cx + 3 + ox, cy + 12, 5, 2, iris);
      px(ctx, cx - 7 + ox, cy + 12, 1, 1, '#FFFFFF');
      px(ctx, cx + 4 + ox, cy + 12, 1, 1, '#FFFFFF');
    } else {
      // bright_round
      px(ctx, cx - 8 + ox, cy + 11, 4, 4, '#FFFFFF');
      px(ctx, cx - 7 + ox, cy + 11, 3, 3, iris);
      px(ctx, cx - 7 + ox, cy + 11, 1, 1, '#FFFFFF');
      px(ctx, cx + 4 + ox, cy + 11, 4, 4, '#FFFFFF');
      px(ctx, cx + 5 + ox, cy + 11, 3, 3, iris);
      px(ctx, cx + 5 + ox, cy + 11, 1, 1, '#FFFFFF');
    }

    // Cheek details
    if (cfg.cheekDetail === 'soft_blush') {
      px(ctx, cx - 10 + ox, cy + 15, 3, 2, 'rgba(224, 98, 98, 0.55)');
      px(ctx, cx + 7 + ox, cy + 15, 3, 2, 'rgba(224, 98, 98, 0.55)');
    } else if (cfg.cheekDetail === 'freckles') {
      px(ctx, cx - 9 + ox, cy + 15, 1, 1, skin.outline);
      px(ctx, cx - 7 + ox, cy + 16, 1, 1, skin.outline);
      px(ctx, cx + 6 + ox, cy + 15, 1, 1, skin.outline);
      px(ctx, cx + 8 + ox, cy + 16, 1, 1, skin.outline);
    } else if (cfg.cheekDetail === 'nose_bandage') {
      px(ctx, cx - 2 + ox, cy + 14, 5, 2, '#F3D5B5');
      px(ctx, cx + ox, cy + 14, 1, 2, '#D49A6A');
    }

    // Mouth / Expression
    if (cfg.mouth === 'calm_line') {
      px(ctx, cx - 2 + ox, cy + 18, 5, 1, skin.outline);
    } else if (cfg.mouth === 'playful_3') {
      px(ctx, cx - 3 + ox, cy + 17, 3, 2, skin.outline);
      px(ctx, cx + ox, cy + 17, 3, 2, skin.outline);
    } else if (cfg.mouth === 'excited_grin') {
      px(ctx, cx - 3 + ox, cy + 17, 7, 3, skin.outline);
      px(ctx, cx - 2 + ox, cy + 18, 5, 1, '#FFFFFF');
    } else {
      // cheerful_smile
      px(ctx, cx - 2 + ox, cy + 18, 5, 1, skin.outline);
      px(ctx, cx - 3 + ox, cy + 17, 1, 1, skin.outline);
      px(ctx, cx + 2 + ox, cy + 17, 1, 1, skin.outline);
    }

    // Glasses accessory
    if (cfg.accessory === 'glasses') {
      ctx.strokeStyle = '#181C20';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - 9.5 + ox, cy + 10.5, 7, 5);
      ctx.strokeRect(cx + 2.5 + ox, cy + 10.5, 7, 5);
      px(ctx, cx - 2 + ox, cy + 12, 4, 1, '#181C20');
    }
  }

  // Hair cap, bangs & back view
  px(ctx, cx - 14, cy - 4, 28, 9, skin.outline);
  px(ctx, cx - 13, cy - 3, 26, 7, cfg.hairColor);

  if (direction === 2) {
    px(ctx, cx - 14, cy + 3, 28, 21, skin.outline);
    px(ctx, cx - 13, cy + 4, 26, 19, cfg.hairColor);
  } else if (cfg.hairStyle === 'messy') {
    px(ctx, cx - 11, cy + 4, 5, 3, cfg.hairColor);
    px(ctx, cx - 3, cy + 4, 5, 4, cfg.hairColor);
    px(ctx, cx + 6, cy + 4, 4, 2, cfg.hairColor);
  } else if (cfg.hairStyle === 'spiky') {
    px(ctx, cx - 11, cy - 7, 4, 4, skin.outline);
    px(ctx, cx - 10, cy - 6, 3, 3, cfg.hairColor);
    px(ctx, cx - 2, cy - 8, 5, 5, skin.outline);
    px(ctx, cx - 1, cy - 7, 3, 4, cfg.hairColor);
    px(ctx, cx + 6, cy - 7, 4, 4, skin.outline);
    px(ctx, cx + 7, cy - 6, 3, 3, cfg.hairColor);
  }

  if (cfg.accessory === 'headphones') {
    px(ctx, cx - 16, cy + 6, 4, 9, '#1A2028');
    px(ctx, cx - 15, cy + 7, 2, 7, '#E87424');
    px(ctx, cx + 12, cy + 6, 4, 9, '#1A2028');
    px(ctx, cx + 13, cy + 7, 2, 7, '#E87424');
    px(ctx, cx - 13, cy - 5, 26, 2, '#2C3540');
  }

  // Retro RPG dialogue box at bottom of 160x200 canvas
  if (showDialogue && cfg.dialogue) {
    px(ctx, 6, 152, 148, 42, 'rgba(13, 19, 28, 0.94)');
    ctx.strokeStyle = '#68A8DC';
    ctx.lineWidth = 1;
    ctx.strokeRect(6.5, 152.5, 147, 41);

    const badgeName = (cfg.name || 'STUDENT').toUpperCase().slice(0, 14);
    px(ctx, 10, 155, badgeName.length * 4 + 6, 9, '#1B3A57');
    ctx.fillStyle = '#F2994A';
    ctx.font = 'bold 6px monospace';
    ctx.fillText(badgeName, 13, 161.5);

    if (cfg.gradeSection) {
      const secText = cfg.gradeSection.toUpperCase().slice(0, 16);
      const secX = 10 + badgeName.length * 4 + 9;
      if (secX + secText.length * 3.8 < 150) {
        px(ctx, secX, 155, secText.length * 3.8 + 4, 9, '#2A4E6E');
        ctx.fillStyle = '#CBE6F7';
        ctx.font = 'bold 5px monospace';
        ctx.fillText(secText, secX + 2, 161.2);
      }
    }

    ctx.fillStyle = '#F4F7FA';
    ctx.font = '6px monospace';
    const cleanQuote = cfg.dialogue.trim();
    ctx.fillText(cleanQuote.slice(0, 34), 10, 173);
    if (cleanQuote.length > 34) {
      ctx.fillText(cleanQuote.slice(34, 68), 10, 181);
    }
    if (cleanQuote.length > 68) {
      ctx.fillText(cleanQuote.slice(68, 100), 10, 189);
    }
  }
}

export function renderAvatarPortrait(canvas, config) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const temp = document.createElement('canvas');
  temp.width = 160;
  temp.height = 200;
  renderCharacterCanvas(
    temp,
    { ...(config || {}), sceneBg: 'none' },
    { direction: 0, showDialogue: false, showHudTags: false, wavePhase: 0 }
  );

  ctx.drawImage(temp, 56, 70, 48, 56, 0, 0, canvas.width, canvas.height);
}