// Crisp procedural pixel-art sprite renderer on HTML5 Canvas
// Every sprite is drawn on an integer pixel grid for authentic pixel-art charm.

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

const characterLooks = {
  TOMAS: { gender: 'boy', hairStyle: 'spikes', cloak: '#ae3e32', hair: '#592d26', scarf: '#e69956', badge: true },
  MARA: { gender: 'girl', hairStyle: 'braid', cloak: '#0f766e', hair: '#592d26', scarf: '#b9e6cc' },
  IVA: { gender: 'girl', hairStyle: 'bun', cloak: '#456c83', hair: '#a5b0b7', scarf: '#ebad63' },
  ADA: { gender: 'girl', hairStyle: 'spikes', accessory: 'band', cloak: '#924e3e', hair: '#25232d', scarf: '#eb9b6b' },
  NELL: { gender: 'girl', hairStyle: 'crop', cloak: '#624870', hair: '#492b2d', scarf: '#d5b4eb' },
  MARROW: { hairStyle: 'swept', accessory: 'patch', cloak: '#7c2d12', hair: '#c5cbd7', skin: '#d99b72', scarf: '#d79d54' },
  'DIRECTOR VANE': { hairStyle: 'crop', cloak: '#4c506f', hair: '#c4c7dc', armorColor: '#b8bedb', scarf: '#de86a0' },
  'GRAND MARSHAL': { hairStyle: 'shaved', cloak: '#332b40', armorColor: '#bec4dc', scarf: '#bf4c58', badge: true },
  'DR. SEN': { hairStyle: 'bun', cloak: '#57767c', hair: '#283344', skin: '#b77d59', scarf: '#cbe8be' },
};

export function characterLook(name, appearance) {
  const recognizable = characterLooks[name.replace(/^THE /, '').split(' · ')[0]];
  if (!appearance && !recognizable) return null;
  return { scarf: '#9b9fb5', ...recognizable, ...appearance };
}

const hairstyleLayers = {
  ponytail: {
    rear: [
      [-5.1, -10, 3.4, 2.1, 'edge'], [-5, -9.7, 3.2, 1.6], [-7.1, -9.2, 2.8, 4.2, 'edge'],
      [-7, -9, 2.4, 3.8], [-7.7, -7.8, 1.2, 3.5], [-8.1, -5.6, 1.8, 2.1],
      [-6.8, -8.8, 0.63, 2.5, 'light'], [-7.6, -6.4, 0.55, 1.75, 'light'],
      [-4.85, -9.48, 0.81, 1.43, 'tie'],
    ],
    front: [
      [-3.4, -9.5, 6.1, 1.35], [-3.9, -8.54, 7.14, 1.78], [-3.75, -7.34, 1.41, 2.48],
      [-0.48, -7.21, 1.36, 0.69],
      [-2.7, -8.99, 4.88, 0.58, 'light'], [1.97, -7.71, 0.87, 0.62],
    ],
  },
  twinBuns: {
    rear: [
      [-5.5, -11.2, 3.76, 3.1, 'edge'], [-5.11, -11.8, 3, 2.88],
      [1.48, -11.16, 3.85, 3.15, 'edge'], [1.82, -11.76, 3, 2.98],
      [-4.98, -11.51, 1.95, 0.65, 'light'], [2.04, -11.47, 1.98, 0.65, 'light'],
      [-3.45, -9.53, 1.34, 0.86, 'tie'], [2.13, -9.53, 1.26, 0.86, 'tie'],
    ],
    front: [
      [-3.48, -9.17, 6.48, 1.55], [-3.9, -8.1, 7.33, 1.32], [-3.63, -7.37, 1.15, 2.18],
      [-0.42, -7.14, 1.38, 0.64],
      [-2.8, -8.65, 2.43, 0.55, 'light'], [0.33, -8.65, 2.2, 0.55, 'light'],
    ],
  },
  waves: {
    rear: [
      [-5.05, -8.2, 9.66, 10.3, 'edge'], [-4.8, -8.49, 9.03, 8.61],
      [-5.65, -6.12, 2.02, 3.24], [3.45, -5.82, 1.59, 3.27],
      [-5.6, -2.28, 2.6, 3.61], [3.14, -2.35, 2.1, 3.67],
      [-4.98, 1, 2.13, 0.97], [3.57, 1.17, 1.21, 0.81],
      [-5.29, -2.16, 0.64, 2.41, 'light'], [4.18, -2.28, 0.56, 2.3, 'light'],
    ],
    front: [
      [-3.78, -9.37, 6.69, 1.48], [-4.33, -8.47, 7.99, 1.54], [-4.4, -7.65, 1.96, 3.97],
      [-0.26, -7.29, 1.07, 0.71],
      [-4.04, -4.07, 1.14, 1.19], [2.92, -7.57, 1.03, 1.47],
      [-3.82, -7.51, 0.48, 2.99, 'light'], [-2.46, -8.92, 4.2, 0.57, 'light'],
    ],
  },
  sideBob: {
    rear: [
      [-4.68, -8.33, 8.54, 6.21, 'edge'], [-4.44, -8.5, 8.01, 5.92],
    ],
    front: [
      [-3.76, -9.31, 6.56, 1.2], [-4.39, -8.61, 7.89, 1.36], [-4.46, -7.71, 2.1, 4.56],
      [-3.97, -3.85, 1.75, 1.38], [-2.89, -8.24, 2.5, 1.52], [0, -8.1, 2.95, 1.27],
      [-0.58, -7.15, 1.19, 0.63],
      [-3.71, -6.95, 0.58, 2.89, 'light'], [-2.94, -8.96, 4.06, 0.48, 'light'],
      [-3.84, -5.67, 1.1, 0.53, 'tie'],
    ],
  },
  doubleBraids: {
    rear: [
      [-4.06, -8.8, 7.85, 3.04],
    ],
    front: [
      [-3.26, -9.15, 5.82, 1.05], [-4.08, -8.49, 7.57, 1.65], [-3.96, -7.48, 1.5, 2.24],
      [-0.46, -7.14, 1.25, 0.63],
      [-2.61, -8.69, 2.05, 0.55, 'light'], [0.23, -8.62, 2.21, 0.53, 'light'],
      [-5.25, -4.85, 2.28, 1.67, 'edge'], [-5.14, -4.67, 1.96, 1.53],
      [-4.93, -3.34, 1.89, 1.51], [-5.05, -2.07, 1.77, 1.44], [-4.81, -0.94, 1.54, 1.81],
      [-4.87, 0.54, 1.73, 0.62, 'tie'], [-4.66, 1.06, 1.36, 1.03],
      [3.1, -5.06, 1.74, 1.62], [3.25, -3.74, 1.75, 1.58], [3.04, -2.46, 1.74, 1.46],
      [3.14, -1.25, 1.46, 1.67], [3.06, 0.12, 1.63, 0.62, 'tie'], [3.29, 0.63, 1.16, 1.01],
      [-4.96, -4.27, 0.55, 2.09, 'light'], [4.16, -3.41, 0.53, 2.02, 'light'],
    ],
  },
};

