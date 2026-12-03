import React from "react";
import { AbsoluteFill } from "remotion";
import "../kit/theme";
import type { ActorModule } from "./types";
import { PACK_ACTORS } from "./packs.generated";
import { CORE_ACTORS } from "./coreActors";
export type CatAsset = { ref: string; name: string; faction: string; designation: string; kind: string; renderer: string; renderer_props: Record<string, any>; profiles: string[]; components: string[]; source: string; license: string; version: string; preview: { px: number; t: number; moving: boolean; dy?: number } };
export const CAT = { cols: 3, cw: 620, ch: 560, head: 150 };
export const catalogSize = (n: number) => ({ width: CAT.cols * CAT.cw + 40, height: CAT.head + Math.ceil(n / CAT.cols) * CAT.ch + 40 });
const Row: React.FC<{ k: string; v: string; y: number }> = ({ k, v, y }) => <text x={24} y={y} fontFamily="Barlow Condensed" fontSize={21} fill="#d9cfb9"><tspan fontWeight={700} fill="#ffcf6b">{k} </tspan>{v}</text>;
export const Catalog: React.FC<{ title: string; assets: CatAsset[] }> = ({ title, assets }) => {
  const find = (r: string): ActorModule | undefined => PACK_ACTORS[r] ?? CORE_ACTORS[r];
  return (
    <AbsoluteFill style={{ background: "#16130f" }}>
      <svg width="100%" height="100%">
        <text x={30} y={70} fontFamily="Barlow Condensed" fontWeight={700} fontSize={56} fill="#f4efe4">{title}</text>
        <text x={30} y={112} fontFamily="Special Elite" fontSize={22} fill="#b9a988" letterSpacing={3}>{assets.length} ASSETS · RENDERED BY THE ENGINE FROM THE ASSET REGISTRY · PREVIEW AT A FIXED POSE</text>
        {assets.map((a, i) => { const gx = 20 + (i % CAT.cols) * CAT.cw, gy = CAT.head + Math.floor(i / CAT.cols) * CAT.ch, M = find(a.renderer);
          return (
            <g key={a.ref} transform={`translate(${gx},${gy})`}>
              <rect width={CAT.cw - 20} height={CAT.ch - 20} rx={8} fill="#221d17" stroke="#3b3227" />
              <rect x={10} y={10} width={CAT.cw - 40} height={260} fill="#cdbb95" />
              <line x1={10} x2={CAT.cw - 30} y1={240 + (a.preview.dy ?? 0)} y2={240 + (a.preview.dy ?? 0)} stroke="#8d7a5a" strokeWidth={2} />
              <svg x={10} y={10} width={CAT.cw - 40} height={260} overflow="hidden">
                {M ? <M.Render t={a.preview.t} x={(CAT.cw - 40) / 2} y={230 + (a.preview.dy ?? 0)} px={a.preview.px} flip={false} props={a.renderer_props} moving={a.preview.moving} speedCmS={a.preview.moving ? 400 : 0} distCm={a.preview.t * 400} flags={{}} /> : <text x={20} y={40} fill="red">renderer hilang: {a.renderer}</text>}
              </svg>
              <text x={24} y={305} fontFamily="Barlow Condensed" fontWeight={700} fontSize={30} fill="#f4efe4">{a.name}</text>
              <text x={CAT.cw - 44} y={305} textAnchor="end" fontFamily="Special Elite" fontSize={18} fill="#b9a988">v{a.version}</text>
              <Row k="ID" v={a.ref} y={340} />
              <Row k="FACTION" v={`${a.faction} · ${a.kind}`} y={368} />
              <Row k="DESIGNATION" v={a.designation} y={396} />
              <Row k="PROFILES" v={a.profiles.join(", ")} y={424} />
              <Row k="COMPONENTS" v={a.components.slice(0, Math.ceil(a.components.length / 2)).join(", ") + ","} y={452} />
              <Row k="" v={a.components.slice(Math.ceil(a.components.length / 2)).join(", ")} y={476} />
              <Row k="SOURCE" v={a.source} y={504} />
              <Row k="LICENSE" v={a.license} y={530} />
            </g>
          ); })}
      </svg>
    </AbsoluteFill>
  );
};
