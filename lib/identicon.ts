import { hash } from "./hash";

// like the ones github gives to new accounts, 5 by 5 and mirrored
export function identicon(login: string, x: number, y: number, size: number): string {
  const cell = size / 7;
  let d = "";
  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < 3; column++) {
      if (hash(`${login}/${row}/${column}`) < 0.5) continue;
      for (const at of new Set([column, 4 - column])) {
        d += `M${round(x + cell * (at + 1))} ${round(y + cell * (row + 1))}h${round(cell)}v${round(cell)}h-${round(cell)}z`;
      }
    }
  }
  const color = `hsl(${Math.floor(hash(login) * 360)} 55% 48%)`;
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="#f0f0f0"/><path fill="${color}" d="${d}"/>`;
}

const round = (n: number) => Math.round(n * 100) / 100;
