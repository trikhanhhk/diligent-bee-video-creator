import type { CanvasRenderingContext2D } from 'canvas';
import type { BackgroundType, BackgroundWeather } from '@storystick/shared';

interface SkyColors {
  top: string;
  bottom: string;
}

const SKY_PALETTES: Record<BackgroundWeather, SkyColors> = {
  day: { top: '#87CEEB', bottom: '#E0F4FF' },
  sunset: { top: '#FF6B35', bottom: '#FFB347' },
  night: { top: '#0B1026', bottom: '#1A1A4E' },
  rain: { top: '#5C6B7A', bottom: '#8B9DAF' },
  fog: { top: '#B0BEC5', bottom: '#CFD8DC' },
  snow: { top: '#B3C6D8', bottom: '#E8EDF2' },
};

const GROUND_COLORS: Record<BackgroundType, string> = {
  forest: '#2D5016',
  mountain: '#5D4E37',
  river: '#1B5E20',
  lake: '#1B4332',
  village: '#6B8E23',
  farm: '#8B7355',
  house: '#4A6741',
  castle: '#4A4A4A',
  cave: '#3E2723',
  desert: '#C2B280',
  snow: '#E8E8E8',
  temple: '#556B2F',
  battlefield: '#4A3728',
};

export class BackgroundRenderer {
  render(
    ctx: CanvasRenderingContext2D,
    type: BackgroundType,
    weather: BackgroundWeather,
    width: number,
    height: number,
    offsetX = 0,
    offsetY = 0,
    scale = 1,
  ): void {
    ctx.save();
    ctx.translate(-offsetX, -offsetY);
    ctx.scale(scale, scale);

    this.drawSky(ctx, weather, width, height);
    this.drawBackground(ctx, type, weather, width, height);
    this.drawWeatherEffects(ctx, weather, width, height);

    ctx.restore();
  }