function drawHairLayer(pixel, shapes, hair, scarf, sway = 0) {
  const shades = { base: hair, light: '#ffead64d', edge: '#100a1b80', tie: scarf };
  for (const [x, y, width, height, shade = 'base'] of shapes) {
    pixel(x + sway, y, width, height, shades[shade]);
  }
}

function drawFace(pixel, skin, hair, gender, expression, blink, accessory) {
  const girl = gender === 'girl';
  const left = girl ? -3 : -3.5;
  const right = 3.5;
  const width = right - left;
  const outline = '#282033';
  const lip = '#703a48';
  const eyes = '#302335';
  pixel(left + 0.5, -8.5, width - 1, 0.75, outline);
  pixel(left - 0.5, -7.75, width + 1, 4.5, outline);
  pixel(left, -7.75, width, 4.75, skin);
  pixel(left, -6, 0.9, 3, '#652f3d4a');
  pixel(left + 0.8, -3.5, width - 1.2, 1.55, skin);
  pixel(left + 1.35, -2.35, width - 2.25, 0.65, '#652f3d69');
  pixel(right - 0.55, -6.25, 1.2, 1.4, skin);
  pixel(right - 0.15, -5.85, 0.5, 0.6, '#652f3d53');
  pixel(left + 1, -7.4, width - 2, 0.65, '#fff5e53e');
  pixel(0.82, -4.55, 0.53, 0.73, '#9a4e425c');
  pixel(1.36, -4.0, 0.47, 0.48, '#fff5da75');
  if (girl) {
    for (const x of [-2.18, 2.08]) {
      pixel(x, -3.97, 1.34, 0.86, '#dc657cc9');
      pixel(x + 0.22, -4.13, 0.88, 0.44, '#ec8b9cbf');
    }
  } else {
    pixel(-1.85, -3.95, 0.62, 0.5, '#c65f613d');
    pixel(2.6, -4.1, 0.61, 0.48, '#c65f613d');
  }

  const eyeY = -5.18;
  const browY = -6.63;
  const eyeRadius = girl ? 0.89 : 0.86;
  for (const [index, x] of [-1.03, 1.67].entries()) {
    const side = index === 0 ? 1 : -1;
    if (expression === 'worry') {
      pixel(x + side * 0.29 - 0.42, browY - 0.35, 0.83, 0.41, hair);
      pixel(x - side * 0.32 - 0.33, browY - 0.03, 0.66, 0.41, hair);
    } else if (expression === 'focus' || expression === 'wince') {
      pixel(x - side * 0.29 - 0.38, browY, 0.76, 0.43, eyes);
      pixel(x + side * 0.28 - 0.32, browY + 0.29, 0.64, 0.42, eyes);
    } else if (expression !== 'smile') {
      pixel(x - 0.5, browY - (expression === 'surprise' ? 0.38 : 0), 1, 0.39, hair);
    }

    const closed = blink || expression === 'wince';
    if (expression === 'smile') {
      pixel(x - 0.77, eyeY, 0.52, 0.49, eyes);
      pixel(x - 0.32, eyeY - 0.36, 0.69, 0.47, eyes);
      pixel(x + 0.3, eyeY, 0.51, 0.49, eyes);
    } else if (closed) {
      pixel(x - 0.66, eyeY + 0.17, 1.33, 0.43, eyes);
    } else {
      // Overlap two bands to round the corners on the pixel grid.
      const radiusY = expression === 'surprise' ? 1.07 : expression === 'focus' ? 0.67 : 0.9;
      pixel(x - eyeRadius * 0.59, eyeY - radiusY, eyeRadius * 1.18, radiusY * 2, eyes);
      pixel(x - eyeRadius, eyeY - radiusY * 0.62, eyeRadius * 2, radiusY * 1.24, eyes);
      pixel(x - 0.16, eyeY + radiusY * 0.42, 0.67, 0.34, '#705064');
      pixel(x - 0.46, eyeY - radiusY * 0.55, 0.42, 0.41, '#fff4db');
    }
    if (girl && !(accessory === 'patch' && index === 1)) {
      const lashY = eyeY + (closed ? 0.18 : expression === 'smile' ? -0.05 : -0.49);
      const corner = x - side * 0.68;
      const tip = corner - side * 0.45;
      pixel(Math.min(corner, tip) - 0.23, lashY, 0.94, 0.49, eyes);
      pixel(tip - 0.24, lashY - 0.44, 0.48, 0.55, eyes);
    }
  }

  if (expression === 'smile') {
    pixel(0.05, -3.6, 2, 0.59, lip);
    pixel(0.52, -3.1, 1.15, 0.54, lip);
    pixel(0.61, -3.56, 0.95, 0.37, '#fff2dc');
  } else if (expression === 'surprise' || expression === 'talk') {
    pixel(0.48, -3.77, 1.31, expression === 'surprise' ? 1.1 : 0.82, lip);
    pixel(0.84, -3.35, 0.58, 0.43, '#ea987d');
  } else if (expression === 'worry' || expression === 'wince') {
    pixel(0.47, -3.67, 1.16, 0.59, lip);
    pixel(0.05, -3.27, 0.52, 0.53, lip);
    pixel(1.59, -3.27, 0.54, 0.53, lip);
  } else {
    pixel(0.52, -3.36, 1.41, 0.51, lip);
  }
}

