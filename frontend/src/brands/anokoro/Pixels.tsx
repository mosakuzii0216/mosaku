import { useEffect, useRef, useState } from "react";
import { createScreen, type Screen } from "./screen";

type Props = {
  // 4色。暗い順
  palette: readonly string[];
  draw: (screen: Screen) => void;
};

// #rrggbb を、canvasの1点(ABGRの順の32ビット)にする
const toDot = (color: string) => {
  const [r, g, b] = [1, 3, 5].map((at) =>
    parseInt(color.slice(at, at + 2), 16),
  );
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
};

function paint(
  canvas: HTMLCanvasElement,
  { width, height }: { width: number; height: number },
  { palette, draw }: Props,
) {
  const context = canvas.getContext("2d");
  if (!context || width === 0 || height === 0) return;

  // 横に並べるマスは、PCで256くらい、スマホで114くらい。
  // 1マスを端末の点の数で割り切れる大きさにして、マスの大きさをそろえる
  const isPhone = width < 600;
  const ratio = window.devicePixelRatio || 1;
  const cell =
    Math.max(1, Math.round((width * ratio) / (isPhone ? 114 : 256))) / ratio;
  const screen = createScreen(
    Math.ceil(width / cell),
    Math.ceil(height / cell),
    isPhone,
  );
  draw(screen);

  canvas.width = screen.width;
  canvas.height = screen.height;
  canvas.style.width = `${screen.width * cell}px`;
  canvas.style.height = `${screen.height * cell}px`;
  const image = context.createImageData(screen.width, screen.height);
  const dots = new Uint32Array(image.data.buffer);
  const colors = palette.map(toDot);
  screen.dots.forEach((color, i) => {
    dots[i] = colors[color];
  });
  context.putImageData(image, 0, 0);
}

// 本文の奥の、ドットの絵。飾りなので、読み上げには出さない
export function Pixels({ palette, draw }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  // 窓の大きさが変わったら描き直す。スマホでは、文章が伸びて絵の場所が縮んだときも
  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) =>
      setSize({ width: contentRect.width, height: contentRect.height }),
    );
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (canvas.current) paint(canvas.current, size, { palette, draw });
  }, [size, palette, draw]);

  return (
    <div ref={box} className="sky dots" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