  private drawSky(ctx: CanvasRenderingContext2D, weather: BackgroundWeather, width: number, height: number): void {
    const colors = SKY_PALETTES[weather];
    const gradient = ctx.createLinearGradient(0, 0, 0, height * 0.6);
    gradient.addColorStop(0, colors.top);
    gradient.addColorStop(1, colors.bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    if (weather === 'day' || weather === 'sunset') {
      const sunX = width * 0.8;
      const sunY = height * 0.12;
      const sunColor = weather === 'sunset' ? '#FFD700' : '#FFF59D';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 40, 0, Math.PI * 2);
      ctx.fillStyle = sunColor;
      ctx.fill();
    }

    if (weather === 'night') {
      for (let i = 0; i < 30; i++) {
        const x = (i * 137 + 50) % width;
        const y = (i * 89 + 20) % (height * 0.4);
        ctx.beginPath();
        ctx.arc(x, y, 1 + (i % 2), 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(width * 0.85, height * 0.1, 25, 0, Math.PI * 2);
      ctx.fillStyle = '#F5F5DC';
      ctx.fill();
    }
  }

  private drawBackground(
    ctx: CanvasRenderingContext2D,
    type: BackgroundType,
    weather: BackgroundWeather,
    width: number,
    height: number,
  ): void {
    const groundY = height * 0.65;
    const groundColor = GROUND_COLORS[type];

    ctx.fillStyle = groundColor;
    ctx.fillRect(0, groundY, width, height - groundY);

    switch (type) {
      case 'forest':
        this.drawTrees(ctx, width, groundY, '#1B4332', '#2D6A4F');
        break;
      case 'mountain':
        this.drawMountains(ctx, width, groundY);
        break;
      case 'river':
      case 'lake':
        this.drawWater(ctx, width, groundY, type === 'lake');
        this.drawTrees(ctx, width, groundY - 50, '#1B4332', '#2D6A4F', 0.6);
        break;
      case 'village':
      case 'farm':
        this.drawHouses(ctx, width, groundY, type === 'farm');
        break;
      case 'house':
        this.drawSingleHouse(ctx, width * 0.5, groundY);
        break;
      case 'castle':
        this.drawCastle(ctx, width, groundY);
        break;
      case 'cave':
        this.drawCave(ctx, width, groundY);
        break;
      case 'desert':
        this.drawDunes(ctx, width, groundY);
        break;
      case 'snow':
        this.drawSnowGround(ctx, width, groundY);
        break;
      case 'temple':
        this.drawTemple(ctx, width, groundY);
        break;
      case 'battlefield':
        this.drawBattlefield(ctx, width, groundY);
        break;
    }

    if (weather === 'snow' && type !== 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.fillRect(0, groundY, width, height - groundY);
    }
  }

  private drawTrees(
    ctx: CanvasRenderingContext2D,
    width: number,
    groundY: number,
    trunkColor: string,
    leafColor: string,
    density = 1,
  ): void {
    const count = Math.floor(8 * density);
    for (let i = 0; i < count; i++) {
      const x = (width / count) * i + 30;
      const treeHeight = 80 + (i % 3) * 30;
      ctx.fillStyle = trunkColor;
      ctx.fillRect(x - 5, groundY - treeHeight * 0.4, 10, treeHeight * 0.4);
      ctx.beginPath();
      ctx.moveTo(x, groundY - treeHeight);
      ctx.lineTo(x - 25, groundY - treeHeight * 0.3);
      ctx.lineTo(x + 25, groundY - treeHeight * 0.3);
      ctx.closePath();
      ctx.fillStyle = leafColor;
      ctx.fill();
    }
  }

  private drawMountains(ctx: CanvasRenderingContext2D, width: number, groundY: number): void {
    const peaks = [
      { x: width * 0.2, h: 200, color: '#6B7B8C' },
      { x: width * 0.5, h: 280, color: '#4A5568' },
      { x: width * 0.8, h: 180, color: '#718096' },
    ];
    for (const peak of peaks) {
      ctx.beginPath();
      ctx.moveTo(peak.x - 120, groundY);
      ctx.lineTo(peak.x, groundY - peak.h);
      ctx.lineTo(peak.x + 120, groundY);
      ctx.closePath();
      ctx.fillStyle = peak.color;
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(peak.x - 30, groundY - peak.h + 40);
      ctx.lineTo(peak.x, groundY - peak.h);
      ctx.lineTo(peak.x + 30, groundY - peak.h + 40);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawWater(ctx: CanvasRenderingContext2D, width: number, groundY: number, isLake: boolean): void {
    const waterY = groundY + (isLake ? 20 : 60);
    ctx.fillStyle = '#1E88E5';
    ctx.fillRect(0, waterY, width, 200);
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, waterY + i * 30 + 10);
      for (let x = 0; x < width; x += 40) {
        ctx.lineTo(x + 20, waterY + i * 30 + 15);
        ctx.lineTo(x + 40, waterY + i * 30 + 10);
      }
      ctx.stroke();
    }
  }

  private drawHouses(ctx: CanvasRenderingContext2D, width: number, groundY: number, isFarm: boolean): void {
    const houses = isFarm ? 2 : 4;
    for (let i = 0; i < houses; i++) {
      this.drawSingleHouse(ctx, (width / (houses + 1)) * (i + 1), groundY, 0.8 + (i % 2) * 0.3);
    }
    if (isFarm) {
      ctx.fillStyle = '#8B7355';
      ctx.fillRect(width * 0.3, groundY - 30, 60, 30);
    }
  }

  private drawSingleHouse(ctx: CanvasRenderingContext2D, x: number, groundY: number, scale = 1): void {
    const w = 80 * scale;
    const h = 60 * scale;
    ctx.fillStyle = '#D4A574';
    ctx.fillRect(x - w / 2, groundY - h, w, h);
    ctx.beginPath();
    ctx.moveTo(x - w / 2 - 10, groundY - h);
    ctx.lineTo(x, groundY - h - 40 * scale);
    ctx.lineTo(x + w / 2 + 10, groundY - h);
    ctx.closePath();
    ctx.fillStyle = '#8B4513';
    ctx.fill();
    ctx.fillStyle = '#4FC3F7';
    ctx.fillRect(x - 15 * scale, groundY - h + 20 * scale, 20 * scale, 25 * scale);
    ctx.fillRect(x + 5 * scale, groundY - h + 20 * scale, 20 * scale, 25 * scale);
  }

  private drawCastle(ctx: CanvasRenderingContext2D, width: number, groundY: number): void {
    const cx = width * 0.5;
    const bw = 200;
    const bh = 150;
    ctx.fillStyle = '#78909C';
    ctx.fillRect(cx - bw / 2, groundY - bh, bw, bh);
    const towers = [cx - bw / 2, cx + bw / 2 - 40];
    for (const tx of towers) {
      ctx.fillRect(tx, groundY - bh - 60, 40, 60);
      ctx.beginPath();
      ctx.moveTo(tx - 5, groundY - bh - 60);
      ctx.lineTo(tx + 20, groundY - bh - 90);
      ctx.lineTo(tx + 45, groundY - bh - 60);
      ctx.fillStyle = '#546E7A';
      ctx.fill();
      ctx.fillStyle = '#78909C';
    }
  }

  private drawCave(ctx: CanvasRenderingContext2D, width: number, groundY: number): void {
    ctx.fillStyle = '#4E342E';
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(width * 0.3, groundY - 120);
    ctx.quadraticCurveTo(width * 0.5, groundY - 160, width * 0.7, groundY - 120);
    ctx.lineTo(width, groundY);
    ctx.fill();
    ctx.fillStyle = '#1A1A1A';
    ctx.beginPath();
    ctx.ellipse(width * 0.5, groundY - 30, 80, 60, 0, Math.PI, 0);
    ctx.fill();
  }

  private drawDunes(ctx: CanvasRenderingContext2D, width: number, groundY: number): void {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#D4A574' : '#C2B280';
      ctx.beginPath();
      ctx.moveTo(0, groundY + i * 20);
      for (let x = 0; x <= width; x += 50) {
        ctx.lineTo(x, groundY - 30 + Math.sin(x * 0.01 + i) * 20 + i * 15);
      }
      ctx.lineTo(width, groundY + 200);
      ctx.lineTo(0, groundY + 200);
      ctx.fill();
    }
  }

  private drawSnowGround(ctx: CanvasRenderingContext2D, width: number, groundY: number): void {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, groundY, width, 300);
    this.drawTrees(ctx, width, groundY, '#5D4037', '#ECEFF1', 0.5);
  }