export function drawPlayerSprite(ctx, cx, cy, scale, opts) {
  const {
    cloak = '#3b82f6',
    hair = '#27272a',
    hairStyle = 'crop',
    accessory = 'none',
    scarf = '#e2e8f0',
    skin = '#f3c6a5',
    gender = 'boy',
    expression = 'idle',
    powers,
    hooded = false,
    scarfTail = true,
    badge = false,
    shadow = true,
    facing = 1, // 1 right, -1 left
    walkPhase = 0,
    attacking = 0,
    time = 0, dashing = false, weaponAngle = 0,
    weaponColor = '#cbd5e1',
    weaponType = 'cleaver',
    hurtFlash = false,
    dashGhost = false,
  } = opts;

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  if (dashGhost) ctx.globalAlpha = dashGhost === true ? 0.45 : dashGhost;

  // Ground shadow
  if (shadow) {
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(0, 7 * scale, 5.5 * scale, 2.2 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.scale(facing, 1);

  const bob = walkPhase > 0 ? Math.sin(walkPhase*10)*.72 : Math.sin(time*3)*.3;
  const breeze = Math.sin(time*5+walkPhase*4)*.48;
  if (dashing) ctx.rotate(.24);
  else if (attacking) ctx.translate(scale*1.05*Math.sin(attacking*Math.PI),0);
  const legL = Math.sin(walkPhase * 10) * 1.4;
  const legR = -legL;

  const s = scale;
  const cCloak = hurtFlash ? '#f0bfa8' : cloak;
  const cDark = '#111827';
  const cSkin = skin;
  const cHair = hair;
  const detail = (x, y, w, h, color) =>
    px(ctx, x * s, (y + bob) * s, w * s, h * s, color);

  const layeredHair = hooded ? null : hairstyleLayers[hairStyle];
  if (layeredHair) drawHairLayer(detail, layeredHair.rear, cHair, scarf, breeze * 0.86);

  // Boots / Legs
  for (const [x, stride] of [[-3.1, legL], [0.7, legR]]) {
    detail(x, 3.55 + stride, 2.13, 2.15, '#384354');
    detail(x - 0.16, 5.33 + stride, 2.35, 1.76, cDark);
    detail(x + 0.16, 5.53 + stride, 1.05, 0.57, '#6a6878');
    detail(x - 0.12, 6.78 + stride, 2.97, 0.71, '#202333');
  }

  // Flowing Cloak / Body
  detail(-4.75, -1.55, 9.5, 5.48, '#202031');
  detail(-3.72, -2.3, 7.47, 6.67, cCloak);
  detail(-4.35, -1.24, 1.28, 4.52, cCloak);
  detail(3.31, -1.22, 1.0, 3.64, cCloak);
  detail(-4.54, 2.2, 1.5, 2.83, cCloak);
  detail(-3.65, 4.05, 1.36, 1.27, cCloak);
  if (!hurtFlash) {
    detail(-4.28, -0.8, 1.15, 4.4, '#080c265c');
    detail(-2.93, -0.4, 0.63, 3.6, '#080c263e');
    detail(2.82, -1.19, 0.98, 2.5, '#fff9de42');
    detail(-2.8, 3.36, 5.6, 0.59, '#ffe3ae44');
    detail(-1.74, 3.95, 3.48, 0.52, '#10142e62');
    detail(3.42, 1.16, 1.01, 0.56, '#ead5b9');
    detail(3.56, 1.75, 0.96, 0.87, cSkin);
  }
  if(opts.armorColor&&!hurtFlash){
    for(const side of [-1,1]){
      px(ctx,(side*3-1.4)*s,(bob-1.6)*s,2.8*s,2.4*s,opts.armorColor);
      px(ctx,(side*3-1)*s,(bob-1.6)*s,2*s,.65*s,'#fff8da');
    }
    px(ctx,-1.6*s,(bob-.4)*s,3.2*s,2.4*s,opts.armorColor);
  }
  // Belt
  detail(-3.5, 2, 7, 1.04, '#202433');
  detail(0, 1.9, 1.54, 1.13, '#daa754');
  detail(0.46, 2.23, 0.61, 0.48, '#452b31');
  detail(-2.77, 2.65, 1.28, 1.21, '#76544a');
  if (badge) {
    detail(1.44, -0.62, 1.46, 1.15, '#d4e8f7');
    detail(1.77, 0.52, 0.79, 0.59, '#aabbcf');
  }

  // Head
  const blink = time > 0 && (time + 1.1) % 4.7 < 0.11;
  drawFace(detail, cSkin, cHair, gender, expression, blink && expression !== 'surprise', accessory);
  if (hairStyle === 'swept' && !hooded) {
    detail(-3.8, -8.68, 6.2, 1.83, cHair);
    detail(-0.52, -7.25, 1.36, 0.67, cHair);
    detail(-2.75, -9.42, 5.3, 1, cHair);
    detail(-1.15, -9.89, 3.52, 0.66, cHair);
    detail(-3.86, -7.34, 1.19, 3.22, '#8f95a9');
    detail(-3.72, -7.96, 2.26, 1.23, cHair);
    detail(-2.41, -8.8, 3.4, 0.55, '#ecedf2');
    detail(-1.33, -9.4, 3.03, 0.5, '#ecedf2');
    detail(1.81, -8.23, 1.07, 0.76, '#a4aabd');
  } else if (hairStyle !== 'shaved' && !hooded && !layeredHair) {
    detail(-3.35, -9.0, 6.03, 0.76, cHair);
    detail(-3.92, -8.28, 7.36, 1.64, cHair);
    detail(-0.63, -7.44, 1.22, 0.92, cHair);
    detail(-3.83, -6.85, 1.57, 3.22, cHair);
    detail(-2.84, -7.78, 1.47, 1.63, cHair);
    detail(0.63, -7.55, 2.53, 0.72, cHair);
    detail(-2.85, -8.55, 3.68, 0.54, '#ffead635');
    detail(-3.42, -7.43, 0.48, 1.17, '#ffead630');
  }
  if (hairStyle === 'spikes') {
    detail(-4, -10, 1.8, 3, cHair);
    detail(-1.5, -11, 1.8, 3, cHair);
    detail(1, -10, 1.5, 2, cHair);
    detail(2.5, -9, 1.5, 1, cHair);
  } else if (hairStyle === 'bun') {
    detail(-3, -9.5, 3, 1, scarf);
    detail(-3.5, -12, 4, 2.5, cHair);
    detail(-3, -12.5, 3, 1, cHair);
  }
  if (hooded) {
    detail(-3.48, -9.25, 6.8, 1.25, cCloak);
    detail(-4.05, -8.1, 8.15, 3.25, cCloak);
    detail(-3.65, -6.27, 7.35, 3.94, '#1f2438');
    detail(-2.8, -8.55, 5.35, 0.62, '#b6cae4');
    detail(-1.1, -5.5, 1.0, 0.59, '#ff7588');
    detail(1.95, -5.5, 1.0, 0.59, '#ff7588');
  }

  // Scarf / Collar
  detail(-3.72, -2.27, 7.48, 1.33, scarf);
  detail(-3.31, -1.52, 6.51, 0.5, '#20172c3d');
  detail(-2.87, -0.99, 1.54, 1.37, scarf);
  if (scarfTail) {
    detail(-5.5, -2, 2.2, 1.6, scarf);
    detail(-8, -1.3+breeze, 3.2, 1.7, scarf);
    detail(-9, -.65+2*breeze, 1.6, 1.6, scarf);
    detail(-7.73, -0.67 + breeze, 3.04, 0.46, '#21162f42');
    if (walkPhase || dashing) detail(-10.7,-1+2*breeze,2,1.5,scarf);
  }
  if (powers?.phantomDash) {
    const color = powers.voidPulse ? '#d3faff' : '#7ce5d9';
    detail(3.5, 1.62, 1.1, 0.49, color);
    detail(4.16, 1.86, 0.49, 0.77, color);
    if (powers.voidPulse) detail(3.11, -2.77, 0.83, 0.63, '#7ce5d9');
    if (powers.chronoShatter) {
      detail(3.47, -3.58, 0.48, 0.95, '#7ce5d9');
      detail(2.89, -3.5, 0.77, 0.36, '#a7eee3');
    }
  }
  if (layeredHair) drawHairLayer(detail, layeredHair.front, cHair, scarf);
  if (accessory === 'band') {
    detail(-3.6, -7.2, 7.2, 1.2, scarf);
    detail(-5, -6.7, 2, 1, scarf);
    detail(-6, -5.7, 2, 1, scarf);
  } else if (accessory === 'mask') {
    detail(-2, -4, 5.5, 1.8, '#111827');
    detail(0, -3.6, 3, 0.5, scarf);
  } else if (accessory === 'crown') {
    detail(-3.6, -7.5, 7.2, 1, '#fbbf24');
    detail(0, -8.5, 2, 2.5, '#fde68a');
    detail(0.5, -8, 1, 1.4, '#0891b2');
  } else if (accessory === 'patch') {
    // Keep the strap above the exposed eye and round off the leather patch.
    const strap = '#594454';
    detail(-3.02, -7.18, 1.61, 0.42, strap);
    detail(-1.53, -6.93, 1.19, 0.42, strap);
    detail(-0.43, -6.67, 1.06, 0.42, strap);
    detail(0.5, -6.42, 0.68, 0.47, strap);
    detail(2.46, -5.75, 0.84, 0.39, strap);
    detail(0.72, -5.96, 1.89, 1.69, '#292034');
    detail(1.03, -6.2, 1.29, 2.18, '#292034');
    detail(1.0, -5.85, 1.27, 0.37, '#6a5260');
    detail(1.15, -4.45, 1.06, 0.26, '#403344');
  }

  if (hairStyle === 'braid') {
    detail(-4.5, -7, 2, 2, cHair);
    for (let i = 0; i < 5; i++) {
      detail(-5.8 + (i % 2) * 0.85, -5.5 + i * 1.6, 2.4, 2, cHair);
      detail(-5.46 + (i % 2) * 0.85, -5.35 + i * 1.6, 0.68, 0.8, '#ffead635');
    }
    detail(-5.8, 2.8, 2.4, 0.9, '#fbbf24');
    detail(-6, 3.7, 2.6, 1.8, cHair);
  }

  // Equipped weapon in hand
  if (weaponType !== 'none') {
    ctx.save();
    ctx.translate(3.5 * s, (0.5 + bob) * s);
    const swingAngle = attacking > 0
      ? weaponAngle - 1.05 + (1 - attacking ** 3) * 2.1
      : -.35 + .07*Math.sin(time*3);
    ctx.rotate(swingAngle);
    if(weaponType==='longsword'){
      px(ctx,-s,-.5*s,3*s,s,'#8c5038');
      px(ctx,s,-2.4*s,s,4.8*s,'#eda743');
      px(ctx,2*s,-s,9*s,2*s,weaponColor);
      px(ctx,2*s,-s,8*s,.6*s,'#fff9e9');
      px(ctx,11*s,-.5*s,s,s,weaponColor);
    }else if (weaponType === 'daggers') {
      px(ctx, 0, -1 * s, 5 * s, 1.2 * s, weaponColor);
      px(ctx, -1 * s, -0.5 * s, 1.5 * s, 0.8 * s, '#78350f');
    } else if (weaponType === 'whip') {
      px(ctx, 0, -0.8 * s, 8 * s, 1 * s, weaponColor);
      px(ctx, 6 * s, -1.4 * s, 2.5 * s, 2 * s, '#fb923c');
    } else if (weaponType === 'halberd') {
      px(ctx, -2 * s, -0.6 * s, 11 * s, 1 * s, '#78350f');
      px(ctx, 7 * s, -3 * s, 3 * s, 4.5 * s, weaponColor);
    } else if (weaponType === 'staff') {
      px(ctx, -1 * s, -0.6 * s, 9 * s, 1 * s, '#4c1d95');
      px(ctx, 7.5 * s, -2 * s, 2.8 * s, 2.8 * s, weaponColor);
    } else if (weaponType === 'greatsword') {
      px(ctx, -1 * s, -1.6 * s, 11 * s, 2.6 * s, weaponColor);
      px(ctx, -1.5 * s, -2.5 * s, 1.5 * s, 4.5 * s, '#f59e0b');
    } else {
      // Cleaver
      px(ctx, 0, -1.4 * s, 6.5 * s, 2.2 * s, weaponColor);
      px(ctx, -1.2 * s, -0.6 * s, 1.8 * s, 1 * s, '#78350f');
    }
    ctx.restore();
  }

  ctx.restore();
}

export function drawEnemySprite(ctx, e, time, reducedEffects = false) {
  const s = e.isBoss ? 3.8 : e.elite ? 3.5 : 2.5;
  const bob = Math.sin(time * 6 + e.id) * 1.4;
  ctx.save();
  ctx.translate(Math.round(e.x), Math.round(e.y));

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(0, e.radius * 0.85, e.radius * 0.85, e.radius * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();

  const flash = !reducedEffects && e.criticalImpact && e.hurtTimer > 0.08;
  const chill = e.chillTimer > 0;

  ctx.save();
  const stride = Math.sin(time*(e.isBoss?5:9)+e.id);
  if (flash) ctx.rotate(0.075 * Math.sin(e.hurtTimer * 24));
  if (e.cast && !e.cast.resolved) {
    const power = 1 - e.cast.left/e.cast.delay;
    ctx.scale(1+power*.12,1-power*.08);
    ctx.strokeStyle=e.accent;
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.arc(0,-6,43+6*Math.sin(time*9),time*4,time*4+power*Math.PI*2);
    ctx.stroke();
  } else if (e.windup) {
    const tension = 1 - e.windup.left / e.windup.duration;
    ctx.scale(1 + tension * 0.14, 1 - tension * 0.11);
  } else if (!e.stunTimer) {
    ctx.rotate(stride*(e.ranged?.026:.063));
    ctx.translate(0,Math.abs(stride)*-2);
  }
  if (e.ranged && e.shootTimer < .52) {
    ctx.fillStyle='#ffcc7e';
    ctx.beginPath();ctx.arc(0,-e.radius-22,3+3*(1-e.shootTimer/.52),0,2*Math.PI);ctx.fill();
  }
  if (['runner', 'keeper', 'sentry'].includes(e.kind)) {
    const metal = flash ? '#ffffff' : chill ? '#bae6fd' : '#64748b';
    const glow = flash ? '#ffffff' : e.kind === 'keeper' ? '#fbbf24' : '#fb7185';
    const part = (x,y,w,h,color) => px(ctx, x*s, (y+bob)*s, w*s, h*s, color);
    if (e.kind === 'runner') {
      ctx.scale(e.vx < 0 ? -1 : 1, 1);
      part(-6,-3,10,5,metal);
      part(2,-6,4,6,metal);
      part(3,-4,4,1.5,glow);
      part(-8,-5,3,3,glow);
      for (const x of [-5,2]) part(x,2,2,3,metal);
    } else if (e.kind === 'sentry') {
      for (const x of [-8,3]) {
        part(x,-4,5,2,metal);
        part(x+1,-6,3,2,glow);
      }
      part(-3,-5,6,8,'#475569');
      part(-2,-3,4,4,glow);
      part(-1,3,2,3,metal);
    } else {
      part(-7,-7,14,13,metal);
      part(-6,-6,12,11,'#1e293b');
      part(-4,-4,8,2,glow);
      part(-2,-2,4,5,glow);
      for (const x of [-9,5]) part(x,-4,4,12,metal);
    }
  } else if (e.kind === 'skeleton') {
    const c = flash ? '#ffffff' : chill ? '#93c5fd' : '#e2e8f0';
    px(ctx, -3 * s, (-6 + bob) * s, 6 * s, 5 * s, c); // skull
    px(ctx, -2 * s, (-4 + bob) * s, 1.3 * s, 1.5 * s, '#0f172a');
    px(ctx, 0.7 * s, (-4 + bob) * s, 1.3 * s, 1.5 * s, '#0f172a');
    px(ctx, -2.5 * s, (-0.5 + bob) * s, 5 * s, 4.5 * s, flash ? '#fff' : '#94a3b8'); // ribs
    px(ctx, -2 * s, 4 * s, 1.4 * s, 2.5 * s, c);
    px(ctx, 0.8 * s, 4 * s, 1.4 * s, 2.5 * s, c);
  } else if (e.kind === 'spore') {
    const cCap = flash ? '#ffffff' : chill ? '#67e8f9' : '#c026d3';
    px(ctx, -5 * s, (-5 + bob) * s, 10 * s, 4.5 * s, cCap);
    px(ctx, -3 * s, (-4 + bob) * s, 1.5 * s, 1.5 * s, '#f5d0fe');
    px(ctx, 1.5 * s, (-3.5 + bob) * s, 1.5 * s, 1.5 * s, '#f5d0fe');
    px(ctx, -2.8 * s, (-0.5 + bob) * s, 5.6 * s, 5 * s, flash ? '#fff' : '#fde68a');
    px(ctx, -1.6 * s, (1 + bob) * s, 1 * s, 1.3 * s, '#1e1b4b');
    px(ctx, 0.8 * s, (1 + bob) * s, 1 * s, 1.3 * s, '#1e1b4b');
  } else if (e.kind === 'stalker') {
    const c = flash ? '#ffffff' : chill ? '#67e8f9' : '#10b981';
    px(ctx, -4 * s, (-5 + bob) * s, 8 * s, 8 * s, c);
    px(ctx, -2.5 * s, (-3 + bob) * s, 1.5 * s, 1.5 * s, '#fef08a');
    px(ctx, 1 * s, (-3 + bob) * s, 1.5 * s, 1.5 * s, '#fef08a');
    px(ctx, -5 * s, (1 + bob) * s, 2 * s, 4 * s, '#065f46');
    px(ctx, 3 * s, (1 + bob) * s, 2 * s, 4 * s, '#065f46');
  } else if (e.kind === 'spitter') {
    const c = flash ? '#ffffff' : chill ? '#67e8f9' : '#84cc16';
    px(ctx, -4.5 * s, (-4 + bob) * s, 9 * s, 7 * s, c);
    px(ctx, -2 * s, (-2 + bob) * s, 4 * s, 3 * s, '#365314');
    px(ctx, -1 * s, (-1 + bob) * s, 2 * s, 1.5 * s, '#bef264');
  } else if (e.kind === 'automaton') {
    const c = flash ? '#ffffff' : chill ? '#93c5fd' : '#d97706';
    px(ctx, -4.5 * s, (-6 + bob) * s, 9 * s, 10 * s, c);
    px(ctx, -3.5 * s, (-5 + bob) * s, 7 * s, 3 * s, '#78350f');
    px(ctx, -2 * s, (-4 + bob) * s, 4 * s, 1.4 * s, '#38bdf8'); // visor
    px(ctx, -5.5 * s, (-1 + bob) * s, 1.5 * s, 5 * s, '#92400e');
    px(ctx, 4 * s, (-1 + bob) * s, 1.5 * s, 5 * s, '#92400e');
  } else if (e.kind === 'enforcer') {
    const c = flash ? '#ffffff' : chill ? '#93c5fd' : '#e2e8f0';
    px(ctx, -4 * s, (-6.5 + bob) * s, 8 * s, 10.5 * s, '#1e293b');
    px(ctx, -3.2 * s, (-7.5 + bob) * s, 6.4 * s, 4 * s, c); // silver helm
    px(ctx, -2 * s, (-5.8 + bob) * s, 4 * s, 1.2 * s, '#f43f5e'); // crimson visor
  } else if (e.isBoss) {
    // Towering multi-part Boss sprite
    const main = flash ? '#ffffff' : chill ? '#67e8f9' : e.color || '#ef4444';
    const accent = flash ? '#ffffff' : e.accent || '#f59e0b';
    px(ctx, -7 * s, (-9 + bob) * s, 14 * s, 15 * s, '#0f172a');
    px(ctx, -6 * s, (-8 + bob) * s, 12 * s, 13 * s, main);
    // Accessories share the silhouette and colors of the boss's attack.
    const block = (x,y,w,h,color=accent) => px(ctx,x*s,(y+bob)*s,w*s,h*s,color);
    const wave = Math.sin(time * 3);
    if (e.signature === 'slam') {
      for (const side of [-1,1]) {
        block(side*9-3, -3+side*wave,6,9,'#384258');
        block(side*9-3, 0+side*wave,6,2);
        block(side*6-1,-12,2,6);
      }
    } else if (e.signature === 'spores') {
      block(-11,-9,22,3);block(-8,-12,16,3,'#9b5aca');
      block(-5,-14,10,3,main);
      for (let j=-2;j<=2;j++)block(j*4-1,-9,2,2,'#ffe4fd');
      for (let j=-2;j<=2;j++)block(j*3-1,5,2,4+Math.sin(time*4+j)*2);
    } else if (e.signature === 'cross') {
      for (const side of [-1,1]) {
        ctx.save();ctx.translate(side*9*s,bob*s);ctx.rotate(side*time*2);
        for (let j=0;j<6;j++) { ctx.rotate(Math.PI/3);px(ctx,-s,-6*s,2*s,5*s,accent); }
        ctx.restore();
      }
      block(-4,-11,8,3);
    } else if (e.signature === 'refuge') {
      for (const side of [-1,1]) for(let j=0;j<4;j++)
        block(side*(8+2*j)-1,-4-j*2+wave,2,11-j*1.6,j%2?accent:main);
      block(-5,-11,10,2);block(-1,-13,2,4);
    } else if (e.signature === 'ranks') {
      block(-9,-9,18,2);block(-6,-13,12,5,'#b63747');block(-1,-12,2,4);
      for (const side of [-1,1])block(side*8-2,-4,4,6);
    } else if (e.signature === 'tide') {
      for(const side of [-1,1]) {
        block(side*8-1,-11,3,16,'#237585');block(side*8-2,-12,5,3);
        block(side*8-1,5,2,3+wave*2,'#74f4ee');
      }
      block(-4,-11,8,3);
    } else if (e.signature === 'levy') {
      block(-8,-10,16,4,'#463666');block(-2,-14,4,5);
      for (const side of [-1,1]) {
        block(side*10-1,-9,2,14);block(side*10-4,4+side*wave,8,2);
      }
    } else {
      block(-6,-11,12,4,'#a94e29');
      for(let j=0;j<8;j++){
        const angle=time*.9+j*Math.PI/4;
        block(Math.cos(angle)*11-1,Math.sin(angle)*11-3,2,2);
      }
      block(-5,-12,2,3);block(-1,-14,2,5);block(3,-12,2,3);
    }
    // Glowing Eyes
    px(ctx, -3.8 * s, (-5 + bob) * s, 2.4 * s, 2 * s, '#fef08a');
    px(ctx, 1.4 * s, (-5 + bob) * s, 2.4 * s, 2 * s, '#fef08a');
    // Core sigil
    px(ctx, -2.5 * s, (0 + bob) * s, 5 * s, 3.5 * s, accent);
  }

  ctx.restore();
  // Burn indicator
  if (e.burnTimer > 0) {
    px(ctx, -3, -e.radius - 10, 6, 6, '#fb923c');
  }

  // Mini HP bar for regular enemies
  if (!e.isBoss && e.hp < e.maxHp) {
    const bw = 34;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(-bw / 2, -e.radius - 14, bw, 5);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-bw / 2 + 1, -e.radius - 13, (bw - 2) * Math.max(0, e.hp / e.maxHp), 3);
  }

  ctx.restore();
}

export function drawNpcSprite(ctx, npc, time, dialogue) {
  const name = npc.name.toUpperCase();
  if (!npc.prop) {
    const speaking = dialogue && !dialogue.hero && dialogue.speaker === name;
    const look = characterLook(name, npc);
    drawPlayerSprite(ctx, npc.x, npc.y, 2.6, {
      ...look,
      cloak: look.cloak || '#64748b',
      time,
      expression: speaking ? dialogue.expression : npc.expression || 'idle',
      scarfTail: name === 'TOMAS',
      weaponType: 'none',
    });
    ctx.fillStyle = npc.isMerchant ? '#fde68a' : '#e2e8f0';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(npc.name, npc.x, npc.y - 36);
    return;
  }

  ctx.save();
  ctx.translate(Math.round(npc.x), Math.round(npc.y));
  ctx.fillStyle = '#00000060';
  ctx.beginPath();
  ctx.ellipse(0, 18, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const box=(x,y,w,h,color)=>px(ctx,x,y,w,h,color);
  const shine=Math.sin(time*3)>0?'#8af9ff':'#51d8e8';
  if(npc.prop==='slate'){
    ctx.rotate(-.16);
    box(-20,-21,40,41,'#141829');box(-17,-24,30,45,'#384960');
    box(-17,-20,34,36,'#70869b');box(-14,-17,28,30,'#25334b');
    for(let i=0;i<5;i++)box(-10,-12+i*5,19-i%3*4,2,i===0?shine:'#82a9c4');
    for(const [x,y,w,h] of [[4,-24,4,11],[-1,-14,7,4],[-3,-11,4,8],[-6,-4,6,4],[-8,0,3,6]]) box(x,y,w,h,'#10162a');
    box(-20,10,7,9,'#bf935a');box(16,14,6,5,'#69788d');
  }else{
    box(-20,13,40,9,'#334459');box(-11,-2,22,17,'#92a8bc');
    box(-24,-29,48,33,'#556478');box(-22,-30,44,30,'#d0dae7');box(-18,-26,36,22,'#12233c');
    for(let i=0;i<4;i++)box(-14,-23+5*i,11+i%3*7,2,shine);
    box(-17,-25+Math.floor(time*16)%20,34,2,'#c2ffff99');box(-5,7,10,3,shine);
  }
  ctx.restore();
  ctx.fillStyle = '#bafaff';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(npc.name, npc.x, npc.y - 40);
}

export function drawWeaponIcon(canvas, weapon) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!weapon || weapon.id === 'none') return;
  ctx.save();
  ctx.translate(16, 16);
  ctx.rotate(-0.6);
  const c = weapon.color || '#cbd5e1';
  if(weapon.defense){
    ctx.rotate(.6);
    px(ctx,-9,-8,18,18,c);px(ctx,-12,-9,7,8,c);px(ctx,5,-9,7,8,c);
    px(ctx,-4,-9,8,4,'#172032');px(ctx,-9,5,18,3,'#4f3442');
    px(ctx,-2,4,4,5,'#f4c35e');px(ctx,-7,-3,3,6,'#ffffff88');
  }else if(weapon.type==='longsword'){
    px(ctx,-12,-1,7,3,'#a46134');px(ctx,-7,-6,3,12,'#ffbd52');
    px(ctx,-4,-2,15,5,c);px(ctx,-4,-2,14,1,'#fff9ee');px(ctx,11,-1,3,3,c);
  }else if (weapon.type === 'daggers') {
    px(ctx, -8, -4, 14, 3, c);
    px(ctx, -6, 2, 14, 3, c);
  } else if (weapon.type === 'whip') {
    px(ctx, -10, -2, 18, 3, c);
    px(ctx, 5, -5, 6, 8, '#fb923c');
  } else if (weapon.type === 'halberd') {
    px(ctx, -12, -1, 22, 3, '#78350f');
    px(ctx, 5, -7, 7, 11, c);
  } else if (weapon.type === 'staff') {
    px(ctx, -11, -1, 18, 3, '#4c1d95');
    px(ctx, 5, -5, 8, 8, c);
  } else if (weapon.type === 'greatsword') {
    px(ctx, -10, -3, 22, 6, c);
    px(ctx, -10, -6, 3, 12, '#f59e0b');
  } else {
    px(ctx, -8, -3, 16, 6, c);
    px(ctx, -11, -1, 4, 3, '#78350f');
  }
  ctx.restore();
}
