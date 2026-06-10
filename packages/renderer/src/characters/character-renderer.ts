import type { CanvasRenderingContext2D } from 'canvas';
import type { SkeletonType } from '@storystick/shared';
import type { SkeletonPose } from '../animation/keyframes.js';
import { SpeciesPresets } from './species-presets.js';

export class CharacterRenderer {
  render(
    ctx: CanvasRenderingContext2D,
    skeleton: SkeletonType,
    pose: SkeletonPose,
    x: number,
    y: number,
    groundY: number,
    species?: string,
    appearance: Record<string, unknown> = {},
    flipX = false,
    scale = 1,
  ): void {
    ctx.save();
    ctx.translate(x, groundY + y);
    if (flipX) ctx.scale(-1, 1);
    ctx.scale(scale, scale);

    const preset = SpeciesPresets.get(species);
    const bodyColor = (appearance.color as string) ?? preset.bodyColor;
    const accentColor = preset.accentColor;

    switch (skeleton) {
      case 'human':
        this.drawHuman(ctx, pose, bodyColor, accentColor, appearance);
        break;
      case 'quadruped_small':
      case 'quadruped_big':
        this.drawQuadruped(ctx, pose, bodyColor, accentColor, preset, skeleton === 'quadruped_big');
        break;
      case 'bird':
        this.drawBird(ctx, pose, bodyColor, accentColor);
        break;
      case 'snake':
        this.drawSnake(ctx, pose, bodyColor, accentColor);
        break;
      case 'fish':
        this.drawFish(ctx, pose, bodyColor, accentColor);
        break;
      case 'insect':
        this.drawInsect(ctx, pose, bodyColor, accentColor);
        break;
      case 'monster':
        this.drawMonster(ctx, pose, bodyColor, accentColor);
        break;
    }

    ctx.restore();
  }

  private drawLimb(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    length: number,
    thickness: number,
    rotation: number,
    color: string,
  ): { endX: number; endY: number } {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.fillStyle = color;
    ctx.fillRect(-thickness / 2, 0, thickness, length);
    const endX = x + Math.sin(rotation) * length;
    const endY = y + Math.cos(rotation) * length;
    ctx.restore();
    return { endX, endY };
  }

  private drawHuman(
    ctx: CanvasRenderingContext2D,
    pose: SkeletonPose,
    bodyColor: string,
    accentColor: string,
    appearance: Record<string, unknown>,
  ): void {
    const torsoLen = 50;
    const limbLen = 35;
    const limbW = 6;
    const headR = 18;

    const torsoEnd = this.drawLimb(ctx, 0, 0, torsoLen, 14, pose.torso.rotation, bodyColor);

    const leftLegEnd = this.drawLimb(ctx, -8, torsoLen, limbLen, limbW, pose.leftLeg.rotation, accentColor);
    this.drawLimb(ctx, leftLegEnd.endX, leftLegEnd.endY - limbLen, 20, limbW, 0, accentColor);

    const rightLegEnd = this.drawLimb(ctx, 8, torsoLen, limbLen, limbW, pose.rightLeg.rotation, accentColor);
    this.drawLimb(ctx, rightLegEnd.endX, rightLegEnd.endY - limbLen, 20, limbW, 0, accentColor);

    const leftArmEnd = this.drawLimb(ctx, -10, 5, limbLen, limbW - 1, pose.leftArm.rotation, bodyColor);
    this.drawLimb(ctx, leftArmEnd.endX, leftArmEnd.endY - limbLen, 15, limbW - 2, pose.leftArm.rotation * 0.3, bodyColor);

    const rightArmEnd = this.drawLimb(ctx, 10, 5, limbLen, limbW - 1, pose.rightArm.rotation, bodyColor);
    this.drawLimb(ctx, rightArmEnd.endX, rightArmEnd.endY - limbLen, 15, limbW - 2, pose.rightArm.rotation * 0.3, bodyColor);

    const headY = torsoEnd.endY - torsoLen + Math.sin(pose.torso.rotation) * 5;
    ctx.beginPath();
    ctx.arc(Math.sin(pose.torso.rotation) * 5, headY + pose.head.rotation * 10, headR, 0, Math.PI * 2);
    ctx.fillStyle = '#FFDBAC';
    ctx.fill();
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(-6, headY - 2, 2, 0, Math.PI * 2);
    ctx.arc(6, headY - 2, 2, 0, Math.PI * 2);
    ctx.fill();

    if (appearance.hat) {
      ctx.fillStyle = '#5D4037';
      ctx.fillRect(-15, headY - headR - 8, 30, 8);
      ctx.fillRect(-10, headY - headR - 20, 20, 14);
    }
  }

  private drawQuadruped(
    ctx: CanvasRenderingContext2D,
    pose: SkeletonPose,
    bodyColor: string,
    accentColor: string,
    preset: ReturnType<typeof SpeciesPresets.get>,
    isBig: boolean,
  ): void {
    const bodyLen = isBig ? 80 : 55;
    const bodyH = isBig ? 35 : 25;
    const legLen = isBig ? 40 : 28;

    ctx.save();
    ctx.rotate(pose.torso.rotation * 0.3);

    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, -bodyH, bodyLen / 2, bodyH, 0, 0, Math.PI * 2);
    ctx.fill();