  private drawTemple(ctx: CanvasRenderingContext2D, width: number, groundY: number): void {
    const cx = width * 0.5;
    const steps = 4;
    for (let i = 0; i < steps; i++) {
      const sw = 250 - i * 30;
      ctx.fillStyle = '#A1887F';
      ctx.fillRect(cx - sw / 2, groundY - 20 - i * 25, sw, 20);
    }
    ctx.fillStyle = '#8D6E63';
    ctx.fillRect(cx - 30, groundY - 20 - steps * 25 - 80, 60, 80);
    ctx.beginPath();
    ctx.moveTo(cx - 50, groundY - 20 - steps * 25 - 80);
    ctx.lineTo(cx, groundY - 20 - steps * 25 - 120);
    ctx.lineTo(cx + 50, groundY - 20 - steps * 25 - 80);
    ctx.fill();
  }

  private drawBattlefield(ctx: CanvasRenderingContext2D, width: number, groundY: number): void {
    for (let i = 0; i < 6; i++) {
      const x = (width / 7) * (i + 1);
      ctx.strokeStyle = '#5D4037';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, groundY);
      ctx.lineTo(x + 5, groundY - 40 - (i % 3) * 10);
      ctx.stroke();
      ctx.fillStyle = '#8B0000';
      ctx.beginPath();
      ctx.moveTo(x + 5, groundY - 40);
      ctx.lineTo(x + 15, groundY - 35);
      ctx.lineTo(x + 5, groundY - 30);
      ctx.fill();
    }
  }

  private drawWeatherEffects(
    ctx: CanvasRenderingContext2D,
    weather: BackgroundWeather,
    width: number,
    height: number,
  ): void {
    if (weather === 'rain') {
      ctx.strokeStyle = 'rgba(174,194,224,0.6)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 100; i++) {
        const x = (i * 47) % width;
        const y = (i * 31 + Date.now() * 0.01) % height;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 3, y + 15);
        ctx.stroke();
      }
    }

    if (weather === 'fog') {
      const gradient = ctx.createLinearGradient(0, height * 0.4, 0, height);
      gradient.addColorStop(0, 'rgba(200,200,200,0)');
      gradient.addColorStop(1, 'rgba(200,200,200,0.5)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }

    if (weather === 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 60; i++) {
        const x = (i * 73) % width;
        const y = (i * 41) % height;
        ctx.beginPath();
        ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
