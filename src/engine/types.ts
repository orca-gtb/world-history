// Kontrak data antara orkestrator Python dan renderer. Core: TANPA asumsi periode sejarah.
export type Pt = [number, number];
export type Motion = {
  base: "static" | "move_path" | "fade_in";
  params: Record<string, any>;            // sudah divalidasi + default diisi oleh Python
  flags: Record<string, any>;             // flag profil pack (mis. moving, terrain, dust)
  speed_px_s?: number;                    // hasil konversi Python (null = kecepatan alami aktor)
};
export type ActorLayer = { type: "actor"; id: string; renderer: string; renderer_props: Record<string, any>; x: number; y: number; scale: number; flip?: boolean | "auto"; depth?: number; motion: Motion; kind: string };
export type MapLine = { id: string; coords: Pt[]; style?: { color?: string; width?: number; dash?: string; opacity?: number }; draw?: { start: number; dur: number }; label?: string };
export type MapCity = { name: string; lon: number; lat: number; size?: number };
export type MapLayer = { type: "map"; view: { lon: number; lat: number; scale: number }; features: string[]; cities?: MapCity[]; lines?: MapLine[]; palette?: Record<string, string>; source: string };
export type TextLayer = { type: "text"; role: "title" | "kicker" | "caption" | "label"; text: string; x: number; y: number; start?: number; dur?: number; align?: "left" | "center" | "right"; color?: string; size?: number };
export type BgLayer = { type: "background"; top: string; bottom: string; horizon?: number; ground?: string };
export type ShapeLayer = { type: "shape"; shape: "rect" | "circle"; x: number; y: number; w?: number; h?: number; r?: number; fill: string; opacity?: number };
export type Layer = ActorLayer | MapLayer | TextLayer | BgLayer | ShapeLayer;
export type Cam = { x: number; y: number; z: number };
export type Scene = { id: string; mode: string; duration: number; layers: Layer[]; camera?: { from: Cam; to: Cam; ease?: string; start?: number; dur?: number }; transition_in?: { type: string; dur: number }; transition_out?: { type: string; dur: number } };
export type SceneProps = { scene: Scene; width: number; height: number; fps: number };
// Kontrak komponen aktor dari pack: posisi kaki/dasar di (x, y) piksel, px = piksel per cm dunia nyata.
export type ActorProps = { t: number; x: number; y: number; px: number; flip: boolean; props: Record<string, any>; moving: boolean; speedCmS: number; distCm: number; flags: Record<string, any> };
export type ActorModule = { Render: React.FC<ActorProps>; naturalSpeedCmS?: (props: Record<string, any>, flags: Record<string, any>) => number };