    if (preset.features.includes('stripes')) {
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 3;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 12, -bodyH * 1.5);
        ctx.lineTo(i * 10, -bodyH * 0.3);
        ctx.stroke();
      }
    }

    if (preset.features.includes('mane')) {
      ctx.fillStyle = accentColor;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(-bodyLen / 2 + 10 + i * 8, -bodyH - 5, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const legs = [
      { x: -bodyLen / 3, rot: pose.leftLeg.rotation },
      { x: -bodyLen / 6, rot: pose.rightLeg.rotation },
      { x: bodyLen / 6, rot: pose.leftArm.rotation },
      { x: bodyLen / 3, rot: pose.rightArm.rotation },
    ];
    for (const leg of legs) {
      this.drawLimb(ctx, leg.x, 0, legLen, 5, leg.rot + 0.1, accentColor);
    }

    const headX = -bodyLen / 2 - 10;
    const headY = -bodyH - 5 + pose.head.rotation * 15;
    ctx.beginPath();
    ctx.arc(headX, headY, isBig ? 18 : 14, 0, Math.PI * 2);
    ctx.fillStyle = bodyColor;
    ctx.fill();

    if (preset.features.includes('long_muzzle')) {
      ctx.fillStyle = bodyColor;
      ctx.fillRect(headX - 20, headY, 25, 10);
    }

    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(headX - 5, headY - 3, 2, 0, Math.PI * 2);
    ctx.fill();

    if (preset.features.includes('long_tail') || preset.features.includes('bushy_tail')) {
      ctx.strokeStyle = bodyColor;
      ctx.lineWidth = preset.features.includes('bushy_tail') ? 8 : 4;
      ctx.beginPath();
      ctx.moveTo(bodyLen / 2, -bodyH / 2);
      ctx.quadraticCurveTo(
        bodyLen / 2 + 30,
        -bodyH / 2 + pose.torso.rotation * 20,
        bodyLen / 2 + 40,
        -bodyH / 2 + 20,
      );
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawBird(
    ctx: CanvasRenderingContext2D,
    pose: SkeletonPose,
    bodyColor: string,
    accentColor: string,
  ): void {
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, -20, 20, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(-18, -22, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(-25, -20);
    ctx.lineTo(-35, -18);
    ctx.lineTo(-25, -16);
    ctx.fill();

    const wingAngle = pose.leftArm.rotation;
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.ellipse(-5, -25 + wingAngle * 10, 25, 10, -0.3 + wingAngle * 0.2, 0, Math.PI * 2);
    ctx.fill();

    this.drawLimb(ctx, 5, -10, 15, 3, pose.leftLeg.rotation + 0.5, accentColor);
    this.drawLimb(ctx, 12, -10, 15, 3, pose.rightLeg.rotation + 0.5, accentColor);
  }

  private drawSnake(
    ctx: CanvasRenderingContext2D,
    pose: SkeletonPose,
    bodyColor: string,
    accentColor: string,
  ): void {
    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    const segments = 8;
    for (let i = 1; i <= segments; i++) {
      const t = i / segments;
      const x = -t * 80 + Math.sin(t * Math.PI * 2 + pose.torso.rotation * 3) * 20;
      const y = -t * 30 + Math.cos(t * Math.PI + pose.head.rotation) * 10;
      ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(-80, -30 + pose.head.rotation * 5, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(-85, -32, 2, 0, Math.PI * 2);
    ctx.arc(-75, -32, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawFish(
    ctx: CanvasRenderingContext2D,
    _pose: SkeletonPose,
    bodyColor: string,
    accentColor: string,
  ): void {
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, -15, 30, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(25, -15);
    ctx.lineTo(40, -25);
    ctx.lineTo(40, -5);
    ctx.fill();

    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(-10, -25);
    ctx.lineTo(-5, -15);
    ctx.lineTo(-15, -15);
    ctx.fill();

    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(-15, -15, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(-16, -15, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawInsect(
    ctx: CanvasRenderingContext2D,
    pose: SkeletonPose,
    bodyColor: string,
    accentColor: string,
  ): void {
    ctx.fillStyle = bodyColor;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(-10 + i * 12, -10, 8, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(side * 20, -25 + pose.leftArm.rotation * 10);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(-18, -15, 6, 0, Math.PI * 2);
    ctx.fillStyle = bodyColor;
    ctx.fill();
  }

  private drawMonster(
    ctx: CanvasRenderingContext2D,
    pose: SkeletonPose,
    bodyColor: string,
    accentColor: string,
  ): void {
    this.drawHuman(ctx, pose, bodyColor, accentColor, {});

    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(-12, -75);
    ctx.lineTo(-8, -95);
    ctx.lineTo(-4, -75);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, -75);
    ctx.lineTo(8, -95);
    ctx.lineTo(12, -75);
    ctx.fill();

    ctx.fillStyle = '#E74C3C';
    ctx.beginPath();
    ctx.arc(0, -55, 8, 0, Math.PI);
    ctx.fill();
  }
}
